<?php

namespace App\Http\Requests\FeaturedProduct;

use Illuminate\Foundation\Http\FormRequest;

class UpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'product_id' => 'sometimes|numeric|exists:products,id',
            'start_at' => 'sometimes|date',
            'end_at' => 'sometimes|date|after_or_equal:start_at',
            'display_order' => 'sometimes|numeric|min:0',
            'status' => 'sometimes|boolean',
        ];
    }
}
