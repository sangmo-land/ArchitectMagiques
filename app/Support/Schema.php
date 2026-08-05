<?php

namespace App\Support;

use App\Models\SiteSetting;
use Illuminate\Support\Facades\Cache;

/**
 * Builds the JSON-LD graph rendered into every page's head.
 *
 * Structured data is what lets a search engine show the studio as an
 * organisation with an address and a phone number rather than as ten unrelated
 * pages, and what makes a journal post eligible to appear as an article rather
 * than a blue link.
 *
 * It is assembled from the Inertia props that are already on the page — `seo`,
 * `project`, `post`, `settings` — so nothing has to be duplicated into a new
 * prop and shipped to the browser twice. Everything here is server-rendered,
 * for the same reason the meta tags are: there is no SSR process, and a crawler
 * that does not run JavaScript still has to see it.
 */
class Schema
{
    /**
     * The complete `@graph` for a page, or null when there is nothing to say.
     *
     * @param  array<string, mixed>  $page  The Inertia page array from the view.
     * @return array<string, mixed>|null
     */
    public static function forPage(array $page): ?array
    {
        $props = $page['props'] ?? [];
        $component = $page['component'] ?? '';

        // An error page describes nothing; claiming otherwise would be a lie to
        // a crawler that is already being told the page does not exist.
        if ($component === 'Error') {
            return null;
        }

        $graph = array_values(array_filter([
            static::organisation(),
            static::website(),
            static::breadcrumbs($component, $props),
            static::primaryEntity($component, $props),
        ]));

        return $graph === [] ? null : [
            '@context' => 'https://schema.org',
            '@graph' => $graph,
        ];
    }

    /**
     * The studio itself. Present on every page, and the node everything else
     * points at as publisher or author.
     *
     * @return array<string, mixed>
     */
    public static function organisation(): array
    {
        $settings = static::settings();

        return array_filter([
            '@type' => 'ArchitecturalService',
            '@id' => url('/').'#studio',
            'name' => $settings['studio_name'] ?? config('app.name'),
            'url' => url('/'),
            'description' => $settings['manifesto'] ?? null,
            'slogan' => $settings['tagline'] ?? null,
            'email' => $settings['email'] ?? null,
            // schema.org takes a repeated telephone as a list; a single string
            // holding both would be parsed as one unreachable number.
            'telephone' => array_values(array_filter([
                $settings['phone'] ?? null,
                $settings['phone_secondary'] ?? null,
            ])) ?: null,
            'foundingDate' => $settings['founded_year'] ?? null,
            'taxID' => $settings['tax_number'] ?? null,
            'identifier' => $settings['registration_number'] ?? null,
            'image' => $settings['og_image'] ? asset('storage/'.$settings['og_image']) : null,
            'logo' => url('/favicon.svg'),
            'address' => array_filter([
                '@type' => 'PostalAddress',
                'streetAddress' => $settings['address'] ?? null,
                'addressLocality' => $settings['city'] ?? null,
                'addressCountry' => $settings['country'] ?? null,
            ]),
            'sameAs' => array_values(array_filter([
                $settings['facebook_url'] ?? null,
                $settings['instagram_url'] ?? null,
                $settings['linkedin_url'] ?? null,
                $settings['pinterest_url'] ?? null,
                $settings['behance_url'] ?? null,
            ])),
            // Tells a crawler which languages the practice actually answers in.
            'availableLanguage' => array_map(
                fn (string $locale) => Locales::meta($locale)['name'] ?? $locale,
                Locales::all(),
            ),
        ], fn ($value) => $value !== null && $value !== [] && $value !== '');
    }

    /**
     * @return array<string, mixed>
     */
    private static function website(): array
    {
        $settings = static::settings();

        return [
            '@type' => 'WebSite',
            '@id' => url('/').'#website',
            'url' => Locales::route('home'),
            'name' => $settings['studio_name'] ?? config('app.name'),
            'inLanguage' => Locales::meta()['html'] ?? Locales::current(),
            'publisher' => ['@id' => url('/').'#studio'],
        ];
    }

