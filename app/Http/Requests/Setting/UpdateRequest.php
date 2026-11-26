<?php

namespace App\Http\Requests\Setting;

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
            'display_name' => 'sometimes|string|max:255',
            'namespace' => 'sometimes|string|max:255',
            'key' => 'sometimes|string|max:255|unique:settings,key,'.$this->route('setting'),
            'type' => 'sometimes|in:string,integer,float,boolean,color',
            'value' => 'nullable|string',
            'boolean_value' => 'nullable|boolean',
        ];
    }
}
