<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Project;
use App\Models\SiteSetting;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProjectController extends Controller
{
    public function index(Request $request): Response
    {
        $category = $request->string('category')->toString();

        $projects = Project::query()
            ->published()
            ->with('category:id,name,slug,translations')
            ->when($category, fn ($query) => $query->whereHas(
                'category',
                fn ($q) => $q->where('slug', $category)
            ))
            ->ordered()
            ->get()
            ->map(fn (Project $project) => [
                'id' => $project->id,
                'slug' => $project->slug,
                'year' => $project->year,
                'city' => $project->city,
                'country' => $project->country,
                'status' => $project->status,
                'cover_image' => $project->cover_image,

                'title' => $project->title,
                'subtitle' => $project->tr('subtitle'),
                'excerpt' => $project->tr('excerpt'),
                'typology' => $project->tr('typology'),

                'category' => $project->category ? [
                    'slug' => $project->category->slug,
                    'name' => $project->category->tr('name'),
                ] : null,
            ]);

        return Inertia::render('Projects/Index', [
            'projects' => $projects,

            'categories' => Category::query()
                ->withCount(['projects' => fn ($q) => $q->where('is_published', true)])
                ->orderBy('sort_order')
                ->get()
                ->filter(fn (Category $c) => $c->projects_count > 0)
                ->map(fn (Category $c) => [
                    'id' => $c->id,
                    // The slug is the filter value and stays language-neutral,
                    // so a shared /fr link filters the same way in English.
                    'slug' => $c->slug,
                    'name' => $c->tr('name'),
                    'projects_count' => $c->projects_count,
                ])
                ->values(),

            'activeCategory' => $category ?: null,

            'seo' => [
                'title' => __('site.seo.projects.title'),
                'description' => __('site.seo.projects.description', [
                    'studio' => SiteSetting::current()->studio_name,
                ]),
            ],
        ]);
    }

    public function show(Project $project): Response
    {
        abort_unless($project->is_published, 404);

        $project->load(['category:id,name,slug,translations', 'images', 'awards', 'testimonials']);

        // Sequential navigation follows the same order as the portfolio index.
        $siblings = Project::query()->published()->ordered()->get(['id', 'title', 'slug', 'cover_image']);
        $position = $siblings->search(fn ($p) => $p->id === $project->id);

        return Inertia::render('Projects/Show', [
            'project' => [
                'id' => $project->id,
                'slug' => $project->slug,
                'client' => $project->client,
                'city' => $project->city,
                'country' => $project->country,
                'year' => $project->year,
                'status' => $project->status,
                'status_label' => $project->status_label,
                'area_sqm' => $project->area_sqm,
                'cover_image' => $project->cover_image,
                'hero_image' => $project->hero_image ?: $project->cover_image,

                'title' => $project->title,
                'subtitle' => $project->tr('subtitle'),
                'excerpt' => $project->tr('excerpt'),
                'description' => $project->tr('description'),
                'brief' => $project->tr('brief'),
                'approach' => $project->tr('approach'),
                'location' => $project->tr('location'),
                'typology' => $project->tr('typology'),

                // Repeater rows: the role and the fact label are ours to
                // translate, the names and values are proper nouns.
                'credits' => $project->tr('credits') ?? [],
                'facts' => $project->tr('facts') ?? [],

                'category' => $project->category ? [
                    'slug' => $project->category->slug,
                    'name' => $project->category->tr('name'),
                ] : null,

                'images' => $project->images->map(fn ($image) => [
                    'id' => $image->id,
                    'path' => $image->path,
                    'layout' => $image->layout,
                    'caption' => $image->tr('caption'),
                    'alt' => $image->tr('alt'),
                ]),

                'awards' => $project->awards->map(fn ($award) => [
                    'year' => $award->year,
                    'title' => $award->tr('title'),
                    'organisation' => $award->tr('organisation'),
                    'result' => $award->tr('result'),
                ]),

                'testimonials' => $project->testimonials->where('is_published', true)->values()->map(fn ($t) => [
                    'author' => $t->author,
                    'quote' => $t->tr('quote'),
                    'author_role' => $t->tr('author_role'),
                    'author_company' => $t->tr('author_company'),
                ]),
            ],

            'prev' => $position > 0 ? $siblings[$position - 1]->only(['title', 'slug', 'cover_image']) : null,
            'next' => $position !== false && $position < $siblings->count() - 1
                ? $siblings[$position + 1]->only(['title', 'slug', 'cover_image'])
                : null,

            'seo' => [
                'title' => $project->tr('meta_title') ?: $project->title,
                'description' => $project->tr('meta_description') ?: $project->tr('excerpt'),
                'image' => $project->cover_image ? asset('storage/'.$project->cover_image) : null,
                'type' => 'article',
            ],
        ]);
    }
}
