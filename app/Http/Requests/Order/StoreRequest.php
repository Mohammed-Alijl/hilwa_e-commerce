<?php

namespace App\Http\Requests\Order;

use App\Enums\PaymentStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class StoreRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'customer_id' => ['required', 'integer', Rule::exists('users', 'id')->where('type', 'customer')],
            'driver_id' => ['nullable', 'integer', Rule::exists('users', 'id')->where('type', 'driver')],
            'payment_status' => ['required', Rule::enum(PaymentStatus::class)],
            'delivery_fee' => ['required', 'numeric', 'decimal:0,2', 'between:0,9999999999.99'],
            'discount_total' => ['required', 'numeric', 'decimal:0,2', 'between:0,9999999999.99'],
            'notes' => ['nullable', 'string', 'max:5000'],
            'items' => ['required', 'array', 'min:1', 'max:100'],
            'items.*' => ['required', 'array:product_id,quantity,unit_price'],
            'items.*.product_id' => ['required', 'integer', 'exists:products,id'],
            'items.*.quantity' => ['required', 'integer', 'between:1,4294967295'],
            'items.*.unit_price' => ['required', 'numeric', 'decimal:0,2', 'between:0,9999999999.99'],
            'subtotal' => ['prohibited'],
            'total' => ['prohibited'],
            'status' => ['prohibited'],
            'order_number' => ['prohibited'],
            'placed_at' => ['prohibited'],
            'delivered_at' => ['prohibited'],
            'cash_collected_at' => ['prohibited'],
        ];
    }

    public function messages(): array
    {
        return [
            'delivery_fee.decimal' => __('orders.errors.money_precision'),
            'discount_total.decimal' => __('orders.errors.money_precision'),
            'items.*.unit_price.decimal' => __('orders.errors.money_precision'),
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator) {
            if ($validator->errors()->isNotEmpty()) {
                return;
            }

            $subtotal = 0;
            foreach ($this->input('items', []) as $index => $item) {
                $lineTotal = round((float) $item['unit_price'] * 100) * (int) $item['quantity'];
                if ($lineTotal > 999999999999) {
                    $validator->errors()->add('items.'.$index.'.quantity', __('orders.errors.money_overflow'));

                    return;
                }
                $subtotal += (int) $lineTotal;
            }
            $fee = (int) round((float) $this->input('delivery_fee') * 100);
            $discount = (int) round((float) $this->input('discount_total') * 100);
            if ($discount > $subtotal + $fee) {
                $validator->errors()->add('discount_total', __('orders.errors.negative_total'));
            }
            if ($subtotal > 999999999999 || $subtotal + $fee - $discount > 999999999999) {
                $validator->errors()->add('items', __('orders.errors.money_overflow'));
            }
        });
    }
}
