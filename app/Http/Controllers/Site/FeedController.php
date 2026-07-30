<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\JournalPost;
use App\Models\SiteSetting;
use App\Support\Locales;
use Illuminate\Http\Response;

/**
 * RSS for the journal, one feed per locale.
 *
 * A studio journal is exactly the kind of low-volume, high-signal writing
 * people follow in a reader, and a feed costs nothing to maintain — it is the
 * same query the index page already runs.
 */
class FeedController extends Controller
{
    public function __invoke(): Response
    {
        $settings = SiteSetting::current();
        $locale = Locales::current();

        $posts = JournalPost::query()
            ->published()
            ->with('author:id,name')
            ->orderByDesc('published_at')
            ->take(20)
            ->get()
            ->map(fn (JournalPost $post) => [
                'title' => $post->tr('title'),
                'excerpt' => $post->tr('excerpt'),
                'category' => $post->tr('category'),
                'link' => Locales::route('journal.show', [$post->slug]),
                'published_at' => $post->published_at,
                'updated_at' => $post->updated_at,
                'author' => $post->author?->name,
                'image' => $post->cover_image ? asset('storage/'.$post->cover_image) : null,
            ]);

        $xml = view('feed', [
            'title' => $settings->studio_name.' — '.__('site.seo.journal.title'),
            'description' => __('site.seo.journal.description', ['studio' => $settings->studio_name]),
            'link' => Locales::route('journal.index'),
            'self' => Locales::route('journal.feed'),
            'language' => Locales::meta()['html'] ?? $locale,
            'updated' => $posts->first()['published_at'] ?? now(),
            'posts' => $posts,
        ])->render();

        return response($xml, 200, ['Content-Type' => 'application/rss+xml; charset=UTF-8']);
    }
}
