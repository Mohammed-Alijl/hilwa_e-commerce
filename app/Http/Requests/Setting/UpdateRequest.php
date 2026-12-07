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
            'display_name' => 'required|string|max:255',
            'namespace' => 'required|string|max:255',
            'key' => 'required|string|max:255|unique:settings,key,'.$this->route('setting'),
            'type' => 'required|in:string,integer,float,boolean,color',
            'value' => 'nullable|string',
            'boolean_value' => 'nullable|boolean',
        ];
    }
}
