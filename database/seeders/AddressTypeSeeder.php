<?php

namespace Database\Seeders;

use App\Models\AddressType;
use Illuminate\Database\Seeder;

class AddressTypeSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $names = ['home', 'office', 'other'];
        foreach ($names as $name) {
            AddressType::firstOrCreate(['name' => $name]);
        }
    }
}
