<?php

use App\Support\Locales;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [
            \App\Http\Middleware\HandleInertiaRequests::class,
            \Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets::class,
        ]);

        // Applied per route group in routes/web.php as `locale:en`, `locale:fr`.
        $middleware->alias([
            'locale' => \App\Http\Middleware\SetLocale::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*'),
        );

        /*
         * Errors are rendered as a normal page of the site — same header,
         * footer, language toggle and typography. A visitor who mistypes a URL
         * should land somewhere that still looks like the studio, with a way
         * back, rather than on a framework default.
         *
         * The locale comes from the URL rather than from the route, because at
         * this point no route matched: /fr/quelque-chose has no route name but
         * is unmistakably a French page, and deserves a French 404.
         */
        $exceptions->respond(function (Response $response, Throwable $e, Request $request) {
            $status = $response->getStatusCode();

            if ($request->expectsJson() || ! in_array($status, [403, 404, 419, 429, 500, 503], true)) {
                return $response;
            }

            // Locally, the 500 page is the stack trace — that is the whole
            // point of it. Everything else still renders in the site's chrome.
            if (in_array($status, [500, 503], true) && app()->hasDebugModeEnabled()) {
                return $response;
            }

            app()->setLocale(Locales::fromPath($request->path()));

            return Inertia::render('Error', ['status' => $status])
                ->toResponse($request)
                ->setStatusCode($status);
        });
    })->create();
