<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\JournalPost;
use App\Models\SiteSetting;
use Inertia\Inertia;
use Inertia\Response;

class JournalController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Journal/Index', [
            'posts' => JournalPost::query()
                ->published()
                ->with('author:id,name,role,translations')
                ->orderByDesc('published_at')
                ->get()
                ->map(fn (JournalPost $post) => [
                    'id' => $post->id,
                    'slug' => $post->slug,
                    'cover_image' => $post->cover_image,
                    'read_minutes' => $post->read_minutes,
                    'is_featured' => $post->is_featured,
                    'published_at' => $post->published_at?->toIso8601String(),

                    'title' => $post->tr('title'),
                    'excerpt' => $post->tr('excerpt'),
                    'category' => $post->tr('category'),
                    'tags' => $post->tr('tags') ?? [],

                    'author' => $post->author ? [
                        'name' => $post->author->name,
                        'role' => $post->author->tr('role'),
                    ] : null,
                ]),

            'seo' => [
                'title' => __('site.seo.journal.title'),
                'description' => __('site.seo.journal.description', [
                    'studio' => SiteSetting::current()->studio_name,
                ]),
            ],
        ]);
    }

    public function show(JournalPost $journalPost): Response
    {
        abort_unless($journalPost->is_published, 404);

        $journalPost->load('author:id,name,role,photo,bio,translations');

        return Inertia::render('Journal/Show', [
            'post' => [
                'slug' => $journalPost->slug,
                'cover_image' => $journalPost->cover_image,
                'read_minutes' => $journalPost->read_minutes,
                'published_at' => $journalPost->published_at?->toIso8601String(),

                'title' => $journalPost->tr('title'),
                'excerpt' => $journalPost->tr('excerpt'),
                'body' => $journalPost->tr('body'),
                'category' => $journalPost->tr('category'),
                'tags' => $journalPost->tr('tags') ?? [],

                'author' => $journalPost->author ? [
                    'name' => $journalPost->author->name,
                    'photo' => $journalPost->author->photo,
                    'role' => $journalPost->author->tr('role'),
                    'bio' => $journalPost->author->tr('bio'),
                ] : null,
            ],

            'related' => JournalPost::query()
                ->published()
                ->where('id', '!=', $journalPost->id)
                ->orderByDesc('published_at')
                ->take(3)
                ->get()
                ->map(fn (JournalPost $post) => [
                    'id' => $post->id,
                    'slug' => $post->slug,
                    'cover_image' => $post->cover_image,
                    'published_at' => $post->published_at?->toIso8601String(),
                    'title' => $post->tr('title'),
                    'excerpt' => $post->tr('excerpt'),
                    'category' => $post->tr('category'),
                ]),

            'seo' => [
                'title' => $journalPost->tr('meta_title') ?: $journalPost->tr('title'),
                'description' => $journalPost->tr('meta_description') ?: $journalPost->tr('excerpt'),
                'image' => $journalPost->cover_image ? asset('storage/'.$journalPost->cover_image) : null,
                'type' => 'article',
            ],
        ]);
    }
}
