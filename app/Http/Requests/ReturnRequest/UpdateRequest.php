<?php

namespace App\Http\Requests\ReturnRequest;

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
            'order_id' => 'sometimes|numeric|exists:orders,id',
            'reason' => 'sometimes|string|max:1000',
            'status' => 'sometimes|in:pending,approved,rejected,completed',
        ];
    }
}
