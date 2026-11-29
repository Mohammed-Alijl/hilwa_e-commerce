<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

/**
 * Reference data and permissions ordinary tests depend on. Demo factories
 * are left to the tests that explicitly opt into them.
 */
class TestFixtureSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            CountrySeeder::class,
            StateSeeder::class,
            CitySeeder::class,
            LanguageSeeder::class,
            AddressTypeSeeder::class,
            DaySeeder::class,
            PermissionSeeder::class,
            AdminSeeder::class,
            StaticSettingSeeder::class,
        ]);
    }
}