    /**
     * The trail to the current page. Search engines render this as the path
     * under the result, which is worth more than the URL on deep pages.
     *
     * @param  array<string, mixed>  $props
     * @return array<string, mixed>|null
     */
    private static function breadcrumbs(string $component, array $props): ?array
    {
        $trail = [[__('site.seo.home.title'), Locales::route('home')]];

        $trail[] = match ($component) {
            'Projects/Index', 'Projects/Show' => [__('site.seo.projects.title'), Locales::route('projects.index')],
            'Journal/Index', 'Journal/Show' => [__('site.seo.journal.title'), Locales::route('journal.index')],
            'Studio' => [__('site.seo.studio.title'), Locales::route('studio')],
            'Services' => [__('site.seo.services.title'), Locales::route('services.index')],
            'Contact' => [__('site.seo.contact.title'), Locales::route('contact.create')],
            default => null,
        };

        $trail = array_values(array_filter($trail));

        // A detail page adds itself as the leaf.
        if ($component === 'Projects/Show' && isset($props['project']['slug'])) {
            $trail[] = [
                $props['project']['title'] ?? '',
                Locales::route('projects.show', [$props['project']['slug']]),
            ];
        }

        if ($component === 'Journal/Show' && isset($props['post']['slug'])) {
            $trail[] = [
                $props['post']['title'] ?? '',
                Locales::route('journal.show', [$props['post']['slug']]),
            ];
        }

        // A single crumb is just the home page pointing at itself.
        if (count($trail) < 2) {
            return null;
        }

        return [
            '@type' => 'BreadcrumbList',
            'itemListElement' => array_map(fn (int $i, array $crumb) => [
                '@type' => 'ListItem',
                'position' => $i + 1,
                'name' => $crumb[0],
                'item' => $crumb[1],
            ], array_keys($trail), $trail),
        ];
    }

    /**
     * What this particular page is about.
     *
     * @param  array<string, mixed>  $props
     * @return array<string, mixed>|null
     */
    private static function primaryEntity(string $component, array $props): ?array
    {
        return match ($component) {
            'Journal/Show' => static::article($props),
            'Projects/Show' => static::project($props),
            default => null,
        };
    }

    /**
     * @param  array<string, mixed>  $props
     * @return array<string, mixed>|null
     */
    private static function article(array $props): ?array
    {
        $post = $props['post'] ?? null;

        if (! is_array($post)) {
            return null;
        }

        return array_filter([
            '@type' => 'Article',
            'headline' => $post['title'] ?? null,
            'description' => $post['excerpt'] ?? null,
            'datePublished' => $post['published_at'] ?? null,
            'inLanguage' => Locales::meta()['html'] ?? Locales::current(),
            'image' => isset($post['cover_image']) && $post['cover_image']
                ? asset('storage/'.$post['cover_image'])
                : null,
            'keywords' => ! empty($post['tags']) ? implode(', ', $post['tags']) : null,
            'author' => isset($post['author']['name'])
                ? ['@type' => 'Person', 'name' => $post['author']['name']]
                : ['@id' => url('/').'#studio'],
            'publisher' => ['@id' => url('/').'#studio'],
            'isPartOf' => ['@id' => url('/').'#website'],
        ], fn ($value) => $value !== null && $value !== '');
    }

    /**
     * A built project. `CreativeWork` rather than `Article`: it is a piece of
     * work the studio made, not a piece of writing about one.
     *
     * @param  array<string, mixed>  $props
     * @return array<string, mixed>|null
     */
    private static function project(array $props): ?array
    {
        $project = $props['project'] ?? null;

        if (! is_array($project)) {
            return null;
        }

        return array_filter([
            '@type' => 'CreativeWork',
            'name' => $project['title'] ?? null,
            'headline' => $project['subtitle'] ?? null,
            'description' => $project['excerpt'] ?? null,
            'inLanguage' => Locales::meta()['html'] ?? Locales::current(),
            'dateCreated' => isset($project['year']) ? (string) $project['year'] : null,
            'genre' => $project['typology'] ?? null,
            'image' => isset($project['cover_image']) && $project['cover_image']
                ? asset('storage/'.$project['cover_image'])
                : null,
            'creator' => ['@id' => url('/').'#studio'],
            'locationCreated' => array_filter([
                '@type' => 'Place',
                'name' => implode(', ', array_filter([
                    $project['city'] ?? null,
                    $project['country'] ?? null,
                ])) ?: null,
            ]),
            'isPartOf' => ['@id' => url('/').'#website'],
        ], fn ($value) => $value !== null && $value !== '' && $value !== ['@type' => 'Place']);
    }

    /**
     * Settings, cached per locale on the same schedule as the shared Inertia
     * prop — the studio's details are read on every single page render.
     *
     * @return array<string, mixed>
     */
    private static function settings(): array
    {
        return Cache::remember(
            'site.schema.'.Locales::current(),
            now()->addHour(),
            function () {
                $settings = SiteSetting::current();

                return [
                    'studio_name' => $settings->studio_name,
                    'email' => $settings->email,
                    'phone' => $settings->phone,
                    'phone_secondary' => $settings->phone_secondary,
                    'address' => $settings->address,
                    'city' => $settings->city,
                    'country' => $settings->country,
                    'founded_year' => $settings->founded_year,
                    'registration_number' => $settings->registration_number,
                    'tax_number' => $settings->tax_number,
                    'og_image' => $settings->og_image,
                    'facebook_url' => $settings->facebook_url,
                    'instagram_url' => $settings->instagram_url,
                    'linkedin_url' => $settings->linkedin_url,
                    'pinterest_url' => $settings->pinterest_url,
                    'behance_url' => $settings->behance_url,
                    'tagline' => $settings->tr('tagline'),
                    'manifesto' => $settings->tr('manifesto'),
                ];
            },
        );
    }
}
