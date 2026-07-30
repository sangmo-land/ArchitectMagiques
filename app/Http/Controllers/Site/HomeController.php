<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\Award;
use App\Models\JournalPost;
use App\Models\Project;
use App\Models\Service;
use App\Models\SiteSetting;
use App\Models\Testimonial;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __invoke(): Response
    {
        $settings = SiteSetting::current();

        return Inertia::render('Home', [
            'featured' => Project::query()
                ->published()
                ->featured()
                ->ordered()
                ->with('category:id,name,slug,translations')
                ->take(5)
                ->get()
                ->map(fn (Project $project) => $this->projectCard($project)),

            'recent' => Project::query()
                ->published()
                ->ordered()
                ->with('category:id,name,slug,translations')
                ->take(6)
                ->get()
                ->map(fn (Project $project) => $this->projectCard($project)),

            'services' => Service::query()
                ->published()
                ->orderBy('sort_order')
                ->get()
                ->map(fn (Service $service) => [
                    'id' => $service->id,
                    'slug' => $service->slug,
                    'number' => $service->number,
                    'title' => $service->tr('title'),
                    'summary' => $service->tr('summary'),
                ]),

            'awards' => Award::query()
                ->published()
                ->orderByDesc('year')
                ->take(6)
                ->get()
                ->map(fn (Award $award) => [
                    'id' => $award->id,
                    'year' => $award->year,
                    'title' => $award->tr('title'),
                    'organisation' => $award->tr('organisation'),
                    'result' => $award->tr('result'),
                ]),

            'testimonials' => Testimonial::query()
                ->published()
                ->orderBy('sort_order')
                ->take(4)
                ->get()
                ->map(fn (Testimonial $testimonial) => [
                    'id' => $testimonial->id,
                    'author' => $testimonial->author,
                    'quote' => $testimonial->tr('quote'),
                    'author_role' => $testimonial->tr('author_role'),
                    'author_company' => $testimonial->tr('author_company'),
                ]),

            'journal' => JournalPost::query()
                ->published()
                ->orderByDesc('published_at')
                ->take(3)
                ->get()
                ->map(fn (JournalPost $post) => [
                    'id' => $post->id,
                    'slug' => $post->slug,
                    'cover_image' => $post->cover_image,
                    'published_at' => $post->published_at?->toIso8601String(),
                    'read_minutes' => $post->read_minutes,
                    'title' => $post->tr('title'),
                    'excerpt' => $post->tr('excerpt'),
                    'category' => $post->tr('category'),
                ]),

            'studio' => [
                'manifesto' => $settings->tr('manifesto'),
                'stats' => $settings->tr('stats') ?? [],
                'founded_year' => $settings->founded_year,
            ],

            'seo' => [
                'title' => $settings->tr('meta_title')
                    ?: ($settings->studio_name.' — '.($settings->tr('tagline') ?: __('site.seo.fallback_tagline'))),
                'description' => $settings->tr('meta_description')
                    ?: ($settings->tr('manifesto') ?: __('site.seo.home.description')),
                'image' => $settings->og_image ? asset('storage/'.$settings->og_image) : null,
            ],
        ]);
    }

    /** @return array<string, mixed> */
    private function projectCard(Project $project): array
    {
        return [
            'id' => $project->id,
            'slug' => $project->slug,
            'year' => $project->year,
            'city' => $project->city,
            'country' => $project->country,
            'cover_image' => $project->cover_image,
            'hero_image' => $project->hero_image,

            // The title is the building's name and stays as entered; everything
            // written *about* it is translated.
            'title' => $project->title,
            'subtitle' => $project->tr('subtitle'),
            'excerpt' => $project->tr('excerpt'),
            'typology' => $project->tr('typology'),

            'category' => $project->category ? [
                'slug' => $project->category->slug,
                'name' => $project->category->tr('name'),
            ] : null,
        ];
    }
}
