<?php

namespace Database\Seeders;

use App\Models\Coupon;
use App\Models\Product;
use Illuminate\Database\Seeder;

class CouponSeeder extends Seeder
{
    public function run(): void
    {
        $products = Product::whereIn('sku', ['DEMO-001', 'DEMO-002', 'DEMO-003', 'DEMO-004'])
            ->orderBy('sku')
            ->get()
            ->values();

        $coupons = [
            ['code' => 'DEMO10', 'value' => 10],
            ['code' => 'DEMO15', 'value' => 15],
            ['code' => 'DEMO20', 'value' => 20],
            ['code' => 'DEMO25', 'value' => 25],
        ];

        foreach ($products as $index => $product) {
            Coupon::updateOrCreate(
                ['code' => $coupons[$index]['code']],
                [
                    'product_id' => $product->id,
                    'start_date' => now()->toDateString(),
                    'end_date' => now()->addDays(3 + $index)->toDateString(),
                    'discount_type' => 'percent',
                    'discount_value' => $coupons[$index]['value'],
                ]
            );
        }
    }
}
