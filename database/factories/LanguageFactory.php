<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Language>
 */
class LanguageFactory extends Factory
{
    public function definition(): array
    {
        return [
            'name' => fake()->randomElement(['English', 'Arabic', 'French', 'Spanish']),
            'code' => fake()->randomElement(['en', 'ar', 'fr', 'es']),
        ];
    }
}
