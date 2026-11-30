<?php

namespace App\Http\Requests\Customer;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class StoreRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'first_name' => 'required|string|max:30',
            'last_name' => 'required|string|max:30',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|same:confirm-password',
            'pic' => 'nullable|file|mimes:jpeg,jpg,png,svg|max:5000',
            'mobile_number' => 'required|size:8|unique:users,mobile_number',
            'latitude' => 'array|required',
            'latitude.*' => 'required|numeric',
            'longitude' => 'array|required',
            'longitude.*' => 'required|numeric',
            'isDefault' => 'array|required',
            'isDefault.*' => 'required|boolean',
            'address_type' => 'required|array',
            'address_type.*' => 'required|exists:address_types,id',
            'use_for' => 'required|array',
            'use_for.*' => ['required', Rule::in(['delivery', 'billing'])],
            'status' => 'required|array',
            'status.*' => 'required|boolean',
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator) {
            if ($validator->errors()->isNotEmpty()) {
                return;
            }

            $fields = ['latitude', 'longitude', 'isDefault', 'address_type', 'use_for', 'status'];
            $count = count($this->input('latitude', []));
            foreach ($fields as $field) {
                if (count($this->input($field, [])) !== $count) {
                    $validator->errors()->add('latitude', __('failed_messages.customer.address.mismatch'));

                    return;
                }
            }
        });
    }

    public function attributes(): array
    {
        $ar = app()->getLocale() === 'ar';

        return [
            'first_name' => $ar ? 'الاسم الأول' : 'First Name',
            'last_name' => $ar ? 'الاسم الأخير' : 'Last Name',
            'email' => $ar ? 'البريد الإلكتروني' : 'Email',
            'password' => $ar ? 'كلمة المرور' : 'Password',
            'confirm-password' => $ar ? 'تأكيد كلمة المرور' : 'Confirm Password',
            'mobile_number' => $ar ? 'رقم الجوال' : 'Mobile Number',
            'pic' => $ar ? 'الصورة' : 'Picture',
            'latitude' => $ar ? 'خط العرض' : 'Latitude',
            'longitude' => $ar ? 'خط الطول' : 'Longitude',
        ];
    }
}
