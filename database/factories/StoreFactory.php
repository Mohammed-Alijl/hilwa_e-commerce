<?php

namespace Database\Factories;

use App\Models\City;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Store>
 */
class StoreFactory extends Factory
{
    public function definition(): array
    {
        return [
            'name' => fake()->unique()->company(),
            'email' => fake()->unique()->safeEmail(),
            'mobile_number' => fake()->numerify('########'),
            'open_time' => '08:00:00',
            'close_time' => '22:00:00',
            'city_id' => City::factory(),
            'zip_code' => (int) fake()->postcode(),
            'address' => fake()->streetAddress(),
            'latitude' => fake()->latitude(),
            'longitude' => fake()->longitude(),
            'status' => true,
        ];
    }
}
