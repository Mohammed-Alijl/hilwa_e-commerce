<?php

namespace Database\Factories;

use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\ProductFeatured>
 */
class ProductFeaturedFactory extends Factory
{
    public function definition(): array
    {
        return [
            'product_id' => Product::factory(),
            'start_at' => now(),
            'end_at' => now()->addDays(7),
            'display_order' => fake()->numberBetween(1, 10),
            'status' => true,
        ];
    }
}
