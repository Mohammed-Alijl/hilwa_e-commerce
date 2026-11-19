<?php

namespace Tests\Feature\Dashboard;

use App\Models\Setting;
use App\Models\StaticSetting;
use App\Models\ZipCode;
use App\Services\SettingService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\ActingAsAdmin;
use Tests\TestCase;

class SettingTest extends TestCase
{
    use RefreshDatabase, ActingAsAdmin;

    private function setting(array $overrides = []): Setting
    {
        return Setting::create(array_merge([
            'display_name' => 'Existing Setting',
            'namespace' => 'general',
            'key' => 'existing_key',
            'type' => 'string',
            'value' => 'old value',
        ], $overrides));
    }

    public function test_index_shows_settings_form_model_and_zip_codes_and_requires_permission(): void
    {
        $setting = $this->setting();
        ZipCode::create(['zip_code' => 12345]);

        $this->actingAs($this->actingAsAdmin(['view_setting']), 'admin')->get(route('settings.index'))
            ->assertOk()->assertViewIs('dashboard.settings.index')
            ->assertViewHas('settings', fn ($rows) => $rows->contains($setting))
            ->assertViewHas('setting', fn ($model) => $model instanceof Setting)
            ->assertViewHas('zipCodes', fn ($rows) => $rows->contains('zip_code', 12345));

        $this->actingAs($this->actingAsAdmin([]), 'admin')->get(route('settings.index'))->assertForbidden();
    }

    public function test_store_creates_setting_with_the_text_value(): void
    {
        $this->actingAs($this->actingAsAdmin(['add_setting']), 'admin')->post(route('settings.store'), [
            'display_name' => 'New Setting', 'namespace' => 'checkout', 'key' => 'new_key',
            'type' => 'string', 'value' => 'chosen value', 'boolean_value' => 'false',
        ])->assertRedirect()->assertSessionHas('add-success');

        $this->assertDatabaseHas('settings', [
            'display_name' => 'New Setting', 'namespace' => 'checkout', 'key' => 'new_key',
            'type' => 'string', 'value' => 'chosen value',
        ]);
    }

    public function test_store_falls_back_to_the_boolean_value_when_value_is_blank(): void
    {
        $this->actingAs($this->actingAsAdmin(['add_setting']), 'admin')->post(route('settings.store'), [
            'display_name' => 'Flag Setting', 'namespace' => 'checkout', 'key' => 'flag_key',
            'type' => 'boolean', 'value' => '', 'boolean_value' => 'true',
        ])->assertRedirect()->assertSessionHas('add-success');

        $this->assertDatabaseHas('settings', ['key' => 'flag_key', 'value' => 'true']);
    }

    public function test_update_uses_the_posted_id_and_keeps_success_contract(): void
    {
        $setting = $this->setting();

        $this->actingAs($this->actingAsAdmin(['edit_setting']), 'admin')
            ->put(route('settings.update', $setting->id), [
                'id' => $setting->id, 'display_name' => 'Renamed', 'namespace' => 'general',
                'key' => 'existing_key', 'type' => 'string', 'value' => 'updated value',
            ])->assertRedirect(route('settings.index'))->assertSessionHas('edit-success');

        $setting->refresh();
        $this->assertSame('Renamed', $setting->display_name);
        $this->assertSame('updated value', $setting->value);
    }

    public function test_destroy_deletes_the_setting_and_flashes_success(): void
    {
        $setting = $this->setting();

        $this->actingAs($this->actingAsAdmin(['delete_setting']), 'admin')
            ->delete(route('settings.destroy', $setting->id))
            ->assertRedirect(route('settings.index'))->assertSessionHas('delete-success');

        $this->assertModelMissing($setting);
    }

    public function test_destroy_missing_setting_redirects_back_with_errors(): void
    {
        $this->from(route('settings.index'))
            ->actingAs($this->actingAsAdmin(['delete_setting']), 'admin')
            ->delete(route('settings.destroy', 99999))
            ->assertRedirect(route('settings.index'))->assertSessionHasErrors();
    }

    public function test_static_settings_toggle_checked_and_unchecked_flags(): void
    {
        $this->actingAs($this->actingAsAdmin(['edit_setting']), 'admin')
            ->put(route('staticSetting.update'), [
                'update_open' => '1', 'confirm_place_order' => '1',
            ])->assertRedirect();

        $flags = StaticSetting::firstOrFail();
        $this->assertTrue((bool) $flags->update_open);
        $this->assertTrue((bool) $flags->confirm_place_order);
        $this->assertFalse((bool) $flags->create_new_order_back_office);
        $this->assertFalse((bool) $flags->show_unavailable_offers);
    }

    public function test_add_zip_code_creates_the_row_and_returns_json(): void
    {
        $this->actingAs($this->actingAsAdmin(['add_setting']), 'admin')
            ->postJson(route('zip-codes.store'), ['zip_code' => 54321])
            ->assertOk()->assertExactJson(['zip_code' => 54321]);

        $this->assertDatabaseHas('zip_codes', ['zip_code' => 54321]);
    }

    public function test_add_zip_code_rejects_duplicates(): void
    {
        ZipCode::create(['zip_code' => 11111]);

        $this->actingAs($this->actingAsAdmin(['add_setting']), 'admin')
            ->postJson(route('zip-codes.store'), ['zip_code' => 11111])
            ->assertUnprocessable()->assertJsonValidationErrors('zip_code');
    }

    public function test_setting_service_builds_index_data_and_updates_flags(): void
    {
        $setting = $this->setting();
        ZipCode::create(['zip_code' => 98765]);
        $service = app(SettingService::class);

        $data = $service->indexData();
        $this->assertTrue($data['settings']->contains($setting));
        $this->assertInstanceOf(Setting::class, $data['setting']);
        $this->assertTrue($data['zipCodes']->contains('zip_code', 98765));

        $updated = $service->updateStaticSettings(['update_open' => true, 'confirm_place_order' => false]);
        $this->assertInstanceOf(StaticSetting::class, $updated);
        $this->assertTrue((bool) $updated->update_open);
        $this->assertFalse((bool) $updated->confirm_place_order);
    }
}
