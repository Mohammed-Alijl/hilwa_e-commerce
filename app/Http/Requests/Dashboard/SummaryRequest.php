<?php

namespace App\Http\Requests\Dashboard;

use Carbon\CarbonImmutable;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SummaryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $riyadhToday = CarbonImmutable::today('Asia/Riyadh')->toDateString();

        return [
            'range' => ['nullable', Rule::in(['today', '7d', '30d', 'custom'])],
            'from' => [
                'required_if:range,custom', 'nullable', 'date_format:Y-m-d',
                'before_or_equal:'.$riyadhToday,
            ],
            'to' => [
                'required_if:range,custom', 'nullable', 'date_format:Y-m-d',
                'before_or_equal:'.$riyadhToday,
                Rule::when($this->input('range') === 'custom', ['after_or_equal:from']),
            ],
        ];
    }
}
