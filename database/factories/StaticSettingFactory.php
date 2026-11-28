<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\StaticSetting>
 */
class StaticSettingFactory extends Factory
{
    public function definition(): array
    {
        return [
            'update_open' => fake()->boolean(),
            'confirm_place_order' => fake()->boolean(),
            'create_new_order_back_office' => fake()->boolean(),
            'show_unavailable_offers' => fake()->boolean(),
        ];
    }
}
