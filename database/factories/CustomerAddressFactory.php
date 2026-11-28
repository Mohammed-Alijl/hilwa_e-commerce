<?php

namespace Database\Factories;

use App\Models\AddressType;
use App\Models\City;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\CustomerAddress>
 */
class CustomerAddressFactory extends Factory
{
    public function definition(): array
    {
        return [
            'city_id' => City::factory(),
            'address_type_id' => AddressType::factory(),
            'customer_id' => User::factory()->customer(),
            'address_one' => fake()->streetAddress(),
            'address_two' => fake()->secondaryAddress(),
            'street' => fake()->streetName(),
            'district' => fake()->city(),
            'status' => true,
            'isDefault' => false,
            'use_for' => fake()->randomElement(['delivery', 'billing']),
            'postal_code' => (int) fake()->postcode(),
            'latitude' => fake()->latitude(),
            'longitude' => fake()->longitude(),
        ];
    }
}
