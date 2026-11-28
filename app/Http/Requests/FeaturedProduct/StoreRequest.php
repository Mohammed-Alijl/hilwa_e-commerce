<?php

namespace App\Http\Requests\FeaturedProduct;

use Illuminate\Foundation\Http\FormRequest;

class StoreRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'product_id' => 'required|numeric|exists:products,id',
            'start_at' => 'required|date',
            'end_at' => 'required|date|after_or_equal:start_at',
            'display_order' => 'required|numeric|min:0',
            'status' => 'required|boolean',
        ];
    }
}
