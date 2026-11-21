<?php

namespace Database\Factories;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Models\Order;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Order>
 */
class OrderFactory extends Factory
{
    protected $model = Order::class;

    public function definition(): array
    {
        return [
            'order_number' => 'ORD-'.fake()->unique()->numerify('#####'),
            'customer_id' => User::factory()->customer(),
            'driver_id' => User::factory()->driver(),
            'status' => OrderStatus::Pending->value,
            'payment_status' => PaymentStatus::Unpaid->value,
            'subtotal' => '100.00',
            'delivery_fee' => '10.00',
            'discount_total' => '0.00',
            'total' => '110.00',
            'placed_at' => now(),
            'delivered_at' => null,
            'cash_collected_at' => null,
            'notes' => null,
        ];
    }

    public function pending(): static
    {
        return $this->state(['status' => OrderStatus::Pending->value]);
    }

    public function confirmed(): static
    {
        return $this->state(['status' => OrderStatus::Confirmed->value]);
    }

    public function assigned(): static
    {
        return $this->state(['status' => OrderStatus::Assigned->value]);
    }

    public function outForDelivery(): static
    {
        return $this->state(['status' => OrderStatus::OutForDelivery->value]);
    }

    public function delivered(): static
    {
        return $this->state(['status' => OrderStatus::Delivered->value, 'delivered_at' => now()]);
    }

    public function cancelled(): static
    {
        return $this->state(['status' => OrderStatus::Cancelled->value]);
    }

    public function returned(): static
    {
        return $this->state(['status' => OrderStatus::Returned->value]);
    }

    public function unpaid(): static
    {
        return $this->state(['payment_status' => PaymentStatus::Unpaid->value]);
    }

    public function cashOnDelivery(): static
    {
        return $this->state(['payment_status' => PaymentStatus::CashOnDelivery->value]);
    }

    public function onlinePaid(): static
    {
        return $this->state(['payment_status' => PaymentStatus::OnlinePaid->value]);
    }

    public function refunded(): static
    {
        return $this->state(['payment_status' => PaymentStatus::Refunded->value]);
    }
}
