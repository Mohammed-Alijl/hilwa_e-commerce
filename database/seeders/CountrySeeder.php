<?php

namespace Database\Seeders;

use App\Models\Country;
use Illuminate\Database\Seeder;

class CountrySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $names = [
            'Saudi Arabia',
        ];
        foreach ($names as $name) {
            Country::firstOrCreate(['name' => $name]);
        }
    }
}
