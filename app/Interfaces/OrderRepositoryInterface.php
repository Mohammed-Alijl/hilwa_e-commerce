<?php

namespace App\Interfaces;

use App\Models\Order;
use Carbon\CarbonImmutable;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

interface OrderRepositoryInterface
{
    /**
     * Paginate orders filtered by status, payment, driver, placed date and free-text search.
     * `from` / `to` are dates; the whole day is included.
     *
     * @param  array{status?: string, payment_status?: string, driver_id?: int, from?: string, to?: string, search?: string, per_page?: int}  $filters
     */
    public function paginate(array $filters): LengthAwarePaginator;

    /** Find an order with its customer, driver and items, or fail. */
    public function find(int $id): Order;

    /** Lock an order for a write inside a caller-owned transaction, or fail. */
    public function findForUpdate(int $id): Order;

    /** Uncollected cash-on-delivery revenue for delivered orders, as a decimal string. */
    public function cashOnHand(): string;

    /** Persist a prepared order. */
    public function create(array $data): Order;

    /** Update an order or fail. */
    public function update(int $id, array $data): Order;

    /**
     * Aggregate order counts and revenue for the inclusive range.
     *
     * @return array{orders: int, revenue: float, average_order_value: float, status_counts: array<string, int>}
     */
    public function dashboardSummary(CarbonImmutable $from, CarbonImmutable $to): array;
}
