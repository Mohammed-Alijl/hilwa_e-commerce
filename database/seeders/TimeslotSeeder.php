<?php

namespace Database\Seeders;

use App\Models\Timeslot;
use Illuminate\Database\Seeder;

class TimeslotSeeder extends Seeder
{
    public function run(): void
    {
        Timeslot::factory()->count(20)->create();
    }
}
