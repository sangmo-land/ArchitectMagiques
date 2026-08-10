<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreInquiryRequest;
use App\Models\Inquiry;
use App\Models\SiteSetting;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ContactController extends Controller
{
    public function create(): Response
    {
        $settings = SiteSetting::current();

        return Inertia::render('Contact', [
            // Stable keys with locale-specific labels: the visitor picks in
            // their own language, the studio stores one canonical value.
            // Inquiry is the single source for both lists.
            'projectTypes' => self::options(Inquiry::projectTypeOptions()),
            'budgetRanges' => self::options(Inquiry::budgetRangeOptions()),
            'studio' => [
                'email' => $settings->email,
                'phone' => $settings->phone,
                'phone_secondary' => $settings->phone_secondary,
                'address' => $settings->address,
                'city' => $settings->city,
                'country' => $settings->country,
                // Translated, unlike everything above it: the address and the
                // phone read the same in both languages, "Monday–Friday" does
                // not. Reading the column directly served the English hours on
                // /fr/contact.
                'opening_hours' => $settings->tr('opening_hours'),
            ],
            'seo' => [
                'title' => __('site.seo.contact.title'),
                'description' => __('site.seo.contact.description', [
                    'studio' => $settings->studio_name,
                ]),
            ],
        ]);
    }

    /**
     * Reshapes a key => label map into the {value, label} pairs the form's
     * select fields expect.
     *
     * @param  array<string, string>  $options
     * @return array<int, array{value: string, label: string}>
     */
    private static function options(array $options): array
    {
        return array_map(
            fn (string $key, string $label) => ['value' => $key, 'label' => $label],
            array_keys($options),
            $options,
        );
    }

    public function store(StoreInquiryRequest $request): RedirectResponse
    {
        Inquiry::create([
            ...$request->safe()->except('website'),
            'status' => 'new',
            'ip_address' => $request->ip(),
            'referrer' => $request->headers->get('referer'),
        ]);

        return back()->with('success', __('site.contact.success'));
    }
}
