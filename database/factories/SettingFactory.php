<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Setting>
 */
class SettingFactory extends Factory
{
    public function definition(): array
    {
        $type = fake()->randomElement(['string', 'integer', 'float', 'boolean', 'color']);

        return [
            'display_name' => fake()->unique()->word(),
            'namespace' => 'general',
            'key' => fake()->unique()->slug(),
            'value' => match ($type) {
                'string' => fake()->word(),
                'integer' => fake()->numberBetween(1, 1000),
                'float' => fake()->randomFloat(2, 1, 1000),
                'boolean' => fake()->boolean(),
                'color' => fake()->hexColor(),
            },
            'type' => $type,
        ];
    }
}
