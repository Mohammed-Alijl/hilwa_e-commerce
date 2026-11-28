<?php

namespace App\Interfaces;

interface OrderItemRepositoryInterface
{
    /** Replace an order's snapshotted items inside a caller-owned transaction. */
    public function replaceForOrder(int $orderId, array $items): void;
}
