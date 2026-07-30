<?php echo '<?xml version="1.0" encoding="UTF-8"?>'."\n"; ?>
<urlset
    xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
    xmlns:xhtml="http://www.w3.org/1999/xhtml">
@foreach ($urls as $url)
    <url>
        <loc>{{ $url['loc'] }}</loc>
@if (! empty($url['lastmod']))
        <lastmod>{{ $url['lastmod'] }}</lastmod>
@endif
        <changefreq>{{ $url['changefreq'] }}</changefreq>
        <priority>{{ $url['priority'] }}</priority>
{{-- Each entry lists every language of the same page, itself included; that
     self-reference is required by the spec, not an oversight. --}}
@foreach ($url['alternates'] ?? [] as $locale => $href)
        <xhtml:link
            rel="alternate"
            hreflang="{{ config("locales.supported.{$locale}.html", $locale) }}"
            href="{{ $href }}" />
@endforeach
    </url>
@endforeach
</urlset>
