<?php

namespace App\Services;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Interfaces\CustomerRepositoryInterface;
use App\Interfaces\DriverRepositoryInterface;
use App\Interfaces\OrderItemRepositoryInterface;
use App\Interfaces\OrderRepositoryInterface;
use App\Interfaces\ProductRepositoryInterface;
use App\Interfaces\ReturnRequestRepositoryInterface;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Throwable;

class OrderService
{
    public function __construct(
        private OrderRepositoryInterface $orders,
        private OrderItemRepositoryInterface $items,
        private CustomerRepositoryInterface $customers,
        private DriverRepositoryInterface $drivers,
        private ProductRepositoryInterface $products,
        private ReturnRequestRepositoryInterface $returns,
    ) {
    }

    public function create(array $data): Order
    {
        try {
            return DB::transaction(function () use ($data) {
                $items = $this->prepareItems($data['items']);
                $order = $this->orders->create(array_merge($this->orderData($data, $items), [
                    // The non-null unique number is finalized from the id before commit.
                    'order_number' => 'TMP-'.Str::uuid(),
                    'status' => OrderStatus::Pending,
                    'placed_at' => now(),
                ]));
                $this->orders->update($order->id, [
                    'order_number' => 'ORD-'.str_pad((string) (10000 + $order->id), 5, '0', STR_PAD_LEFT),
                ]);
                $this->items->replaceForOrder($order->id, $items);

                return $this->orders->find($order->id);
            });
        } catch (Throwable $e) {
            Log::error('Order creation failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function update(int $id, array $data): Order
    {
        try {
            return DB::transaction(function () use ($id, $data) {
                $order = $this->orders->findForUpdate($id);
                $this->ensureEditable($order, 'status', 'not_editable');
                $items = $this->prepareItems($data['items']);
                $fields = $this->orderData($data, $items);
                $this->ensureAssignedDriver($order->status, $fields['driver_id']);
                $this->orders->update($id, $fields);
                $this->items->replaceForOrder($id, $items);

                return $this->orders->find($id);
            });
        } catch (Throwable $e) {
            Log::error('Order update failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function assignDriver(int $id, ?int $driverId): Order
    {
        try {
            return DB::transaction(function () use ($id, $driverId) {
                $order = $this->orders->findForUpdate($id);
                $this->ensureEditable($order, 'driver_id', 'driver_locked');
                $this->validateDriver($driverId);
                $this->ensureAssignedDriver($order->status, $driverId);
                $status = $order->status === OrderStatus::Confirmed && $driverId !== null
                    ? OrderStatus::Assigned : $order->status;
                $this->orders->update($id, ['driver_id' => $driverId, 'status' => $status]);

                return $this->orders->find($id);
            });
        } catch (Throwable $e) {
            Log::error('Order driver assignment failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function changeStatus(int $id, OrderStatus $status): Order
    {
        try {
            return DB::transaction(fn () => $this->transition($this->orders->findForUpdate($id), $status));
        } catch (Throwable $e) {
            Log::error('Order status change failed', ['error' => $e->getMessage(), 'id' => $id, 'status' => $status->value]);
            throw $e;
        }
    }

    public function cancel(int $id): Order
    {
        try {
            return DB::transaction(fn () => $this->transition($this->orders->findForUpdate($id), OrderStatus::Cancelled));
        } catch (Throwable $e) {
            Log::error('Order cancellation failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function paginate(array $filters): LengthAwarePaginator
    {
        try {
            return $this->orders->paginate($filters);
        } catch (Throwable $e) {
            Log::error('Order listing failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function find(int $id): Order
    {
        try {
            return $this->orders->find($id);
        } catch (Throwable $e) {
            Log::error('Order lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    /** @return array<int, array{id: int, name: string}> */
    public function customers(): array
    {
        try {
            return $this->customers->list()->map(fn (User $user): array => [
                'id' => $user->id, 'name' => $user->name,
            ])->all();
        } catch (Throwable $e) {
            Log::error('Order customer lookup failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    /** @return array<int, array{id: int, name: string}> */
    public function drivers(): array
    {
        try {
            return $this->drivers->list()->map(fn (User $user): array => [
                'id' => $user->id, 'name' => $user->name,
            ])->all();
        } catch (Throwable $e) {
            Log::error('Order driver lookup failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function pendingReturnsCount(): int
    {
        try {
            return $this->returns->pendingCount();
        } catch (Throwable $e) {
            Log::error('Pending return count failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    /** Driver presence split; delivering drivers are not counted as online too. */
    public function snapshot(): array
    {
        try {
            $counts = $this->drivers->presenceCounts();

            return [
                'online' => $counts['online'],
                'on_delivery' => $counts['on_delivery'],
                'offline' => max(0, $counts['total'] - $counts['online'] - $counts['on_delivery']),
                'total' => $counts['total'],
            ];
        } catch (Throwable $e) {
            Log::error('Driver snapshot failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function cashOnHand(): array
    {
        try {
            return ['amount' => (float) $this->orders->cashOnHand(), 'currency' => 'SAR'];
        } catch (Throwable $e) {
            Log::error('Cash on hand failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    private function transition(Order $order, OrderStatus $status): Order
    {
        if ($order->status === $status) {
            return $this->orders->find($order->id);
        }

        $allowed = $this->availableTransitions($order->status);
        if (! in_array($status, $allowed, true)) {
            throw ValidationException::withMessages(['status' => __('orders.errors.invalid_transition')]);
        }
        $this->ensureAssignedDriver($status, $order->driver_id);
        $fields = ['status' => $status];
        if ($status === OrderStatus::Delivered) {
            $fields['delivered_at'] = now();
        }
        $this->orders->update($order->id, $fields);

        return $this->orders->find($order->id);
    }

    /** @return array<int, OrderStatus> */
    private function availableTransitions(OrderStatus $status): array
    {
        return match ($status) {
            OrderStatus::Pending => [OrderStatus::Confirmed, OrderStatus::Cancelled],
            OrderStatus::Confirmed => [OrderStatus::Assigned, OrderStatus::Cancelled],
            OrderStatus::Assigned => [OrderStatus::OutForDelivery, OrderStatus::Cancelled],
            OrderStatus::OutForDelivery => [OrderStatus::Delivered, OrderStatus::Returned],
            default => [],
        };
    }

    public function indexData(array $filters): array
    {
        try {
            $page = $this->orders->paginate($filters);

            return [
                'orders' => $page->appends($filters)->through(fn (Order $order): array => $this->orderSummary($order))->toArray(),
                'filters' => [
                    'status' => $filters['status'] ?? '',
                    'payment_status' => $filters['payment_status'] ?? '',
                    'driver_id' => isset($filters['driver_id']) ? (int) $filters['driver_id'] : null,
                    'from' => $filters['from'] ?? '', 'to' => $filters['to'] ?? '', 'search' => $filters['search'] ?? '',
                    'per_page' => $page->perPage(), 'page' => $page->currentPage(),
                ],
                'statuses' => array_map(fn (OrderStatus $status): string => $status->value, OrderStatus::cases()),
                'payments' => array_map(fn (PaymentStatus $status): string => $status->value, PaymentStatus::cases()),
                'drivers' => $this->drivers->list()->map(fn (User $user): array => ['id' => $user->id, 'name' => $user->name])->all(),
            ];
        } catch (Throwable $e) {
            Log::error('Order index data lookup failed', ['error' => $e->getMessage()]);
            throw $e;
        }
    }

    public function formData(?int $id = null): array
    {
        try {
            $data = [
                'customers' => $this->customers->list()->map(fn (User $user): array => ['id' => $user->id, 'name' => $user->name])->all(),
                'drivers' => $this->drivers->list()->map(fn (User $user): array => ['id' => $user->id, 'name' => $user->name])->all(),
                'products' => $this->products->listActive()->map(fn (Product $product): array => [
                    'id' => $product->id, 'name' => $product->getTranslation('name', app()->getLocale()),
                    'sku' => $product->sku, 'price' => number_format((float) $product->price, 2, '.', ''),
                ])->all(),
                'payments' => array_map(fn (PaymentStatus $status): string => $status->value, PaymentStatus::cases()),
            ];
            if ($id !== null) {
                $order = $this->orders->find($id);
                $this->ensureEditable($order, 'status', 'not_editable');
                $data['order'] = $this->orderDetail($order);
            }

            return $data;
        } catch (Throwable $e) {
            Log::error('Order form data lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    public function showData(int $id): array
    {
        try {
            $order = $this->orders->find($id);
            $available = $this->availableTransitions($order->status);
            if ($order->driver_id === null) {
                $available = array_values(array_filter(
                    $available,
                    fn (OrderStatus $status): bool => $status !== OrderStatus::Assigned,
                ));
            }

            return [
                'order' => $this->orderDetail($order),
                'drivers' => $this->drivers(),
                'available_statuses' => array_map(
                    fn (OrderStatus $status): string => $status->value,
                    $available,
                ),
            ];
        } catch (Throwable $e) {
            Log::error('Order detail data lookup failed', ['error' => $e->getMessage(), 'id' => $id]);
            throw $e;
        }
    }

    private function orderSummary(Order $order): array
    {
        return [
            'id' => $order->id,
            'order_number' => $order->order_number,
            'customer' => ['id' => $order->customer->id, 'name' => $order->customer->name],
            'driver' => $order->driver === null ? null : ['id' => $order->driver->id, 'name' => $order->driver->name],
            'status' => $order->status->value,
            'payment_status' => $order->payment_status->value,
            'total' => $order->total,
            'placed_at' => $order->placed_at->toIso8601String(),
        ];
    }

    private function orderDetail(Order $order): array
    {
        return array_merge($this->orderSummary($order), [
            'customer_id' => $order->customer_id,
            'driver_id' => $order->driver_id,
            'subtotal' => $order->subtotal,
            'delivery_fee' => $order->delivery_fee,
            'discount_total' => $order->discount_total,
            'delivered_at' => $order->delivered_at?->toIso8601String(),
            'cash_collected_at' => $order->cash_collected_at?->toIso8601String(),
            'notes' => $order->notes,
            'items' => $order->items->map(fn (OrderItem $item): array => [
                'id' => $item->id, 'product_id' => $item->product_id,
                'product_name' => $item->product_name, 'sku' => $item->sku,
                'unit_price' => $item->unit_price, 'quantity' => $item->quantity, 'line_total' => $item->line_total,
            ])->all(),
        ]);
    }

    private function ensureEditable(Order $order, string $field, string $error): void
    {
        if (! in_array($order->status, [OrderStatus::Pending, OrderStatus::Confirmed, OrderStatus::Assigned], true)) {
            throw ValidationException::withMessages([$field => __('orders.errors.'.$error)]);
        }
    }

    private function ensureAssignedDriver(OrderStatus $status, ?int $driverId): void
    {
        if (in_array($status, [OrderStatus::Assigned, OrderStatus::OutForDelivery], true) && $driverId === null) {
            throw ValidationException::withMessages(['driver_id' => __('orders.errors.driver_required')]);
        }
    }

    private function validateDriver(?int $driverId): void
    {
        if ($driverId !== null && $this->drivers->find($driverId)->type !== 'driver') {
            throw ValidationException::withMessages(['driver_id' => __('orders.errors.invalid_driver')]);
        }
    }

    private function prepareItems(array $items): array
    {
        return array_map(function (array $item): array {
            $product = $this->products->find((int) $item['product_id']);
            $unitPrice = $this->cents($item['unit_price']);
            $quantity = (int) $item['quantity'];

            return [
                'product_id' => $product->id,
                'product_name' => $product->getTranslation('name', 'en'),
                'sku' => $product->sku,
                'unit_price' => $unitPrice / 100,
                'quantity' => $quantity,
                'line_total' => ($unitPrice * $quantity) / 100,
            ];
        }, $items);
    }

    private function orderData(array $data, array $items): array
    {
        $customerId = (int) $data['customer_id'];
        if ($this->customers->find($customerId)->type !== 'customer') {
            throw ValidationException::withMessages(['customer_id' => __('orders.errors.invalid_customer')]);
        }
        $driverId = isset($data['driver_id']) ? (int) $data['driver_id'] : null;
        $this->validateDriver($driverId);
        $subtotal = array_sum(array_map(fn (array $item): int => $this->cents($item['line_total']), $items));
        $fee = $this->cents($data['delivery_fee'] ?? 0);
        $discount = $this->cents($data['discount_total'] ?? 0);
        $total = $subtotal + $fee - $discount;
        if ($total < 0) {
            throw ValidationException::withMessages(['discount_total' => __('orders.errors.negative_total')]);
        }

        return [
            'customer_id' => $customerId,
            'driver_id' => $driverId,
            'payment_status' => $data['payment_status'],
            'subtotal' => $subtotal / 100,
            'delivery_fee' => $fee / 100,
            'discount_total' => $discount / 100,
            'total' => $total / 100,
            'notes' => $data['notes'] ?? null,
        ];
    }

    private function cents(int|float|string $amount): int
    {
        return (int) round((float) $amount * 100);
    }
}
