<?php

namespace App\Http\Requests\Timeslot;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class UpdateRequest extends FormRequest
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
        return [
            'timeslot_id' => 'present|array',
            'timeslot_id.*' => 'numeric|exists:timeslots,id',
            'start_time' => 'present|array',
            'start_time.*' => 'date_format:H:i',
            'end_time' => 'present|array',
            'end_time.*' => 'date_format:H:i',
            'total_order' => 'present|array',
            'total_order.*' => 'integer|min:1',
            'display_order' => 'present|array',
            'display_order.*' => 'integer|min:1',
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator) {
            if ($validator->errors()->isNotEmpty()) {
                return;
            }

            $fields = ['timeslot_id', 'start_time', 'end_time', 'total_order', 'display_order'];
            foreach ($fields as $field) {
                if (count($this->start_time) !== count($this->input($field))
                    || array_diff_key($this->start_time, $this->input($field)) !== []) {
                    $validator->errors()->add('timeslot_id', 'Some Thing Error');

                    return;
                }
            }
        });
    }
}
