<?php

namespace App\Support;

use Illuminate\Support\Facades\Route;

/**
 * The one place that knows how locales map onto URLs and route names.
 *
 * Every public route is registered once per locale under a locale-prefixed
 * name — `en.projects.index`, `fr.projects.index` — so a route can always be
 * resolved in a specific language rather than only the current one. That is
 * what makes hreflang alternates and the language switcher possible: both need
 * the URL for *this* page in the *other* language.
 *
 * The default locale is served without a path prefix so the site's existing
 * URLs keep working.
 */
class Locales
{
    /**
     * All supported locale codes, default first.
     *
     * @return array<int, string>
     */
    public static function all(): array
    {
        $codes = array_keys(config('locales.supported', []));
        $default = static::default();

        usort($codes, fn (string $a, string $b) => match (true) {
            $a === $default => -1,
            $b === $default => 1,
            default => 0,
        });

        return $codes;
    }

    public static function default(): string
    {
        return config('locales.default', 'en');
    }

    public static function current(): string
    {
        $locale = app()->getLocale();

        return static::isSupported($locale) ? $locale : static::default();
    }

    public static function isSupported(?string $locale): bool
    {
        return $locale !== null && array_key_exists($locale, config('locales.supported', []));
    }

    /**
     * Metadata for one locale, as declared in config/locales.php.
     *
     * @return array<string, string>
     */
    public static function meta(?string $locale = null): array
    {
        $locale ??= static::current();

        return config("locales.supported.{$locale}", []);
    }

    /**
     * The URL path prefix for a locale — empty for the default locale.
     */
    public static function prefix(?string $locale = null): string
    {
        $locale ??= static::current();

        return $locale === static::default() ? '' : $locale;
    }

    /**
     * Turns a bare route name into its locale-qualified form.
     */
    public static function routeName(string $name, ?string $locale = null): string
    {
        $locale ??= static::current();

        return "{$locale}.{$name}";
    }

    /**
     * Resolves a public route in a given locale, falling back to the current one.
     *
     * @param  array<string, mixed>|string  $parameters
     */
    public static function route(string $name, array|string $parameters = [], ?string $locale = null): string
    {
        return route(static::routeName($name, $locale), $parameters);
    }

    /**
     * The locale a raw URL path belongs to, from its first segment.
     *
     * Needed where no route matched — an error page has no route name to read
     * the locale from, but /fr/quelque-chose is still a French page and its
     * 404 should be in French.
     */
    public static function fromPath(string $path): string
    {
        $first = explode('/', trim($path, '/'))[0] ?? '';

        return static::isSupported($first) ? $first : static::default();
    }

    /**
     * Every locale's URL for the route currently being handled, keyed by locale.
     *
     * @return array<string, string>
     */
    public static function alternates(): array
    {
        $route = Route::current();

        if ($route === null || $route->getName() === null) {
            return static::pathAlternates();
        }

        // `fr.projects.show` → `projects.show`. Anything not registered under a
        // locale (auth, sitemap) has no alternates.
        $name = $route->getName();
        $locales = static::all();
        $bare = null;

        foreach ($locales as $locale) {
            if (str_starts_with($name, "{$locale}.")) {
                $bare = substr($name, strlen($locale) + 1);
                break;
            }
        }

        if ($bare === null) {
            return static::pathAlternates();
        }

        // Route parameters are bound models by this point; the original values
        // keep slugs as slugs.
        $parameters = $route->originalParameters();

        // The query string is part of what the visitor is looking at — the
        // portfolio's ?category= filter, most of all. Switching language on a
        // filtered list should keep the filter, not dump them back on the
        // unfiltered index.
        $query = request()->query();

        $alternates = [];

        foreach ($locales as $locale) {
            $alternates[$locale] = static::route($bare, [...$parameters, ...$query], $locale);
        }

        return $alternates;
    }

    /**
     * Alternates worked out from the URL alone, for requests that never matched
     * a route.
     *
     * Without this the language toggle vanishes on the 404 page — precisely
     * where someone who mistyped a URL is most likely to want it. The swap is
     * purely textual: strip a locale prefix if there is one, re-prefix for each
     * locale. The target need not exist; a 404 in the other language is still
     * the honest answer, and it is a page with the switcher on it.
     *
     * @return array<string, string>
     */
    private static function pathAlternates(): array
    {
        $request = request();

        if ($request === null) {
            return [];
        }

        $path = trim($request->path(), '/');

        // '/' reports its path as '-' in Laravel; normalise to empty.
        if ($path === '/' || $path === '-') {
            $path = '';
        }

        $segments = $path === '' ? [] : explode('/', $path);

        if ($segments !== [] && static::isSupported($segments[0])) {
            array_shift($segments);
        }

        $bare = implode('/', $segments);
        $query = $request->getQueryString();
        $suffix = $query ? "?{$query}" : '';

        $alternates = [];

        foreach (static::all() as $locale) {
            $prefix = static::prefix($locale);
            $full = trim($prefix.'/'.$bare, '/');

            $alternates[$locale] = url($full === '' ? '/' : $full).$suffix;
        }

        return $alternates;
    }

    /**
     * The locale list handed to the client for the language switcher.
     *
     * @return array<int, array<string, string>>
     */
    public static function forClient(): array
    {
        return array_map(fn (string $locale) => [
            'code' => $locale,
            'name' => static::meta($locale)['name'] ?? $locale,
            'native' => static::meta($locale)['native'] ?? $locale,
            'short' => static::meta($locale)['short'] ?? strtoupper($locale),
            'intl' => static::meta($locale)['intl'] ?? $locale,
        ], static::all());
    }
}
