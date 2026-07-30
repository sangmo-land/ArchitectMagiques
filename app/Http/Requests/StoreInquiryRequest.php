<?php

namespace App\Http\Requests;

use App\Models\Inquiry;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreInquiryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email:rfc', 'max:180'],
            'phone' => ['nullable', 'string', 'max:40'],
            'company' => ['nullable', 'string', 'max:120'],
            'location' => ['nullable', 'string', 'max:120'],
            // The submitted value is a language-neutral key, so one rule covers
            // every locale. Both lists come from the model, which is the only
            // place they are declared.
            'project_type' => ['nullable', 'string', Rule::in(Inquiry::PROJECT_TYPES)],
            'budget_range' => ['nullable', 'string', Rule::in(Inquiry::BUDGET_RANGES)],
            'message' => ['required', 'string', 'min:20', 'max:4000'],

            // Honeypot: a real person never fills a hidden field.
            'website' => ['prohibited'],
        ];
    }

    /**
     * Messages come from lang/{locale}/validation.php so they arrive in the
     * language the form was submitted in.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'message.min' => __('validation.custom.message.min', ['min' => 20]),
            'website.prohibited' => __('validation.custom.website.prohibited'),
        ];
    }
}
