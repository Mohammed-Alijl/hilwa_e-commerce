<?php

namespace Database\Seeders;

use App\Models\StaticSetting;
use Illuminate\Database\Seeder;

class StaticSettingSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        StaticSetting::firstOrCreate([
            'update_open' => false,
            'confirm_place_order' => false,
            'create_new_order_back_office' => false,
            'show_unavailable_offers' => false,
        ]);
    }
}
