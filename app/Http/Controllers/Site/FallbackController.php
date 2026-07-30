<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Support\Locales;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Inertia\Inertia;

/**
 * Renders the 404 page for a URL that matched no route.
 *
 * This exists as a route rather than being left to the exception handler for
 * one reason: an unmatched URL never enters the `web` middleware group, so
 * HandleInertiaRequests never runs and the page would render with no shared
 * props at all — no settings for the header, no locale for the translations.
 * The React app would fail on the first `useTranslation()` call.
 *
 * A fallback route *is* in the group, so the error page gets the same header,
 * footer and language toggle as every other page.
 *
 * Errors raised from inside a matched route — abort(404) on an unpublished
 * project, a rate limit, an expired token — are handled in bootstrap/app.php,
 * where the shared props are already in place.
 */
class FallbackController extends Controller
{
    public function __invoke(Request $request): Response
    {
        // No route matched, so there is no route name to read the locale from.
        // /fr/quelque-chose is still a French page and deserves a French 404.
        app()->setLocale(Locales::fromPath($request->path()));

        return Inertia::render('Error', ['status' => 404])
            ->toResponse($request)
            ->setStatusCode(404);
    }
}
