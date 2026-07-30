<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\JournalPost;
use App\Models\Project;
use App\Support\Locales;
use Illuminate\Http\Response;

class SitemapController extends Controller
{
    public function __invoke(): Response
    {
        $urls = [];

        // Every page is emitted once per locale, and each entry declares the
        // full alternate set. Without the alternates a crawler reads the English
        // and French copies as separate competing pages rather than one page in
        // two languages.
        foreach ($this->pages() as $page) {
            $alternates = $this->alternates($page['name'], $page['parameters'] ?? []);

            foreach (Locales::all() as $locale) {
                $urls[] = [
                    'loc' => $alternates[$locale],
                    'lastmod' => $page['lastmod'] ?? null,
                    'priority' => $page['priority'],
                    'changefreq' => $page['changefreq'],
                    'alternates' => $alternates,
                ];
            }
        }

        $xml = view('sitemap', ['urls' => $urls])->render();

        return response($xml, 200, ['Content-Type' => 'application/xml']);
    }

    /**
     * Every indexable page, described by route name rather than URL so each can
     * be resolved in all locales.
     *
     * @return array<int, array<string, mixed>>
     */
    private function pages(): array
    {
        $pages = [
            ['name' => 'home', 'priority' => '1.0', 'changefreq' => 'monthly'],
            ['name' => 'projects.index', 'priority' => '0.9', 'changefreq' => 'weekly'],
            ['name' => 'studio', 'priority' => '0.8', 'changefreq' => 'monthly'],
            ['name' => 'services.index', 'priority' => '0.8', 'changefreq' => 'monthly'],
            ['name' => 'journal.index', 'priority' => '0.7', 'changefreq' => 'weekly'],
            ['name' => 'contact.create', 'priority' => '0.6', 'changefreq' => 'yearly'],
        ];

        foreach (Project::query()->published()->get(['slug', 'updated_at']) as $project) {
            $pages[] = [
                'name' => 'projects.show',
                'parameters' => [$project->slug],
                'lastmod' => $project->updated_at?->toAtomString(),
                'priority' => '0.8',
                'changefreq' => 'monthly',
            ];
        }

        foreach (JournalPost::query()->published()->get(['slug', 'updated_at']) as $post) {
            $pages[] = [
                'name' => 'journal.show',
                'parameters' => [$post->slug],
                'lastmod' => $post->updated_at?->toAtomString(),
                'priority' => '0.6',
                'changefreq' => 'monthly',
            ];
        }

        return $pages;
    }

    /**
     * One route's URL in every locale.
     *
     * @param  array<int, mixed>  $parameters
     * @return array<string, string>
     */
    private function alternates(string $name, array $parameters): array
    {
        $alternates = [];

        foreach (Locales::all() as $locale) {
            $alternates[$locale] = Locales::route($name, $parameters, $locale);
        }

        return $alternates;
    }
}
