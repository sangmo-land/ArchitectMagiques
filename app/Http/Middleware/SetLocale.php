<?php

namespace App\Http\Middleware;

use App\Support\Locales;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Symfony\Component\HttpFoundation\Response;

/**
 * Applies the locale a route group was registered for.
 *
 * The locale comes from the route definition rather than a session or a header,
 * so a URL always renders in one language — which is what lets a French page be
 * linked, shared, cached and indexed independently of the English one.
 */
class SetLocale
{
    public function handle(Request $request, Closure $next, ?string $locale = null): Response
    {
        $locale ??= Locales::default();

        abort_unless(Locales::isSupported($locale), 404);

        app()->setLocale($locale);

        // Carbon powers any date formatted server-side (the sitemap, mail).
        Carbon::setLocale($locale);

        return $next($request);
    }
}
