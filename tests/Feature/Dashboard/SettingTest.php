<?php

namespace Tests\Feature\Dashboard;

use App\Models\Setting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\Concerns\ActingAsAdmin;
use Tests\TestCase;

class SettingTest extends TestCase
{
    use RefreshDatabase, ActingAsAdmin;

    private function setting(array $overrides = []): Setting
    {
        $setting = new Setting();
        $setting->forceFill(array_merge([
            'display_name' => 'Test Setting',
            'namespace' => 'app',
            'key' => 'test_key',
            'value' => 'test_value',
            'type' => 'string',
        ], $overrides))->save();

        return $setting;
    }

    private function settingPayload(): array
    {
        return [
            'display_name' => 'New Setting',
            'namespace' => 'app',
            'key' => 'new_key',
            'type' => 'string',
            'value' => 'new_value',
        ];
    }

    public function test_index_lists_settings_and_requires_permission(): void
    {
        $setting = $this->setting();

        $this->actingAs($this->actingAsAdmin(['view_setting']), 'admin')->get(route('settings.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Settings/Index')
                ->has('settings', 1)
                ->where('settings.0.id', $setting->id)
                ->where('settings.0.key', 'test_key'));

        $this->actingAs($this->actingAsAdmin([]), 'admin')->get(route('settings.index'))->assertForbidden();
    }

    public function test_create_shows_types(): void
    {
        $this->actingAs($this->actingAsAdmin(['add_setting']), 'admin')->get(route('settings.create'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Settings/Create')
                ->has('types'));
    }

    public function test_store_creates_setting_and_returns_success(): void
    {
        $this->actingAs($this->actingAsAdmin(['add_setting']), 'admin')->post(route('settings.store'), $this->settingPayload())
            ->assertRedirect(route('settings.index'))->assertSessionHas('add-success');

        $this->assertDatabaseHas('settings', [
            'key' => 'new_key',
            'value' => 'new_value',
            'type' => 'string',
        ]);
    }

    public function test_show_and_edit_display_setting_and_types(): void
    {
        $setting = $this->setting();
        $admin = $this->actingAs($this->actingAsAdmin(['view_setting', 'edit_setting']), 'admin');

        $admin->get(route('settings.show', $setting->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Settings/Show')
                ->where('setting.id', $setting->id));
        $admin->get(route('settings.edit', $setting->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Settings/Edit')
                ->has('types')
                ->where('setting.id', $setting->id));
    }

    public function test_update_changes_setting_fields(): void
    {
        $setting = $this->setting();

        $this->actingAs($this->actingAsAdmin(['edit_setting']), 'admin')->put(route('settings.update', $setting->id), [
            'display_name' => 'Updated Setting',
            'namespace' => 'app',
            'key' => 'updated_key',
            'type' => 'boolean',
            'boolean_value' => true,
        ])->assertRedirect(route('settings.index'))->assertSessionHas('edit-success');

        $setting->refresh();
        $this->assertSame('Updated Setting', $setting->display_name);
        $this->assertSame('updated_key', $setting->key);
        $this->assertSame('1', $setting->value);
        $this->assertSame('boolean', $setting->type);
    }

    public function test_destroy_removes_setting(): void
    {
        $setting = $this->setting();

        $this->actingAs($this->actingAsAdmin(['delete_setting']), 'admin')->delete(route('settings.destroy', $setting->id))
            ->assertRedirect(route('settings.index'))->assertSessionHas('delete-success');

        $this->assertModelMissing($setting);
    }

    public static function protectedEndpoints(): array
    {
        return [
            ['get', 'settings.index'],
            ['get', 'settings.create'],
            ['get', 'settings.show'],
            ['get', 'settings.edit'],
            ['post', 'settings.store'],
            ['put', 'settings.update'],
            ['delete', 'settings.destroy'],
        ];
    }

    #[DataProvider('protectedEndpoints')]
    public function test_each_endpoint_denies_an_admin_without_its_permission(string $verb, string $name): void
    {
        $setting = $this->setting();
        $this->actingAs($this->actingAsAdmin(), 'admin')
            ->{$verb}(route($name, in_array($name, ['settings.show', 'settings.edit', 'settings.update', 'settings.destroy'], true) ? $setting->id : []))
            ->assertForbidden();
    }
}
