<?php

namespace Tests\Feature\Dashboard;

use App\Models\Day;
use App\Models\Timeslot;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use RuntimeException;
use Tests\Concerns\ActingAsAdmin;
use Tests\TestCase;

class TimeslotTest extends TestCase
{
    use RefreshDatabase, ActingAsAdmin;

    private function day(): Day
    {
        return Day::firstOrFail();
    }

    private function timeslot(array $overrides = []): Timeslot
    {
        return Timeslot::create(array_merge([
            'day_id' => $this->day()->id,
            'start_time' => '09:00',
            'end_time' => '11:00',
            'total_order' => 5,
            'display_order' => 1,
        ], $overrides));
    }

    public function test_index_lists_timeslots(): void
    {
        $slot = $this->timeslot();

        $this->actingAs($this->actingAsAdmin(['view_timeslot']), 'admin')->get(route('timeslots.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Timeslots/Index')
                ->has('timeslots.data')
                ->where('timeslots.data.0.id', $slot->id)
                ->has('days')
                ->where('filters.search', ''));

        $this->actingAs($this->actingAsAdmin(), 'admin')->get(route('timeslots.index'))->assertForbidden();
    }

    public function test_create_shows_form_data(): void
    {
        $this->actingAs($this->actingAsAdmin(['add_timeslot']), 'admin')->get(route('timeslots.create'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Dashboard/Timeslots/Create')->has('days'));
    }

    public function test_store_creates_timeslot_and_enables_day_delivery(): void
    {
        $day = $this->day();
        $day->update(['delivery_available' => 0]);

        $this->actingAs($this->actingAsAdmin(['add_timeslot']), 'admin')
            ->post(route('timeslots.store'), [
                'day_id' => $day->id,
                'start_time' => '09:00',
                'end_time' => '11:00',
                'total_order' => 5,
                'display_order' => 1,
            ])
            ->assertRedirect(route('timeslots.index'))
            ->assertSessionHas('add-success');

        $this->assertDatabaseHas('timeslots', ['day_id' => $day->id, 'start_time' => '09:00:00', 'end_time' => '11:00:00', 'total_order' => 5]);
        $this->assertSame(1, $day->refresh()->delivery_available);
    }

    public function test_show_and_edit_return_timeslot(): void
    {
        $slot = $this->timeslot();
        $admin = $this->actingAs($this->actingAsAdmin(['view_timeslot', 'edit_timeslot']), 'admin');

        $admin->get(route('timeslots.show', $slot->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Dashboard/Timeslots/Show')->where('timeslot.id', $slot->id));
        $admin->get(route('timeslots.edit', $slot->id))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Dashboard/Timeslots/Edit')->where('timeslot.id', $slot->id)->has('days'));
    }

    public function test_update_changes_timeslot(): void
    {
        $slot = $this->timeslot();
        $day = $this->day();

        $this->actingAs($this->actingAsAdmin(['edit_timeslot']), 'admin')
            ->put(route('timeslots.update', $slot->id), [
                'day_id' => $day->id,
                'start_time' => '08:00',
                'end_time' => '10:00',
                'total_order' => 7,
                'display_order' => 2,
            ])
            ->assertRedirect(route('timeslots.index'))
            ->assertSessionHas('edit-success');

        $this->assertDatabaseHas('timeslots', ['id' => $slot->id, 'start_time' => '08:00:00', 'total_order' => 7, 'display_order' => 2]);
    }

    public function test_destroy_deletes_timeslot(): void
    {
        $slot = $this->timeslot();

        $this->actingAs($this->actingAsAdmin(['delete_timeslot']), 'admin')
            ->delete(route('timeslots.destroy', $slot->id))
            ->assertRedirect(route('timeslots.index'))
            ->assertSessionHas('delete-success');

        $this->assertDatabaseMissing('timeslots', ['id' => $slot->id]);
    }

    public function test_store_rejects_invalid_payload(): void
    {
        $this->actingAs($this->actingAsAdmin(['add_timeslot']), 'admin')
            ->post(route('timeslots.store'), ['day_id' => '', 'start_time' => '10:00', 'end_time' => '09:00'])
            ->assertRedirect()
            ->assertSessionHasErrors(['day_id', 'end_time', 'total_order', 'display_order']);
    }

    public function test_day_write_failure_rolls_back_created_timeslot(): void
    {
        $admin = $this->actingAsAdmin(['add_timeslot']);
        $day = $this->day();
        $day->update(['delivery_available' => 0]);
        Day::updating(function () {
            throw new RuntimeException('Simulated day write failure');
        });

        $this->actingAs($admin, 'admin')
            ->post(route('timeslots.store'), [
                'day_id' => $day->id,
                'start_time' => '09:00',
                'end_time' => '11:00',
                'total_order' => 5,
                'display_order' => 1,
            ])
            ->assertServerError();

        $this->assertDatabaseMissing('timeslots', ['day_id' => $day->id]);
        $this->assertSame(0, $day->refresh()->delivery_available);
    }

    public static function protectedEndpoints(): array
    {
        return [
            ['get', 'timeslots.index'],
            ['get', 'timeslots.create'],
            ['get', 'timeslots.show'],
            ['get', 'timeslots.edit'],
            ['post', 'timeslots.store'],
            ['put', 'timeslots.update'],
            ['delete', 'timeslots.destroy'],
        ];
    }

    #[DataProvider('protectedEndpoints')]
    public function test_each_endpoint_denies_an_admin_without_its_permission(string $verb, string $name): void
    {
        $slot = $this->timeslot();
        $route = in_array($name, ['timeslots.show', 'timeslots.edit', 'timeslots.update', 'timeslots.destroy'], true)
            ? route($name, $slot->id)
            : route($name);
        $this->actingAs($this->actingAsAdmin(), 'admin')->{$verb}($route)->assertForbidden();
    }
}
