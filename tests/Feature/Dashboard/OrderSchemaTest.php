<?php

namespace Tests\Feature\Dashboard;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Enums\ReturnStatus;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class OrderSchemaTest extends TestCase
{
    use RefreshDatabase;

    public function test_order_tables_columns_and_indexes_exist(): void
    {
        $tables = [
            'orders' => [
                'order_number', 'customer_id', 'driver_id', 'status', 'payment_status',
                'subtotal', 'delivery_fee', 'discount_total', 'total',
                'placed_at', 'delivered_at', 'cash_collected_at', 'notes',
            ],
            'order_items' => [
                'order_id', 'product_id', 'product_name', 'sku',
                'unit_price', 'quantity', 'line_total',
            ],
            'return_requests' => [
                'order_id', 'reason', 'status', 'requested_at', 'resolved_at',
            ],
        ];

        foreach ($tables as $table => $columns) {
            $this->assertTrue(Schema::hasTable($table), "Table [$table] is missing.");
            foreach ($columns as $column) {
                $this->assertTrue(Schema::hasColumn($table, $column), "Column [$table.$column] is missing.");
            }
        }

        $this->assertTrue(Schema::hasColumns('users', ['is_online', 'last_seen_at']));

        $this->assertIndex('orders', ['status', 'placed_at']);
        $this->assertIndex('orders', ['driver_id', 'status']);
        $this->assertIndex('orders', ['order_number'], unique: true);
        $this->assertIndex('order_items', ['order_id']);
        $this->assertIndex('order_items', ['product_id']);
        $this->assertIndex('return_requests', ['status']);
    }

    public function test_enum_values_match_the_documented_lifecycle(): void
    {
        $this->assertSame(
            ['pending', 'confirmed', 'assigned', 'out_for_delivery', 'delivered', 'cancelled', 'returned'],
            array_map(fn (OrderStatus $status) => $status->value, OrderStatus::cases())
        );
        $this->assertSame(
            ['unpaid', 'cash_on_delivery', 'online_paid', 'refunded'],
            array_map(fn (PaymentStatus $status) => $status->value, PaymentStatus::cases())
        );
        $this->assertSame(
            ['pending', 'approved', 'rejected', 'completed'],
            array_map(fn (ReturnStatus $status) => $status->value, ReturnStatus::cases())
        );
    }

    /**
     * Assert an index covering exactly the given leading columns exists.
     *
     * @param  array<int, string>  $columns
     */
    private function assertIndex(string $table, array $columns, bool $unique = false): void
    {
        $found = collect(DB::select('SHOW INDEX FROM '.$table))
            ->groupBy('Key_name')
            ->contains(function ($rows) use ($columns, $unique) {
                $covered = $rows->sortBy('Seq_in_index')->pluck('Column_name')->all();
                $isUnique = ! (bool) $rows->first()->Non_unique;

                return array_slice($covered, 0, count($columns)) === $columns && $isUnique === $unique;
            });

        $this->assertTrue($found, sprintf(
            'Expected %s index on [%s].%s',
            $unique ? 'unique' : 'non-unique',
            $table,
            implode(', ', $columns)
        ));
    }
}
