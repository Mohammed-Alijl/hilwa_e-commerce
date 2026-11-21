<?php

namespace App\Repositories;

use App\Interfaces\OrderItemRepositoryInterface;
use App\Models\OrderItem;

class OrderItemRepository implements OrderItemRepositoryInterface
{
    public function replaceForOrder(int $orderId, array $items): void
    {
        OrderItem::where('order_id', $orderId)->delete();

        foreach ($items as $item) {
            OrderItem::create(array_merge($item, ['order_id' => $orderId]));
        }
    }
}
