<?php

namespace Database\Seeders;

use App\Models\Entity;
use Illuminate\Database\Seeder;

class EntitySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $names = [
            'products',
            'category',
        ];
        foreach ($names as $name) {
            Entity::firstOrCreate([
                'name' => $name,
            ]);
        }
    }
}
