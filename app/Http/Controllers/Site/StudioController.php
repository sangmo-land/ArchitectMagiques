<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\Award;
use App\Models\Project;
use App\Models\SiteSetting;
use App\Models\TeamMember;
use Inertia\Inertia;
use Inertia\Response;

class StudioController extends Controller
{
    public function __invoke(): Response
    {
        $settings = SiteSetting::current();

        return Inertia::render('Studio', [
            'studio' => [
                'name' => $settings->studio_name,
                'founded_year' => $settings->founded_year,
                'tagline' => $settings->tr('tagline'),
                'manifesto' => $settings->tr('manifesto'),
                'about' => $settings->tr('about'),
                'stats' => $settings->tr('stats') ?? [],
            ],

            'team' => TeamMember::query()
                ->published()
                ->orderBy('sort_order')
                ->get()
                ->map(fn (TeamMember $member) => [
                    'id' => $member->id,
                    'slug' => $member->slug,
                    'photo' => $member->photo,
                    'email' => $member->email,
                    'linkedin_url' => $member->linkedin_url,

                    // A person's name is not translated; their title and
                    // biography are.
                    'name' => $member->name,
                    'role' => $member->tr('role'),
                    'bio' => $member->tr('bio'),
                    'qualifications' => $member->tr('qualifications'),
                ]),

            'awards' => Award::query()
                ->published()
                ->with('project:id,title,slug')
                ->orderByDesc('year')
                ->orderBy('sort_order')
                ->get()
                ->map(fn (Award $award) => [
                    'year' => $award->year,
                    'title' => $award->tr('title'),
                    'organisation' => $award->tr('organisation'),
                    'result' => $award->tr('result'),
                    'description' => $award->tr('description'),
                    'project' => $award->project?->only(['title', 'slug']),
                ]),

            'projectCount' => Project::query()->published()->count(),

            'seo' => [
                'title' => __('site.seo.studio.title'),
                'description' => $settings->tr('manifesto')
                    ?: __('site.seo.studio.description', ['studio' => $settings->studio_name]),
            ],
        ]);
    }
}
