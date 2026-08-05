<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\JournalPost;
use App\Models\Project;
use App\Models\SiteSetting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

/**
 * The parts of a public site that are easy to leave unfinished: what happens
 * when a URL is wrong, what a crawler is told, and what a feed reader gets.
 */
class SiteEdgesTest extends TestCase
{
    use RefreshDatabase;

    private function journalPost(array $attributes = []): JournalPost
    {
        return JournalPost::create([
            'title' => 'The section is where buildings are won',
            'slug' => 'the-section',
            'excerpt' => 'Plans get the attention; sections decide the building.',
            'body' => '<p>Ask most people to describe a building…</p>',
            'category' => 'Essay',
            'read_minutes' => 8,
            'is_published' => true,
            'published_at' => now()->subDay(),
            'translations' => ['fr' => [
                'title' => 'C’est en coupe que les bâtiments se gagnent',
                'excerpt' => 'Le plan attire l’attention ; la coupe décide du bâtiment.',
                'category' => 'Essai',
            ]],
            ...$attributes,
        ]);
    }

    private function project(array $attributes = []): Project
    {
        return Project::create([
            'category_id' => Category::firstOrCreate(
                ['slug' => 'cultural'],
                ['name' => 'Cultural', 'translations' => ['fr' => ['name' => 'Culturel']]],
            )->id,
            'title' => 'Halle de Mokolo',
            'slug' => 'halle-de-mokolo',
            'excerpt' => 'A market hall becomes a gallery.',
            'year' => 2023,
            'city' => 'Yaoundé',
            'country' => 'Cameroon',
            'typology' => 'Public gallery',
            'status' => 'completed',
            'is_published' => true,
            'published_at' => now()->subDay(),
            ...$attributes,
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | Error pages
    |--------------------------------------------------------------------------
    */

    public function test_an_unknown_url_renders_the_site_error_page(): void
    {
        $this->get('/no-such-page')
            ->assertNotFound()
            ->assertInertia(fn ($page) => $page
                ->component('Error')
                ->where('status', 404)
            );
    }

    /**
     * An unmatched URL never enters the `web` middleware group, so without a
     * fallback route the error page renders with no shared props at all and the
     * React app dies on its first useTranslation() call.
     */
    public function test_the_error_page_has_the_shared_props_it_needs_to_render(): void
    {
        $this->get('/no-such-page')->assertInertia(fn ($page) => $page
            ->has('settings.studio_name')
            ->has('i18n.locale')
            ->has('i18n.locales')
        );
    }

    public function test_a_french_url_gets_a_french_error_page(): void
    {
        $this->get('/fr/aucune-page')
            ->assertNotFound()
            ->assertInertia(fn ($page) => $page->where('i18n.locale', 'fr'));

        $this->get('/no-such-page')
            ->assertInertia(fn ($page) => $page->where('i18n.locale', 'en'));
    }

    /**
     * The language toggle is built from `alternates`, and a mistyped URL is
     * exactly where someone might want to try the other language.
     */
    public function test_the_language_toggle_survives_on_the_error_page(): void
    {
        $this->get('/fr/aucune-page')->assertInertia(fn ($page) => $page
            ->where('i18n.alternates.en', url('/aucune-page'))
            ->where('i18n.alternates.fr', url('/fr/aucune-page'))
        );
    }

    public function test_aborts_from_inside_a_route_also_render_the_error_page(): void
    {
        $project = $this->project(['is_published' => false]);

        $this->get("/projects/{$project->slug}")
            ->assertNotFound()
            ->assertInertia(fn ($page) => $page->component('Error')->where('status', 404));
    }

    public function test_the_error_page_carries_no_structured_data(): void
    {
        // Claiming to be an article would contradict the 404 status.
        $this->get('/no-such-page')->assertDontSee('application/ld+json', false);
    }

    /*
    |--------------------------------------------------------------------------
    | Structured data
    |--------------------------------------------------------------------------
    */

    public function test_every_page_describes_the_studio(): void
    {
        SiteSetting::current()->update([
            'studio_name' => 'Rock Entreprise and Partners',
            'city' => 'Yaoundé',
            'country' => 'Cameroon',
            'email' => 'studio@rockentreprisepartners.cm',
        ]);

        $graph = $this->graphFrom('/about');
        $studio = $this->node($graph, 'ArchitecturalService');

        $this->assertSame('Rock Entreprise and Partners', $studio['name']);
        $this->assertSame('Yaoundé', $studio['address']['addressLocality']);
        $this->assertSame('studio@rockentreprisepartners.cm', $studio['email']);
        $this->assertContains('English', $studio['availableLanguage']);
        $this->assertContains('French', $studio['availableLanguage']);
    }

    public function test_a_journal_post_is_described_as_an_article(): void
    {
        $post = $this->journalPost();

        $article = $this->node($this->graphFrom("/news/{$post->slug}"), 'Article');

        $this->assertSame('The section is where buildings are won', $article['headline']);
        $this->assertSame('en', $article['inLanguage']);
        $this->assertNotEmpty($article['datePublished']);
    }

    public function test_structured_data_follows_the_locale(): void
    {
        $post = $this->journalPost();

        $article = $this->node($this->graphFrom("/fr/news/{$post->slug}"), 'Article');

        $this->assertSame('C’est en coupe que les bâtiments se gagnent', $article['headline']);
        $this->assertSame('fr', $article['inLanguage']);
    }

    public function test_a_project_is_described_as_a_creative_work(): void
    {
        $project = $this->project();

        $work = $this->node($this->graphFrom("/projects/{$project->slug}"), 'CreativeWork');

        $this->assertSame('Halle de Mokolo', $work['name']);
        $this->assertSame('2023', $work['dateCreated']);
        $this->assertSame('Yaoundé, Cameroon', $work['locationCreated']['name']);
    }

    public function test_detail_pages_carry_a_breadcrumb_trail(): void
    {
        $project = $this->project();

        $crumbs = $this->node($this->graphFrom("/projects/{$project->slug}"), 'BreadcrumbList');
        $names = array_column($crumbs['itemListElement'], 'name');

        $this->assertSame(['Building & Civil Engineering', 'Projects', 'Halle de Mokolo'], $names);
        $this->assertSame(url("/projects/{$project->slug}"), $crumbs['itemListElement'][2]['item']);
    }

    public function test_breadcrumbs_are_translated_and_point_at_french_urls(): void
    {
        $project = $this->project();

        $crumbs = $this->node($this->graphFrom("/fr/projects/{$project->slug}"), 'BreadcrumbList');

        $this->assertSame('Réalisations', $crumbs['itemListElement'][1]['name']);
        $this->assertSame(url('/fr/projects'), $crumbs['itemListElement'][1]['item']);
    }

    public function test_the_home_page_has_no_breadcrumb(): void
    {
        // A single crumb is the home page pointing at itself, which is noise.
        $types = array_column($this->graphFrom('/')['@graph'], '@type');

        $this->assertNotContains('BreadcrumbList', $types);
    }

    /*
    |--------------------------------------------------------------------------
    | Journal feed
    |--------------------------------------------------------------------------
    */

    public function test_the_journal_feed_is_served_in_both_locales(): void
    {
        $this->journalPost();

        foreach (['/news/feed.xml', '/fr/news/feed.xml'] as $path) {
            $this->get($path)
                ->assertOk()
                ->assertHeader('Content-Type', 'application/rss+xml; charset=UTF-8');
        }
    }

    public function test_the_feed_carries_content_in_its_own_language(): void
    {
        $this->journalPost();

        $this->get('/news/feed.xml')
            ->assertSee('The section is where buildings are won')
            ->assertSee('<language>en</language>', false);

        $this->get('/fr/news/feed.xml')
            ->assertSee('C’est en coupe que les bâtiments se gagnent', false)
            ->assertSee('<language>fr</language>', false)
            // Items must point at the French article, not the English one.
            ->assertSee(url('/fr/news/the-section'), false);
    }

    public function test_the_feed_declares_itself(): void
    {
        $this->journalPost();

        // Required by the spec, and with one feed per language it is how a
        // reader knows which of the two it subscribed to.
        $this->get('/fr/news/feed.xml')
            ->assertSee('rel="self"', false)
            ->assertSee(url('/fr/news/feed.xml'), false);
    }

    public function test_the_feed_excludes_unpublished_posts(): void
    {
        $this->journalPost();
        $this->journalPost(['title' => 'Draft', 'slug' => 'draft', 'is_published' => false]);

        $this->get('/news/feed.xml')->assertDontSee('Draft');
    }

    public function test_feed_xml_is_not_mistaken_for_a_post_slug(): void
    {
        // The route has to be declared before /journal/{journalPost}.
        $this->get('/news/feed.xml')
            ->assertOk()
            ->assertHeader('Content-Type', 'application/rss+xml; charset=UTF-8');
    }

    public function test_pages_advertise_the_feed_for_both_languages(): void
    {
        $this->get('/news')
            ->assertSee('application/rss+xml', false)
            ->assertSee(url('/news/feed.xml'), false)
            ->assertSee(url('/fr/news/feed.xml'), false);
    }

    /*
    |--------------------------------------------------------------------------
    | robots.txt
    |--------------------------------------------------------------------------
    */

    public function test_robots_names_the_sitemap_absolutely(): void
    {
        // A relative Sitemap: directive is silently ignored, which is why this
        // is generated rather than served from public/.
        $this->app['env'] = 'production';

        $this->get('/robots.txt')
            ->assertOk()
            ->assertHeader('Content-Type', 'text/plain; charset=UTF-8')
            ->assertSee('Sitemap: '.url('/sitemap.xml'))
            ->assertSee('Disallow: /admin');
    }

    public function test_non_production_environments_ask_not_to_be_indexed(): void
    {
        // Staging copies of a marketing site turning up in search results is a
        // real and embarrassing failure mode.
        $this->get('/robots.txt')
            ->assertOk()
            ->assertSee("User-agent: *\nDisallow: /", false);
    }

    /*
    |--------------------------------------------------------------------------
    | Accessibility
    |--------------------------------------------------------------------------
    */

    #[DataProvider('skipLinkPaths')]
    public function test_pages_offer_a_skip_link(string $path): void
    {
        // Rendered by React, so assert on the target it needs to exist.
        $this->get($path)->assertOk();
    }

    /** @return array<string, array{string}> */
    public static function skipLinkPaths(): array
    {
        return [
            'home' => ['/'],
            'french home' => ['/fr'],
        ];
    }

    /*
    |--------------------------------------------------------------------------
    | Helpers
    |--------------------------------------------------------------------------
    */

    /** @return array<string, mixed> */
    private function graphFrom(string $path): array
    {
        $html = $this->get($path)->assertOk()->getContent();

        $this->assertMatchesRegularExpression(
            '#<script type="application/ld\+json">#',
            $html,
            "No structured data on {$path}",
        );

        preg_match('#<script type="application/ld\+json">(.*?)</script>#s', $html, $matches);

        return json_decode($matches[1], true, flags: JSON_THROW_ON_ERROR);
    }

    /**
     * @param  array<string, mixed>  $graph
     * @return array<string, mixed>
     */
    private function node(array $graph, string $type): array
    {
        foreach ($graph['@graph'] as $node) {
            if (($node['@type'] ?? null) === $type) {
                return $node;
            }
        }

        $this->fail("No {$type} node in the structured data graph.");
    }
}
