<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Order;
use App\Models\Product;
use App\Models\ProductDiscount;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class OrderSeeder extends Seeder
{
    private Carbon $today;

    /** @var array<int, User> */
    private array $customers = [];

    /** @var array<int, User> */
    private array $drivers = [];

    /** @var array<string, Product> */
    private array $products = [];

    public function run(): void
    {
        if (app()->environment('production')) {
            return;
        }

        DB::transaction(function (): void {
            $this->today = now()->startOfDay();
            $this->seedCatalog();
            $this->seedPeople();
            $this->seedLatestOrders();
            $this->seedDeliveries();
            $this->seedUnassigned();
            $this->seedHourlyOrders();
            $this->seedHistory();
            $this->seedDiscounts();
        });
    }

    private function seedCatalog(): void
    {
        $unit = Unit::where('name->en', 'Piece')->first()
            ?? Unit::create(['name' => ['en' => 'Piece', 'ar' => 'قطعة']]);
        $category = Category::where('name->en', 'Demo Water')->first()
            ?? Category::create([
                'name' => ['en' => 'Demo Water', 'ar' => 'مياه تجريبية'],
                'display_order' => 1,
                'color_code' => '#0E7490',
                'status' => 1,
            ]);

        for ($i = 1; $i <= 12; $i++) {
            $sku = sprintf('DEMO-%03d', $i);
            $this->products[$sku] = Product::updateOrCreate(['sku' => $sku], [
                'name' => ['en' => 'Demo Product '.$i, 'ar' => 'منتج تجريبي '.$i],
                'description_en' => 'Deterministic demo product',
                'description_ar' => 'منتج تجريبي',
                'price' => $i * 10,
                'special_price' => 0,
                'min_quantity' => 5,
                'max_quantity' => 50,
                'show_customer_app' => 1,
                'weight_in_points' => 1,
                'unit_id' => $unit->id,
                'category_id' => $category->id,
                'stock_quantity' => $i <= 9 ? 2 : 100,
                'stock_status' => '0',
                'status' => 1,
            ]);
        }
    }

    private function seedPeople(): void
    {
        $customerNames = [
            'Noura Al-Harbi', 'Mohammed Al-Otaibi', 'Sara Al-Zahrani',
            'Abdullah Al-Qahtani', 'Hessa Al-Shammari', 'Khalid Al-Ghamdi',
        ];
        foreach ($customerNames as $index => $name) {
            $this->customers[$index] = $this->demoUser(
                sprintf('demo.customer.%02d@hilwa.test', $index + 1),
                $name,
                'customer',
                false,
                sprintf('05%06d', $index + 1)
            );
        }

        $named = [13 => 'Faisal Al-Dosari', 36 => 'Khalid Al-Ghamdi', 37 => 'Omar Al-Shehri', 38 => 'Ali Al-Harbi'];
        for ($i = 1; $i <= 86; $i++) {
            $this->drivers[$i] = $this->demoUser(
                sprintf('demo.driver.%02d@hilwa.test', $i),
                $named[$i] ?? sprintf('Demo Driver %02d', $i),
                'driver',
                $i <= 12,
                sprintf('05%06d', 100 + $i)
            );
        }
    }

    private function demoUser(string $email, string $name, string $type, bool $online, string $mobile): User
    {
        $user = User::firstOrNew(['email' => $email]);
        $user->fill([
            'name' => $name,
            'mobile_number' => $mobile,
            'type' => $type,
            'status' => 1,
        ]);
        $user->forceFill(['password' => Hash::make('password'), 'is_online' => $online])->save();

        return $user;
    }

    private function seedLatestOrders(): void
    {
        $named = [
            ['ORD-10482', 0, 'cash_on_delivery', 'out_for_delivery', '145.00', 13, 6],
            ['ORD-10481', 1, 'online_paid', 'confirmed', '238.00', null, 5],
            ['ORD-10480', 2, 'unpaid', 'pending', '86.00', null, 4],
            ['ORD-10479', 3, 'cash_on_delivery', 'assigned', '319.00', 36, 3],
            ['ORD-10478', 4, 'online_paid', 'delivered', '174.00', 37, 2],
            ['ORD-10477', 5, 'refunded', 'returned', '112.00', 38, 1],
        ];

        foreach ($named as [$number, $customer, $payment, $status, $total, $driver, $minute]) {
            $placedAt = $this->placedAt(23, $minute);
            $this->order($number, [
                'customer_id' => $this->customers[$customer]->id,
                'driver_id' => $driver === null ? null : $this->drivers[$driver]->id,
                'status' => $status,
                'payment_status' => $payment,
                'delivered_at' => $status === 'delivered' ? $placedAt : null,
                'placed_at' => $placedAt,
            ], $this->item($this->products['DEMO-012'], $total));
        }
    }

    private function seedDeliveries(): void
    {
        for ($i = 1; $i <= 22; $i++) {
            $this->order(sprintf('ORD-%05d', 40000 + $i), [
                'customer_id' => $this->customers[$i % 6]->id,
                'driver_id' => $this->drivers[13 + $i]->id,
                'status' => 'out_for_delivery',
                'payment_status' => 'cash_on_delivery',
                'placed_at' => $this->placedAt(22, $i),
            ], $this->item($this->products['DEMO-011'], '100.00'));
        }
    }

    private function seedUnassigned(): void
    {
        for ($i = 1; $i <= 5; $i++) {
            $this->order(sprintf('ORD-%05d', 50000 + $i), [
                'customer_id' => $this->customers[$i]->id,
                'driver_id' => null,
                'status' => $i % 2 === 0 ? 'pending' : 'confirmed',
                'payment_status' => 'unpaid',
                'placed_at' => $this->placedAt(21, $i),
            ], $this->item($this->products['DEMO-010'], '100.00'));
        }
    }

    private function seedHourlyOrders(): void
    {
        $statuses = ['pending', 'confirmed', 'assigned', 'delivered', 'cancelled', 'returned'];
        $payments = ['cash_on_delivery', 'online_paid', 'unpaid', 'refunded'];

        for ($hour = 0; $hour <= 23; $hour++) {
            $placedAt = $this->placedAt($hour, 0);
            $status = $statuses[$hour % 6];
            $this->order(sprintf('ORD-%05d', 20001 + $hour), [
                'customer_id' => $this->customers[$hour % 6]->id,
                'driver_id' => $this->drivers[($hour % 12) + 1]->id,
                'status' => $status,
                'payment_status' => $payments[$hour % 4],
                'delivered_at' => $status === 'delivered' ? $placedAt : null,
                'placed_at' => $placedAt,
            ], $this->item($this->products[sprintf('DEMO-%03d', ($hour % 5) + 1)], '100.00'));
        }
    }

    private function seedHistory(): void
    {
        for ($i = 1; $i <= 60; $i++) {
            $day = (int) ceil($i / 2);
            $placedAt = $this->today->copy()->subDays($day)->addHours($i % 2 === 0 ? 18 : 9);
            $cashOrder = $i % 6 === 0;
            $product = $this->products[sprintf('DEMO-%03d', ($i % 5) + 1)];
            $total = $cashOrder ? '835.00' : '50.00';

            $this->order(sprintf('ORD-%05d', 30000 + $i), [
                'customer_id' => $this->customers[$i % 6]->id,
                'driver_id' => $this->drivers[39 + $i % 48]->id,
                'status' => 'delivered',
                'payment_status' => $cashOrder ? 'cash_on_delivery' : 'online_paid',
                'delivered_at' => $placedAt->copy()->addHours(2),
                'placed_at' => $placedAt,
            ], $this->item($product, $total));
        }
    }

    private function seedDiscounts(): void
    {
        for ($i = 0; $i < 4; $i++) {
            ProductDiscount::updateOrCreate(
                ['product_id' => $this->products[sprintf('DEMO-%03d', $i + 1)]->id, 'discount_type' => 'percent'],
                [
                    'start_date' => $this->today->toDateString(),
                    'end_date' => $this->today->copy()->addDays(3 + $i)->toDateString(),
                    'discount_value' => 10,
                ]
            );
        }
    }

    private function order(string $number, array $attributes, array $item): void
    {
        $total = $item['line_total'];
        $order = Order::updateOrCreate(['order_number' => $number], array_merge([
            'subtotal' => $total,
            'delivery_fee' => '0.00',
            'discount_total' => '0.00',
            'total' => $total,
            'delivered_at' => null,
            'cash_collected_at' => null,
            'notes' => null,
        ], $attributes));
        $order->items()->delete();
        $order->items()->create($item);
    }

    private function item(Product $product, string $unitPrice): array
    {
        return [
            'product_id' => $product->id,
            'product_name' => $product->getTranslation('name', 'en'),
            'sku' => $product->sku,
            'unit_price' => $unitPrice,
            'quantity' => 1,
            'line_total' => $unitPrice,
        ];
    }

    private function placedAt(int $hour, int $minute): Carbon
    {
        return $this->today->copy()->addHours($hour)->addMinutes($minute);
    }
}
