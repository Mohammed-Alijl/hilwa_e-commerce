<?php

namespace Database\Seeders;

use App\Models\ProductDiscount;
use Illuminate\Database\Seeder;

class ProductDiscountSeeder extends Seeder
{
    public function run(): void
    {
        ProductDiscount::factory()->count(10)->create();
    }
}
