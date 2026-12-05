<?php

namespace Database\Seeders;

// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // \App\Models\User::factory(10)->create();

        // \App\Models\User::factory()->create([
        //     'name' => 'Test User',
        //     'email' => 'test@example.com',
        // ]);
        $this->call([
            // Foundation data (no dependencies)
            CountrySeeder::class,
            StateSeeder::class,
            LanguageSeeder::class,
            UnitSeeder::class,
            EntitySeeder::class,
            AddressTypeSeeder::class,
            DaySeeder::class,
            TimeslotSeeder::class,

            // Dependent on foundation
            CitySeeder::class,
            StoreSeeder::class,
            ZoneSeeder::class,

            // Users & Admins
            PermissionSeeder::class,
            AdminSeeder::class,

            // Settings
            SettingSeeder::class,
            ZipCodeSeeder::class,
            StaticSettingSeeder::class,

            // Catalog
            AttributeSeeder::class,
            AttributeValueSeeder::class,
            CategorySeeder::class,
            ProductSeeder::class,
            VariantSeeder::class,
            ProductImageSeeder::class,
            ProductDiscountSeeder::class,
            FeaturedProductSeeder::class,

            // Customer data
            CustomerAddressSeeder::class,

            // Orders & Returns
            OrderSeeder::class,
            // Coupons reference the demo products created by OrderSeeder.
            CouponSeeder::class,
            OrderItemSeeder::class,
            ReturnRequestSeeder::class,
        ]);
    }
}
