<?php

namespace App\Support;

/**
 * Cache-busting for the tab icons.
 *
 * Tab icons are cached far harder than ordinary assets: browsers keep them in a
 * store of their own, key it on the URL, and hold it past a hard refresh and
 * often past "clear cache" as well. Replacing the mark and shipping the same
 * three filenames therefore changes nothing for anyone who has already loaded
 * the site — the old icon simply stays in the tab, which is exactly what
 * happened when the studio mark was redrawn.
 *
 * Stamping the URL with the icon's own mtime is what actually replaces them:
 * regenerate favicon.svg and the query string moves on its own, so there is no
 * version constant for anyone to forget to bump. All three icons share the SVG's
 * stamp because all three are generated from it and always change together.
 */
final class Icons
{
    private static ?string $version = null;

    public static function version(): string
    {
        if (self::$version !== null) {
            return self::$version;
        }

        $stamp = @filemtime(public_path('favicon.svg'));

        return self::$version = $stamp === false ? '1' : (string) $stamp;
    }

    /**
     * @param  string  $path  An absolute path or a full URL to one of the icons.
     */
    public static function url(string $path): string
    {
        return $path.(str_contains($path, '?') ? '&' : '?').'v='.self::version();
    }
}
