<?php

namespace Tests\Feature\Dashboard;

use App\Interfaces\OrderRepositoryInterface;
use App\Models\Order;
use App\Models\Product;
use App\Models\ProductDiscount;
use App\Models\ReturnRequest;
use App\Models\User;
use App\Services\OrderService;
use Carbon\CarbonImmutable;
use Database\Seeders\OrderSeeder;
use Database\Seeders\ReturnRequestSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class DemoSeederTest extends TestCase
{
    use RefreshDatabase;

    private function seedDemo(): void
    {
        $this->travelTo(Carbon::parse('2026-11-22 12:00:00'));
        $this->seed(OrderSeeder::class);
        $this->seed(ReturnRequestSeeder::class);
    }

    public function test_demo_seeders_create_the_expected_deterministic_dashboard_data(): void
    {
        $this->seedDemo();

        $this->assertSame(86, User::where('email', 'like', 'demo.driver.%')->count());
        $this->assertSame(6, User::where('email', 'like', 'demo.customer.%')->count());
        $this->assertSame(
            ['online' => 12, 'on_delivery' => 23, 'offline' => 51, 'total' => 86],
            app(OrderService::class)->snapshot()
        );
        $this->assertSame(['amount' => 8350.0, 'currency' => 'SAR'], app(OrderService::class)->cashOnHand());
        $this->assertSame(3, app(OrderService::class)->pendingReturnsCount());

        $this->assertSame(117, Order::count());
        $this->assertSame(57, Order::whereDate('placed_at', '2026-11-22')->count());
        $this->assertCount(24, Order::whereDate('placed_at', '2026-11-22')->get()
            ->map(fn (Order $order): string => $order->placed_at->format('G'))->unique());
        $this->assertSame(
            ['ORD-10482', 'ORD-10481', 'ORD-10480', 'ORD-10479', 'ORD-10478', 'ORD-10477'],
            Order::orderByDesc('placed_at')->orderByDesc('id')->limit(6)->pluck('order_number')->all()
        );
        $this->assertSame(7, Order::whereNull('driver_id')->whereIn('status', ['pending', 'confirmed'])->count());
        $this->assertSame(9, Product::where('sku', 'like', 'DEMO-%')
            ->whereColumn('stock_quantity', '<=', 'min_quantity')->count());
        $this->assertSame(4, ProductDiscount::whereIn('product_id', Product::where('sku', 'like', 'DEMO-%')->pluck('id'))
            ->whereBetween('end_date', ['2026-11-22', '2026-11-29'])->count());
        $this->assertSame(3, ReturnRequest::where('status', 'pending')->count());

        $summary = app(OrderRepositoryInterface::class)->dashboardSummary(
            CarbonImmutable::parse('2026-11-22 00:00:00'),
            CarbonImmutable::parse('2026-11-22 23:59:59')
        );
        $this->assertSame(57, $summary['orders']);
        $this->assertGreaterThan(0, $summary['revenue']);
        $this->assertSame(57, array_sum($summary['status_counts']));
    }

    public function test_demo_seeders_do_nothing_in_production(): void
    {
        $this->app['env'] = 'production';

        app(OrderSeeder::class)->run();
        app(ReturnRequestSeeder::class)->run();
        $this->assertSame(0, User::where('email', 'like', 'demo.%')->count());
        $this->assertSame(0, Product::where('sku', 'like', 'DEMO-%')->count());

        $this->app['env'] = 'testing';
    }

    public function test_latest_orders_match_the_figma_names_statuses_and_totals(): void
    {
        $this->seedDemo();

        $orders = Order::with(['customer', 'driver'])->orderByDesc('placed_at')->orderByDesc('id')->limit(6)->get()
            ->keyBy('order_number');

        $expected = [
            'ORD-10482' => ['Noura Al-Harbi', 'cash_on_delivery', 'out_for_delivery', '145.00', 'Faisal Al-Dosari'],
            'ORD-10481' => ['Mohammed Al-Otaibi', 'online_paid', 'confirmed', '238.00', null],
            'ORD-10480' => ['Sara Al-Zahrani', 'unpaid', 'pending', '86.00', null],
            'ORD-10479' => ['Abdullah Al-Qahtani', 'cash_on_delivery', 'assigned', '319.00', 'Khalid Al-Ghamdi'],
            'ORD-10478' => ['Hessa Al-Shammari', 'online_paid', 'delivered', '174.00', 'Omar Al-Shehri'],
            'ORD-10477' => ['Khalid Al-Ghamdi', 'refunded', 'returned', '112.00', 'Ali Al-Harbi'],
        ];

        foreach ($expected as $number => [$customer, $payment, $status, $total, $driver]) {
            $order = $orders[$number];
            $this->assertSame($customer, $order->customer->name);
            $this->assertSame($payment, $order->payment_status->value);
            $this->assertSame($status, $order->status->value);
            $this->assertSame($total, $order->total);
            $this->assertSame($driver, $order->driver?->name);
            $this->assertCount(1, $order->items);
            $this->assertSame($total, $order->items->first()->line_total);
        }
    }

    public function test_demo_seeders_are_idempotent(): void
    {
        $this->seedDemo();
        $counts = [Order::count(), User::count(), Product::count(), ReturnRequest::count(), ProductDiscount::count()];

        $this->seed(OrderSeeder::class);
        $this->seed(ReturnRequestSeeder::class);

        $this->assertSame($counts, [Order::count(), User::count(), Product::count(), ReturnRequest::count(), ProductDiscount::count()]);
        $this->assertSame(117, Order::count());
        $this->assertSame(3, ReturnRequest::where('status', 'pending')->count());
    }
}
