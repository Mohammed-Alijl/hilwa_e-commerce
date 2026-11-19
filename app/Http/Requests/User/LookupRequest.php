<?php

namespace App\Http\Requests\User;

use Illuminate\Foundation\Http\FormRequest;

class LookupRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return ['email' => 'nullable|string', 'mobile_number' => 'nullable|string', 'code' => 'nullable|string'];
    }
}
