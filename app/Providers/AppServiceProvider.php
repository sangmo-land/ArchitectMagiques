<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Vite::prefetch(concurrency: 3);

        // The contact form exists once per locale, so the default `throttle:6,1`
        // would give each language its own bucket and let a sender alternate
        // between /contact and /fr/contact for double the allowance. Keying on
        // the IP alone keeps one limit across every locale.
        RateLimiter::for('contact', fn (Request $request) => Limit::perMinute(6)->by($request->ip()));
    }
}
