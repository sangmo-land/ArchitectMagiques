<?php

namespace App\Filament\Support;

use App\Support\Locales;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Tabs;
use Filament\Tables\Columns\TextColumn;
use Illuminate\Database\Eloquent\Model;

/**
 * Builds the per-locale editing surface in the admin.
 *
 * Every translatable field is edited as `translations.<locale>.<field>`, which
 * Filament writes straight into the model's `translations` JSON column. The
 * default locale is never given a panel — that is what the ordinary fields
 * already are.
 *
 * Fields are declared once, as a closure taking the locale, so adding a third
 * language means adding it to config/locales.php and nothing else.
 */
class Translations
{
    /**
     * The state path for one translated field.
     */
    public static function path(string $locale, string $attribute): string
    {
        return "translations.{$locale}.{$attribute}";
    }

    /**
     * Locales that get a translation panel — everything but the default.
     *
     * @return array<int, string>
     */
    public static function locales(): array
    {
        return array_values(array_filter(
            Locales::all(),
            fn (string $locale) => $locale !== Locales::default(),
        ));
    }

    /**
     * A collapsed section per non-default locale, for forms built from sections.
     *
     * @param  callable(string): array<int, mixed>  $fields
     * @return array<int, Section>
     */
    public static function sections(callable $fields): array
    {
        return array_map(
            fn (string $locale) => Section::make(static::heading($locale))
                ->description(static::hint())
                ->collapsed()
                ->schema($fields($locale)),
            static::locales(),
        );
    }

    /**
     * A tab per non-default locale, for forms built from tabs.
     *
     * @param  callable(string): array<int, mixed>  $fields
     * @return array<int, Tabs\Tab>
     */
    public static function tabs(callable $fields): array
    {
        return array_map(
            fn (string $locale) => Tabs\Tab::make(static::heading($locale))
                ->schema($fields($locale)),
            static::locales(),
        );
    }

    /**
     * Fields inline, for a repeater item where a nested section would be noise.
     *
     * @param  callable(string): array<int, mixed>  $fields
     * @return array<int, mixed>
     */
    public static function inline(callable $fields): array
    {
        $components = [];

        foreach (static::locales() as $locale) {
            $components = [...$components, ...$fields($locale)];
        }

        return $components;
    }

    /**
     * "How much of this record is translated" badge for a list table.
     *
     * Lets the studio see at a glance which records still need French, which is
     * otherwise invisible until someone browses the public site in that
     * language and finds English staring back.
     */
    public static function column(): TextColumn
    {
        return TextColumn::make('translation_progress')
            ->label(static::heading(static::locales()[0] ?? 'fr'))
            ->badge()
            ->state(function (Model $record): string {
                $locale = static::locales()[0] ?? null;

                if ($locale === null) {
                    return '—';
                }

                $progress = (int) round($record->translationProgress($locale) * 100);

                return match (true) {
                    $progress >= 100 => 'Complete',
                    $progress <= 0 => 'Not started',
                    default => "{$progress}%",
                };
            })
            ->color(fn (string $state): string => match ($state) {
                'Complete' => 'success',
                'Not started' => 'danger',
                default => 'warning',
            })
            ->toggleable();
    }

    private static function heading(string $locale): string
    {
        return Locales::meta($locale)['native'] ?? strtoupper($locale);
    }

    private static function hint(): string
    {
        return 'Leave a field empty to fall back to the default language. '
            .'Partial translations are fine — the site falls back field by field, not page by page.';
    }
}
