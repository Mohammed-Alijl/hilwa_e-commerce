<?php

namespace Database\Seeders;

use App\Models\ZipCode;
use Illuminate\Database\Seeder;

class ZipCodeSeeder extends Seeder
{
    public function run(): void
    {
        ZipCode::factory()->count(10)->create();
    }
}
