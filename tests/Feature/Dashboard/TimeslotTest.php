<?php

namespace Tests\Feature\Dashboard;

use App\Models\Day;
use App\Models\Timeslot;
use Illuminate\Foundation\Testing\RefreshDatabase;
use RuntimeException;
use Tests\Concerns\ActingAsAdmin;
use Tests\TestCase;

class TimeslotTest extends TestCase
{
    use RefreshDatabase, ActingAsAdmin;

    public function test_index_shows_days(): void
    {
        $admin = $this->actingAsAdmin(['view_timeslot']);

        $this->actingAs($admin, 'admin')
            ->get(route('timeslots.index'))
            ->assertOk()
            ->assertViewIs('dashboard.timeslots.index')
            ->assertViewHas('days');
    }

    public function test_create_shows_days(): void
    {
        $admin = $this->actingAsAdmin(['add_timeslot']);

        $this->actingAs($admin, 'admin')
            ->get(route('timeslots.create'))
            ->assertOk()
            ->assertViewIs('dashboard.timeslots.create')
            ->assertViewHas('days');
    }

    public function test_store_creates_timeslot_and_enables_day_delivery(): void
    {
        $admin = $this->actingAsAdmin(['add_timeslot']);
        $day = Day::firstOrFail();
        $day->delivery_available = 0;
        $day->save();

        $this->actingAs($admin, 'admin')
            ->post(route('timeslots.store'), [
                'day_id' => $day->id,
                'start_time' => '09:00',
                'end_time' => '11:00',
                'total_order' => 5,
                'display_order' => 1,
            ])
            ->assertRedirect(route('timeslots.index'))
            ->assertSessionHas('add-success');

        $this->assertDatabaseHas('timeslots', [
            'day_id' => $day->id,
            'start_time' => '09:00',
            'end_time' => '11:00',
            'total_order' => 5,
            'display_order' => 1,
        ]);
        $this->assertSame(1, $day->refresh()->delivery_available);
    }

    public function test_edit_shows_day(): void
    {
        $admin = $this->actingAsAdmin(['edit_timeslot']);
        $day = Day::firstOrFail();

        $this->actingAs($admin, 'admin')
            ->get(route('timeslots.edit', ['timeslot' => $day->id]))
            ->assertOk()
            ->assertViewIs('dashboard.timeslots.edit')
            ->assertViewHas('day')
            ->assertViewHas('days');
    }

    public function test_update_updates_timeslot_rows(): void
    {
        $admin = $this->actingAsAdmin(['edit_timeslot']);
        $day = Day::firstOrFail();
        $first = Timeslot::create(['day_id' => $day->id, 'start_time' => '09:00', 'end_time' => '11:00', 'total_order' => 5, 'display_order' => 1]);
        $second = Timeslot::create(['day_id' => $day->id, 'start_time' => '13:00', 'end_time' => '15:00', 'total_order' => 3, 'display_order' => 2]);

        $this->actingAs($admin, 'admin')
            ->put(route('timeslots.update', ['timeslot' => $day->id]), [
                'timeslot_id' => [$first->id, $second->id],
                'start_time' => ['08:00', '14:00'],
                'end_time' => ['10:00', '16:00'],
                'total_order' => [7, 9],
                'display_order' => [1, 2],
            ])
            ->assertRedirect(route('timeslots.index'))
            ->assertSessionHas('edit-success');

        $this->assertDatabaseHas('timeslots', ['id' => $first->id, 'start_time' => '08:00', 'total_order' => 7]);
        $this->assertDatabaseHas('timeslots', ['id' => $second->id, 'start_time' => '14:00', 'total_order' => 9]);
    }

    public function test_update_with_mismatched_arrays_fails_and_does_not_change_data(): void
    {
        $admin = $this->actingAsAdmin(['edit_timeslot']);
        $day = Day::firstOrFail();
        $timeslot = Timeslot::create(['day_id' => $day->id, 'start_time' => '09:00', 'end_time' => '11:00', 'total_order' => 5, 'display_order' => 1]);

        $this->actingAs($admin, 'admin')
            ->put(route('timeslots.update', ['timeslot' => $day->id]), [
                'timeslot_id' => [$timeslot->id],
                'start_time' => ['08:00', '14:00'],
                'end_time' => ['10:00', '16:00'],
                'total_order' => [7, 9],
                'display_order' => [1, 2],
            ])
            ->assertRedirect()
            ->assertSessionHasErrors()
            ->assertSessionMissing('edit-success');

        $this->assertDatabaseHas('timeslots', ['id' => $timeslot->id, 'start_time' => '09:00', 'total_order' => 5]);
    }

    public function test_update_rejects_missing_columns(): void
    {
        $admin = $this->actingAsAdmin(['edit_timeslot']);

        $this->actingAs($admin, 'admin')
            ->putJson(route('timeslots.update', ['timeslot' => Day::firstOrFail()->id]), [])
            ->assertUnprocessable();
    }

    public function test_update_rejects_columns_with_different_row_keys(): void
    {
        $admin = $this->actingAsAdmin(['edit_timeslot']);
        $day = Day::firstOrFail();
        $timeslot = Timeslot::create(['day_id' => $day->id, 'start_time' => '09:00', 'end_time' => '11:00', 'total_order' => 5, 'display_order' => 1]);

        $this->actingAs($admin, 'admin')
            ->putJson(route('timeslots.update', ['timeslot' => $day->id]), [
                'timeslot_id' => [1 => $timeslot->id],
                'start_time' => ['08:00'],
                'end_time' => ['10:00'],
                'total_order' => [7],
                'display_order' => [1],
            ])
            ->assertUnprocessable();

        $this->assertDatabaseHas('timeslots', ['id' => $timeslot->id, 'start_time' => '09:00']);
    }

    public function test_day_write_failure_rolls_back_created_timeslot(): void
    {
        $admin = $this->actingAsAdmin(['add_timeslot']);
        $day = Day::firstOrFail();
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

    public function test_batch_failure_rolls_back_earlier_updates(): void
    {
        $admin = $this->actingAsAdmin(['edit_timeslot']);
        $day = Day::firstOrFail();
        $first = Timeslot::create(['day_id' => $day->id, 'start_time' => '09:00', 'end_time' => '11:00', 'total_order' => 5, 'display_order' => 1]);
        $second = Timeslot::create(['day_id' => $day->id, 'start_time' => '13:00', 'end_time' => '15:00', 'total_order' => 3, 'display_order' => 2]);
        Timeslot::updating(function (Timeslot $timeslot) use ($second) {
            if ($timeslot->id === $second->id) {
                throw new RuntimeException('Simulated second row write failure');
            }
        });

        $this->actingAs($admin, 'admin')
            ->put(route('timeslots.update', ['timeslot' => $day->id]), [
                'timeslot_id' => [$first->id, $second->id],
                'start_time' => ['08:00', '14:00'],
                'end_time' => ['10:00', '16:00'],
                'total_order' => [7, 9],
                'display_order' => [1, 2],
            ])
            ->assertServerError();

        $this->assertSame('09:00:00', $first->refresh()->start_time);
        $this->assertSame(5, $first->total_order);
    }
}
