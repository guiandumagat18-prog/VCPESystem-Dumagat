<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreMedicalVisitRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'pet_id' => ['required', 'exists:pets,id'],
            'veterinarian_id' => ['required', 'exists:veterinarians,id'],
            'examination_date' => ['required', 'date', 'date_format:Y-m-d', 'before_or_equal:today'],
            'diagnosis' => ['required', 'string', 'min:5'],
            'procedure_cost' => ['required', 'numeric', 'min:0', 'max:99999999.99', 'decimal:0,2'],
            'treatments' => ['sometimes', 'array'],
            'treatments.*.treatment_given' => ['required_with:treatments', 'string', 'max:255'],
            'treatments.*.description' => ['nullable', 'string', 'max:1000'],
            'treatments.*.cost' => ['nullable', 'numeric', 'min:0', 'max:99999999.99', 'decimal:0,2'],
        ];
    }

    public function messages(): array
    {
        return [
            'examination_date.date_format' => 'The examination date must use a valid date format.',
            'examination_date.before_or_equal' => 'The examination date cannot be in the future.',
            'diagnosis.required' => 'A visit cannot be saved without diagnosis notes.',
            'diagnosis.min' => 'Diagnosis notes must be at least 5 characters.',
            'pet_id.exists' => 'The selected pet does not exist.',
        ];
    }
}
