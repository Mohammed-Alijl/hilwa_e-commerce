<?php

namespace Database\Factories;

use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\ProductDiscount>
 */
class ProductDiscountFactory extends Factory
{
    public function definition(): array
    {
        return [
            'product_id' => Product::factory(),
            'start_date' => now(),
            'end_date' => now()->addDays(7),
            'discount_type' => fake()->randomElement(['fixed', 'percent']),
            'discount_value' => fake()->randomFloat(2, 1, 50),
        ];
    }
}
