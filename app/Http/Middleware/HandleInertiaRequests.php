<?php

namespace App\Http\Middleware;

use App\Models\SiteSetting;
use App\Support\Locales;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),

            'auth' => [
                'user' => $request->user(),
            ],

            // Which language this response is in, and where its siblings live.
            // The client reads the locale from here rather than parsing the URL,
            // so the two can never disagree.
            //
            // Must be a closure. This middleware belongs to the `web` group, so
            // share() runs *before* the route's own `locale:xx` middleware has
            // set the locale — reading it eagerly here reports the default for
            // every language. A closure defers it to render time.
            'i18n' => fn () => [
                'locale' => Locales::current(),
                'default' => Locales::default(),
                'locales' => Locales::forClient(),
                'alternates' => Locales::alternates(),
            ],

            // The studio's contact details and social links appear in the
            // header and footer of every page, so they are shared globally and
            // cached — settings change rarely. Keyed per locale, because the
            // tagline and opening hours are translated.
            'settings' => fn () => Cache::remember(
                'site.settings.'.Locales::current(),
                now()->addHour(),
                function () {
                    $settings = SiteSetting::current();

                    return [
                        // Language-neutral: the studio's name, address and
                        // contact details read the same either way.
                        'studio_name' => $settings->studio_name,
                        'email' => $settings->email,
                        'phone' => $settings->phone,
                        'phone_secondary' => $settings->phone_secondary,
                        'address' => $settings->address,
                        'city' => $settings->city,
                        'country' => $settings->country,
                        'founded_year' => $settings->founded_year,
                        'registration_number' => $settings->registration_number,
                        'tax_number' => $settings->tax_number,

                        'tagline' => $settings->tr('tagline'),
                        'opening_hours' => $settings->tr('opening_hours'),

                        'socials' => array_filter([
                            'Facebook' => $settings->facebook_url,
                            'Instagram' => $settings->instagram_url,
                            'LinkedIn' => $settings->linkedin_url,
                            'Pinterest' => $settings->pinterest_url,
                            'Behance' => $settings->behance_url,
                        ]),
                    ];
                },
            ),

            'flash' => [
                'success' => fn () => $request->session()->get('success'),
            ],
        ];
    }
}
