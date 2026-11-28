<?php

namespace Database\Factories;

use App\Models\City;
use App\Models\Store;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Zone>
 */
class ZoneFactory extends Factory
{
    public function definition(): array
    {
        return [
            'name' => fake()->unique()->city(),
            'city_id' => City::factory(),
            'store_id' => Store::factory(),
            'status' => true,
            'postal_codes' => [fake()->postcode(), fake()->postcode()],
        ];
    }
}
