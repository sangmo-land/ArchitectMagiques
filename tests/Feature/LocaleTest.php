<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Inquiry;
use App\Models\Project;
use App\Models\SiteSetting;
use App\Support\Locales;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class LocaleTest extends TestCase
{
    use RefreshDatabase;

    private function project(array $attributes = []): Project
    {
        return Project::create([
            'category_id' => Category::firstOrCreate(
                ['slug' => 'residential'],
                ['name' => 'Residential'],
            )->id,
            'title' => 'Maison Lauze',
            'slug' => 'maison-lauze',
            'excerpt' => 'A stone farmhouse reopened to its valley.',
            'year' => 2024,
            'city' => 'Yaoundé',
            'country' => 'Cameroon',
            'status' => 'completed',
            'is_published' => true,
            'published_at' => now()->subDay(),
            ...$attributes,
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | Routing
    |--------------------------------------------------------------------------
    */

    /**
     * The default locale keeps the bare paths, which is what stops the whole
     * site's existing URLs from breaking when a second language is added.
     */
    #[DataProvider('publicPaths')]
    public function test_default_locale_serves_unprefixed_paths(string $path): void
    {
        $this->get($path)->assertOk();
    }

    #[DataProvider('publicPaths')]
    public function test_french_paths_are_served_under_a_prefix(string $path): void
    {
        $this->get('/fr'.rtrim($path, '/'))->assertOk();
    }

    /** @return array<string, array{string}> */
    public static function publicPaths(): array
    {
        return [
            'home' => ['/'],
            'projects' => ['/projects'],
            'studio' => ['/about'],
            'services' => ['/services'],
            'journal' => ['/news'],
            'contact' => ['/contact'],
        ];
    }

    public function test_an_unsupported_locale_prefix_is_not_a_page(): void
    {
        $this->get('/de/projects')->assertNotFound();
        $this->get('/es')->assertNotFound();
    }

    public function test_project_detail_pages_exist_in_both_locales(): void
    {
        $project = $this->project();

        $this->get("/projects/{$project->slug}")->assertOk();
        $this->get("/fr/projects/{$project->slug}")->assertOk();
    }

    /*
    |--------------------------------------------------------------------------
    | Locale application
    |--------------------------------------------------------------------------
    */

    public function test_the_prefix_sets_the_application_locale(): void
    {
        $this->get('/projects');
        $this->assertSame('en', app()->getLocale());

        $this->get('/fr/projects');
        $this->assertSame('fr', app()->getLocale());
    }

    public function test_the_html_lang_attribute_follows_the_locale(): void
    {
        $this->get('/about')->assertSee('<html lang="en"', false);
        $this->get('/fr/about')->assertSee('<html lang="fr"', false);
    }

    /*
    |--------------------------------------------------------------------------
    | The toggle
    |--------------------------------------------------------------------------
    */

    /**
     * The switcher renders links from `i18n.alternates`, so if this prop is
     * wrong the toggle silently sends people to the wrong page.
     */
    public function test_every_page_shares_its_url_in_both_locales(): void
    {
        $response = $this->get('/services');

        $response->assertInertia(fn ($page) => $page
            ->where('i18n.locale', 'en')
            ->where('i18n.default', 'en')
            ->where('i18n.alternates.en', url('/services'))
            ->where('i18n.alternates.fr', url('/fr/services'))
        );
    }

    public function test_alternates_keep_route_parameters_when_switching(): void
    {
        $project = $this->project();

        // The switcher has to land on the same project, not the index.
        $this->get("/fr/projects/{$project->slug}")
            ->assertInertia(fn ($page) => $page
                ->where('i18n.locale', 'fr')
                ->where('i18n.alternates.en', url("/projects/{$project->slug}"))
                ->where('i18n.alternates.fr', url("/fr/projects/{$project->slug}"))
            );
    }

    public function test_switching_language_keeps_the_portfolio_filter(): void
    {
        $this->project();

        // Losing ?category= on a language switch would silently dump the
        // visitor back on the unfiltered index.
        $this->get('/projects?category=residential')
            ->assertInertia(fn ($page) => $page
                ->where('i18n.alternates.fr', url('/fr/projects').'?category=residential')
            );
    }

    public function test_both_locales_are_offered_to_the_switcher(): void
    {
        $this->get('/')->assertInertia(fn ($page) => $page
            ->where('i18n.locales.0.code', 'en')
            ->where('i18n.locales.0.short', 'EN')
            ->where('i18n.locales.1.code', 'fr')
            ->where('i18n.locales.1.short', 'FR')
            // The switcher shows each language in its own name.
            ->where('i18n.locales.1.native', 'Français')
        );
    }

    /*
    |--------------------------------------------------------------------------
    | Translated server-rendered strings
    |--------------------------------------------------------------------------
    */

    public function test_seo_metadata_is_translated(): void
    {
        $this->get('/services')
            ->assertSee('Services')
            ->assertSee('From feasibility and technical studies', false);

        $this->get('/fr/services')
            ->assertSee('Des études de faisabilité et des études techniques', false);
    }

    public function test_contact_options_are_labelled_in_the_active_locale(): void
    {
        $this->get('/contact')->assertInertia(fn ($page) => $page
            ->where('projectTypes.0.value', 'new_build')
            ->where('projectTypes.0.label', 'New build')
        );

        // Same stored key, different label.
        $this->get('/fr/contact')->assertInertia(fn ($page) => $page
            ->where('projectTypes.0.value', 'new_build')
            ->where('projectTypes.0.label', 'Construction neuve')
        );
    }

    public function test_validation_errors_come_back_in_the_submitted_locale(): void
    {
        $this->post('/fr/contact', ['name' => '', 'email' => 'nope', 'message' => 'trop court'])
            ->assertSessionHasErrors(['name', 'email', 'message']);

        $errors = session('errors');

        $this->assertStringContainsString('obligatoire', $errors->first('name'));
        $this->assertStringContainsString('Dites-nous en un peu plus', $errors->first('message'));
    }

    /**
     * Each locale has its own /contact route, so the rate limit has to be keyed
     * on the sender rather than the route — otherwise alternating between
     * /contact and /fr/contact doubles the allowance.
     */
    public function test_the_contact_rate_limit_spans_every_locale(): void
    {
        $payload = fn (int $i) => [
            'name' => "Sender {$i}",
            'email' => "sender{$i}@example.com",
            'message' => 'A message long enough to clear the minimum length rule for enquiries.',
        ];

        // Six through the English route exhausts the allowance outright.
        for ($i = 0; $i < 6; $i++) {
            $this->post('/contact', $payload($i))->assertRedirect();
        }

        $this->post('/fr/contact', $payload(99))->assertStatus(429);
        $this->assertSame(6, Inquiry::count());
    }

    public function test_the_flash_confirmation_is_translated(): void
    {
        $this->post('/fr/contact', [
            'name' => 'Marianne Dufour',
            'email' => 'marianne@example.com',
            'project_type' => 'new_build',
            'message' => 'Nous envisageons un nouveau bâtiment civique à Yaoundé et aimerions en parler.',
        ])->assertSessionHas('success', __('site.contact.success', [], 'fr'));

        $this->assertSame(1, Inquiry::count());
    }

    /*
    |--------------------------------------------------------------------------
    | Translated database content
    |--------------------------------------------------------------------------
    */

    public function test_content_is_served_in_the_requested_language(): void
    {
        $project = $this->project([
            'subtitle' => 'A hall becomes a gallery',
            'typology' => 'Public gallery',
            'translations' => ['fr' => [
                'subtitle' => 'Une halle devient une galerie',
                'excerpt' => 'Une ferme en pierre rouverte sur sa vallée.',
                'typology' => 'Galerie publique',
            ]],
        ]);

        $this->get("/projects/{$project->slug}")
            ->assertInertia(fn ($page) => $page
                ->where('project.subtitle', 'A hall becomes a gallery')
                ->where('project.typology', 'Public gallery')
            );

        $this->get("/fr/projects/{$project->slug}")
            ->assertInertia(fn ($page) => $page
                ->where('project.subtitle', 'Une halle devient une galerie')
                ->where('project.typology', 'Galerie publique')
            );
    }

    /**
     * A record the studio has not translated yet must still render — in the
     * original language, field by field, rather than as a page of gaps.
     */
    public function test_untranslated_fields_fall_back_rather_than_blanking(): void
    {
        $project = $this->project([
            'subtitle' => 'A stone farmhouse',
            'typology' => 'Private residence',
            // Only the subtitle has been translated so far.
            'translations' => ['fr' => ['subtitle' => 'Une ferme en pierre']],
        ]);

        $this->get("/fr/projects/{$project->slug}")
            ->assertInertia(fn ($page) => $page
                ->where('project.subtitle', 'Une ferme en pierre')
                ->where('project.typology', 'Private residence')
                ->where('project.excerpt', 'A stone farmhouse reopened to its valley.')
            );
    }

    public function test_a_blank_translation_falls_back_too(): void
    {
        // The admin saves empty strings for fields it renders but nobody fills.
        $project = $this->project([
            'translations' => ['fr' => ['subtitle' => '', 'excerpt' => '   ']],
        ]);

        $this->get("/fr/projects/{$project->slug}")
            ->assertInertia(fn ($page) => $page
                ->where('project.excerpt', 'A stone farmhouse reopened to its valley.')
            );
    }

    public function test_a_project_with_no_translations_at_all_still_renders(): void
    {
        $project = $this->project();

        $this->get("/fr/projects/{$project->slug}")
            ->assertOk()
            ->assertInertia(fn ($page) => $page->where('project.title', 'Maison Lauze'));
    }

    public function test_repeater_rows_translate_as_a_whole(): void
    {
        $project = $this->project([
            'credits' => [['role' => 'Photography', 'name' => 'Iwan Baan']],
            'translations' => ['fr' => [
                'credits' => [['role' => 'Photographie', 'name' => 'Iwan Baan']],
            ]],
        ]);

        $this->get("/fr/projects/{$project->slug}")
            ->assertInertia(fn ($page) => $page
                ->where('project.credits.0.role', 'Photographie')
                ->where('project.credits.0.name', 'Iwan Baan')
            );
    }

    public function test_category_names_translate_but_slugs_do_not(): void
    {
        $category = Category::firstOrCreate(
            ['slug' => 'residential'],
            ['name' => 'Residential'],
        );
        $category->update([
            'translations' => ['fr' => ['name' => 'Résidentiel']],
        ]);
        $this->project();

        $this->get('/fr/projects')->assertInertia(fn ($page) => $page
            ->where('categories.0.name', 'Résidentiel')
            // The slug is the filter value; translating it would break links
            // shared between languages.
            ->where('categories.0.slug', 'residential')
        );
    }

    public function test_seo_metadata_uses_the_translated_content(): void
    {
        $project = $this->project([
            'translations' => ['fr' => [
                'meta_title' => 'Maison Lauze — une ferme en pierre',
                'meta_description' => 'Une ferme rouverte sur sa vallée.',
            ]],
        ]);

        $this->get("/fr/projects/{$project->slug}")
            ->assertSee('Maison Lauze — une ferme en pierre', false)
            ->assertSee('Une ferme rouverte sur sa vallée.', false);
    }

    /**
     * The shared settings prop is cached, and the tagline inside it is
     * translated — so the cache has to be keyed per locale or the first
     * language to be requested wins for an hour.
     */
    public function test_the_settings_cache_does_not_leak_across_locales(): void
    {
        SiteSetting::current()->update([
            'tagline' => 'An architecture studio',
            'translations' => ['fr' => ['tagline' => 'Un atelier d’architecture']],
        ]);

        $this->get('/')->assertInertia(fn ($page) => $page
            ->where('settings.tagline', 'An architecture studio')
        );

        $this->get('/fr')->assertInertia(fn ($page) => $page
            ->where('settings.tagline', 'Un atelier d’architecture')
        );

        // And back again — the French response must not have poisoned the
        // English entry either.
        $this->get('/')->assertInertia(fn ($page) => $page
            ->where('settings.tagline', 'An architecture studio')
        );
    }

    public function test_translation_progress_reports_coverage_for_the_admin(): void
    {
        $project = $this->project([
            'subtitle' => 'A stone farmhouse',
            'typology' => 'Private residence',
            'description' => null,
            'brief' => null,
            'approach' => null,
            'credits' => null,
            'facts' => null,
            'meta_title' => null,
            'meta_description' => null,
            'translations' => ['fr' => ['subtitle' => 'Une ferme en pierre']],
        ]);

        // subtitle, excerpt and typology hold content; one of the three is done.
        $this->assertEqualsWithDelta(1 / 3, $project->translationProgress('fr'), 0.001);

        // The default locale is complete by definition.
        $this->assertSame(1.0, $project->translationProgress('en'));
    }

    /*
    |--------------------------------------------------------------------------
    | SEO
    |--------------------------------------------------------------------------
    */

    public function test_pages_declare_hreflang_alternates(): void
    {
        $response = $this->get('/projects');

        $response->assertSee('hreflang="en"', false);
        $response->assertSee('hreflang="fr"', false);
        // Points crawlers at the unprefixed locale for unmatched languages.
        $response->assertSee('hreflang="x-default"', false);
        $response->assertSee('href="'.url('/fr/projects').'"', false);
    }

    public function test_sitemap_lists_every_page_in_both_locales(): void
    {
        $project = $this->project();

        $response = $this->get('/sitemap.xml');

        $response->assertOk()
            ->assertSee(url('/projects'), false)
            ->assertSee(url('/fr/projects'), false)
            ->assertSee(url("/projects/{$project->slug}"), false)
            ->assertSee(url("/fr/projects/{$project->slug}"), false)
            ->assertSee('xhtml:link', false);
    }

    public function test_sitemap_still_excludes_unpublished_content(): void
    {
        $this->project();
        $this->project(['title' => 'Hidden', 'slug' => 'hidden', 'is_published' => false]);

        $this->get('/sitemap.xml')
            ->assertDontSee('/projects/hidden')
            ->assertDontSee('/fr/projects/hidden');
    }

    /*
    |--------------------------------------------------------------------------
    | The Locales helper
    |--------------------------------------------------------------------------
    */

    public function test_the_default_locale_is_listed_first(): void
    {
        // The switcher renders in this order, so EN sits left of FR.
        $this->assertSame(['en', 'fr'], Locales::all());
    }

    public function test_only_the_non_default_locale_gets_a_prefix(): void
    {
        $this->assertSame('', Locales::prefix('en'));
        $this->assertSame('fr', Locales::prefix('fr'));
    }

    public function test_routes_resolve_in_a_named_locale(): void
    {
        $this->assertSame(url('/about'), Locales::route('studio', [], 'en'));
        $this->assertSame(url('/fr/about'), Locales::route('studio', [], 'fr'));
    }

    public function test_unsupported_locales_are_rejected(): void
    {
        $this->assertTrue(Locales::isSupported('en'));
        $this->assertTrue(Locales::isSupported('fr'));
        $this->assertFalse(Locales::isSupported('de'));
        $this->assertFalse(Locales::isSupported(null));
    }
}
