<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use Illuminate\Http\Response;

/**
 * robots.txt, served dynamically.
 *
 * It was a static file, but the `Sitemap:` directive must be an absolute URL —
 * a relative path is silently ignored — and a file in public/ cannot know what
 * domain it was deployed to. Generating it means the line is right on every
 * environment without anyone having to remember to edit it.
 */
class RobotsController extends Controller
{
    /**
     * Paths that are behind a login or otherwise not for indexing.
     *
     * @var array<int, string>
     */
    private const DISALLOWED = [
        '/admin',
        '/login',
        '/register',
        '/profile',
        '/dashboard',
        '/forgot-password',
        '/reset-password',
        '/verify-email',
        '/confirm-password',
    ];

    public function __invoke(): Response
    {
        $lines = ['User-agent: *', 'Allow: /'];

        foreach (self::DISALLOWED as $path) {
            $lines[] = "Disallow: {$path}";
        }

        // Staging and preview deployments should not end up in an index.
        if (! app()->environment('production')) {
            $lines = ['User-agent: *', 'Disallow: /'];
        }

        // One sitemap covers both languages; the feeds are announced from the
        // document head instead, which is where a reader looks for them.
        $lines[] = '';
        $lines[] = 'Sitemap: '.url('/sitemap.xml');

        return response(implode("\n", $lines)."\n", 200, [
            'Content-Type' => 'text/plain; charset=UTF-8',
        ]);
    }
}
