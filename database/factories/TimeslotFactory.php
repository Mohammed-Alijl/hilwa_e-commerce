<?php

namespace Database\Factories;

use App\Models\Day;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Timeslot>
 */
class TimeslotFactory extends Factory
{
    public function definition(): array
    {
        return [
            'day_id' => Day::factory(),
            'start_time' => '08:00:00',
            'end_time' => '22:00:00',
            'total_order' => 0,
            'display_order' => fake()->numberBetween(1, 10),
        ];
    }
}
