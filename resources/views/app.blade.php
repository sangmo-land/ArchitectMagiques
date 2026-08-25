@php
    use App\Support\Icons;
    use App\Support\Locales;
    use App\Support\Schema;

    // SEO is rendered server-side from Inertia props so crawlers and link
    // unfurlers see real metadata without needing an SSR node process.
    $seo = $page['props']['seo'] ?? [];
    $seoTitle = $seo['title'] ?? config('app.name');
    $seoDescription = $seo['description'] ?? config('app.description', '');
    $seoImage = $seo['image'] ?? asset('images/og-default.jpg');
    $seoType = $seo['type'] ?? 'website';

    // The tab leads with the studio and follows with the page — every seo.title
    // but the home page's is a bare page name ("Projects"). app.tsx prefixes the
    // same way client-side, so this has to match or the title reorders itself on
    // hydration. Home's title already opens with the name, hence the guard
    // rather than an unconditional prefix.
    $studioName = $page['props']['settings']['studio_name'] ?? config('app.name');
    $documentTitle = str_starts_with($seoTitle, $studioName)
        ? $seoTitle
        : $studioName.' — '.$seoTitle;

    // Each locale's URL for this same page. Empty off the localised routes.
    $alternates = $page['props']['i18n']['alternates'] ?? [];
    $htmlLang = Locales::meta()['html'] ?? app()->getLocale();

    // Assembled from the props already on the page rather than passed as a new
    // one, so the graph is not also shipped to the browser inside data-page.
    $schema = Schema::forPage($page);
@endphp
<!DOCTYPE html>
<html lang="{{ $htmlLang }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="theme-color" content="#0a0e17">

        {{-- og:title and twitter:title deliberately stay the bare page title:
             og:site_name already carries the studio, and unfurlers show both. --}}
        <title inertia>{{ $documentTitle }}</title>
        <meta name="description" content="{{ $seoDescription }}">
        <link rel="canonical" href="{{ url()->current() }}">

        {{-- Each language is its own indexable URL, so every locale declares
             the whole set. Without these two pages of near-identical layout in
             different languages compete instead of clustering. x-default points
             at the unprefixed locale. --}}
        @foreach ($alternates as $locale => $url)
            <link
                rel="alternate"
                hreflang="{{ config("locales.supported.{$locale}.html", $locale) }}"
                href="{{ $url }}">
        @endforeach
        @if (isset($alternates[Locales::default()]))
            <link rel="alternate" hreflang="x-default" href="{{ $alternates[Locales::default()] }}">
        @endif

        <meta property="og:site_name" content="{{ config('app.name') }}">
        <meta property="og:type" content="{{ $seoType }}">
        <meta property="og:title" content="{{ $seoTitle }}">
        <meta property="og:description" content="{{ $seoDescription }}">
        <meta property="og:url" content="{{ url()->current() }}">
        <meta property="og:image" content="{{ $seoImage }}">
        <meta property="og:locale" content="{{ str_replace('-', '_', Locales::meta()['intl'] ?? 'en_GB') }}">
        @foreach ($alternates as $locale => $url)
            @if ($locale !== Locales::current())
                <meta
                    property="og:locale:alternate"
                    content="{{ str_replace('-', '_', config("locales.supported.{$locale}.intl", $locale)) }}">
            @endif
        @endforeach
        <meta name="twitter:card" content="summary_large_image">
        <meta name="twitter:title" content="{{ $seoTitle }}">
        <meta name="twitter:description" content="{{ $seoDescription }}">
        <meta name="twitter:image" content="{{ $seoImage }}">

        {{-- The mark, for the tab. SVG first for anything that takes one; the
             .ico is not decoration — browsers probe /favicon.ico directly and
             Laravel ships a 0-byte placeholder there, which is what an empty
             tab icon looks like. All three are generated from the same
             favicon.svg, so regenerate all three together.

             The ?v= stamp is not optional: tab icons live in a cache of their
             own that survives a hard refresh, so without it a redrawn mark
             never reaches anyone who has already visited. See App\Support\Icons. --}}
        <link rel="icon" href="{{ Icons::url('/favicon.svg') }}" type="image/svg+xml">
        <link rel="icon" href="{{ Icons::url('/favicon.ico') }}" sizes="32x32">
        <link rel="apple-touch-icon" href="{{ Icons::url('/apple-touch-icon.png') }}">

        {{-- One journal feed per language, each announced under its own title
             so a reader subscribing from the French site gets French posts. --}}
        @foreach (Locales::all() as $locale)
            <link
                rel="alternate"
                type="application/rss+xml"
                hreflang="{{ config("locales.supported.{$locale}.html", $locale) }}"
                title="{{ config('app.name') }} — {{ __('site.seo.journal.title', [], $locale) }} ({{ config("locales.supported.{$locale}.native", $locale) }})"
                href="{{ Locales::route('journal.feed', [], $locale) }}">
        @endforeach

        @if ($schema)
            {{-- JSON-LD: what the studio is, what this page is, and how the two
                 relate. Rendered server-side for the same reason the meta tags
                 are — a crawler that does not run JS still has to see it. --}}
            <script type="application/ld+json">{!! json_encode($schema, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) !!}</script>
        @endif

        {{-- Newsreader carries an optical-size axis like a Didone but is drawn
             for screen legibility, so headings hold up at reading distance. --}}
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link
            href="https://fonts.googleapis.com/css2?family=Archivo:ital,wght@0,100..900;1,100..900&family=Newsreader:ital,opsz,wght@0,6..72,300..700;1,6..72,300..700&display=swap"
            rel="stylesheet">

        @routes
        @viteReactRefresh
        @vite(['resources/js/app.tsx', "resources/js/Pages/{$page['component']}.tsx"])
        @inertiaHead
    </head>
    <body class="bg-obsidian text-chalk font-sans antialiased">
        @inertia
    </body>
</html>
