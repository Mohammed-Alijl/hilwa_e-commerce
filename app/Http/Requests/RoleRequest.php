<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class RoleRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array|string>
     */
    public function rules(): array
    {
        if ($this->isMethod('delete')) {
            return ['id' => 'required|integer|exists:roles,id'];
        }

        return [
            'name' => 'required|string|max:255|unique:roles,name,'.$this->route('role'),
            'permission' => 'required|array',
            'permission.*' => 'string',
        ];
    }
}
