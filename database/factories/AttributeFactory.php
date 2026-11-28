<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Attribute>
 */
class AttributeFactory extends Factory
{
    public function definition(): array
    {
        return [
            'name' => fake()->unique()->word(),
            'display_order' => fake()->numberBetween(1, 10),
            'frontend_type' => fake()->randomElement(['image', 'color', 'list', 'menu']),
            'status' => true,
        ];
    }
}
