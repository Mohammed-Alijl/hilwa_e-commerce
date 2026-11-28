<?php

namespace Database\Seeders;

use App\Models\ProductFeatured;
use Illuminate\Database\Seeder;

class FeaturedProductSeeder extends Seeder
{
    public function run(): void
    {
        ProductFeatured::factory()->count(10)->create();
    }
}
