<?php

namespace App\Models;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    use HasFactory;

    protected $fillable = [
        'order_number',
        'customer_id',
        'driver_id',
        'status',
        'payment_status',
        'subtotal',
        'delivery_fee',
        'discount_total',
        'total',
        'placed_at',
        'delivered_at',
        'cash_collected_at',
        'notes',
    ];

    protected $casts = [
        'status' => OrderStatus::class,
        'payment_status' => PaymentStatus::class,
        'subtotal' => 'decimal:2',
        'delivery_fee' => 'decimal:2',
        'discount_total' => 'decimal:2',
        'total' => 'decimal:2',
        'placed_at' => 'immutable_datetime',
        'delivered_at' => 'immutable_datetime',
        'cash_collected_at' => 'immutable_datetime',
    ];

    //=======================================================
    //==================RELATIONSHIPS========================
    //=======================================================
    public function customer()
    {
        return $this->belongsTo(User::class, 'customer_id');
    }

    public function driver()
    {
        return $this->belongsTo(User::class, 'driver_id');
    }

    public function items()
    {
        return $this->hasMany(OrderItem::class);
    }

    public function returns()
    {
        return $this->hasMany(ReturnRequest::class);
    }

    /** Sum of the stored line totals; never recomputed from live product prices. */
    protected function itemsTotal(): Attribute
    {
        return Attribute::get(
            fn (): float => (float) $this->items->sum(fn (OrderItem $item) => (float) $item->line_total)
        );
    }
}
