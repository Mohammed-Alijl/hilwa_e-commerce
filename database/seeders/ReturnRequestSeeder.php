<?php

namespace Database\Seeders;

use App\Models\Order;
use App\Models\ReturnRequest;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ReturnRequestSeeder extends Seeder
{
    public function run(): void
    {
        if (app()->environment('production')) {
            return;
        }

        $reasons = ['Wrong item delivered', 'Damaged on arrival', 'Customer changed their mind'];

        DB::transaction(function () use ($reasons): void {
            foreach (['ORD-30003', 'ORD-30010', 'ORD-30020'] as $index => $number) {
                $order = Order::where('order_number', $number)->firstOrFail();
                ReturnRequest::updateOrCreate(['order_id' => $order->id], [
                    'reason' => $reasons[$index],
                    'status' => 'pending',
                    'requested_at' => now()->subDays(2 - $index),
                    'resolved_at' => null,
                ]);
            }
        });
    }
}
