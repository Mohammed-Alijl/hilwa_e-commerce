<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\Unit;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Product>
 */
class ProductFactory extends Factory
{
    public function definition(): array
    {
        return [
            'name' => fake()->unique()->words(3, true),
            'description_en' => fake()->sentence(),
            'description_ar' => fake()->sentence(),
            'sku' => fake()->unique()->numerify('SKU-#####'),
            'price' => fake()->randomFloat(2, 10, 500),
            'special_price' => 0,
            'min_quantity' => 1,
            'max_quantity' => 100,
            'show_customer_app' => true,
            'weight_in_points' => 0,
            'unit_id' => Unit::factory(),
            'stock_quantity' => fake()->numberBetween(10, 100),
            'stock_status' => fake()->randomElement(['0', '1', '2', '3']),
            'category_id' => Category::factory(),
            'status' => true,
        ];
    }
}
