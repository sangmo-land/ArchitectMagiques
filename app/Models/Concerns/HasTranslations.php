<?php

namespace App\Models\Concerns;

use App\Support\Locales;

/**
 * Per-locale overrides for a model's editorial fields.
 *
 * Resolution is explicit — `$project->tr('title')` rather than a transparent
 * override of `title`. Two reasons: the site controllers already build explicit
 * payload arrays, so there is a natural seam; and the admin panel must always
 * edit the *stored* value, which a magic accessor would quietly translate out
 * from under whoever is editing it.
 *
 * Blank overrides fall through to the base column, so a half-translated record
 * renders as a mix rather than as a page of gaps.
 *
 * Models declare their translatable fields with:
 *
 *     protected array $translatable = ['title', 'excerpt'];
 */
trait HasTranslations
{
    /**
     * Fields on this model that can carry a per-locale override.
     *
     * @return array<int, string>
     */
    public function translatableAttributes(): array
    {
        return $this->translatable ?? [];
    }

    /**
     * The value of an attribute in a locale, falling back to the stored column.
     */
    public function tr(string $attribute, ?string $locale = null): mixed
    {
        $base = $this->getAttribute($attribute);

        $locale ??= Locales::current();

        if ($locale === Locales::default() || ! in_array($attribute, $this->translatableAttributes(), true)) {
            return $base;
        }

        $override = data_get($this->translations, "{$locale}.{$attribute}");

        // filled() rather than isset(): the admin saves empty strings for
        // fields it renders but nobody filled in.
        return filled($override) ? $override : $base;
    }

    /**
     * Several attributes at once, keyed as they should appear in a payload.
     *
     * @param  array<int, string>  $attributes
     * @return array<string, mixed>
     */
    public function trAll(array $attributes, ?string $locale = null): array
    {
        $translated = [];

        foreach ($attributes as $attribute) {
            $translated[$attribute] = $this->tr($attribute, $locale);
        }

        return $translated;
    }

    /**
     * How complete a locale's translation is, 0–1.
     *
     * Drives the "Translated" badge in the admin lists, so the studio can see
     * at a glance which records still need French.
     */
    public function translationProgress(?string $locale = null): float
    {
        $locale ??= Locales::current();

        if ($locale === Locales::default()) {
            return 1.0;
        }

        // Only fields that actually hold content count towards the total — a
        // project with no `brief` is not "missing" its French brief.
        $expected = array_filter(
            $this->translatableAttributes(),
            fn (string $attribute) => filled($this->getAttribute($attribute)),
        );

        if ($expected === []) {
            return 1.0;
        }

        $done = array_filter(
            $expected,
            fn (string $attribute) => filled(data_get($this->translations, "{$locale}.{$attribute}")),
        );

        return count($done) / count($expected);
    }
}
