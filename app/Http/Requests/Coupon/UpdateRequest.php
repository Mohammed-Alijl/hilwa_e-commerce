<?php

namespace App\Http\Requests\Coupon;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'code' => [
                'sometimes',
                'string',
                'max:50',
                Rule::unique('coupons', 'code')->ignore($this->route('coupon')),
            ],
            'product_id' => 'sometimes|numeric|exists:products,id',
            'start_date' => 'sometimes|date',
            'end_date' => 'sometimes|date|after_or_equal:start_date',
            'discount_type' => 'sometimes|in:fixed,percent',
            'discount_value' => [
                'sometimes',
                'numeric',
                'gt:0',
                Rule::when($this->input('discount_type') === 'percent', ['max:100']),
            ],
        ];
    }
}
