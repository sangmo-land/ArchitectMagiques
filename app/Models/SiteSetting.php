<?php

namespace App\Models;

use App\Models\Concerns\HasTranslations;
use App\Support\Locales;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

class SiteSetting extends Model
{
    use HasTranslations;

    protected $guarded = [];

    /**
     * The studio's name, address, phone and email read the same in every
     * language; the prose around them does not. See HasTranslations.
     *
     * @var array<int, string>
     */
    protected array $translatable = [
        'tagline',
        'manifesto',
        'about',
        'opening_hours',
        'stats',
        'meta_title',
        'meta_description',
    ];

    protected static function booted(): void
    {
        // Settings are shared with every Inertia response from cache, so the
        // cache has to drop the moment the studio saves a change. The cache is
        // keyed per locale, so every locale's copy has to go.
        static::saved(fn () => static::forgetCache());
    }

    /**
     * Drops every cached projection of these settings, in every locale — the
     * shared Inertia prop and the JSON-LD organisation node.
     */
    public static function forgetCache(): void
    {
        foreach (Locales::all() as $locale) {
            Cache::forget("site.settings.{$locale}");
            Cache::forget("site.schema.{$locale}");
        }
    }

    protected function casts(): array
    {
        return [
            'translations' => 'array',
            'stats' => 'array',
        ];
    }

    /**
     * The settings table always holds exactly one row; create it on demand so
     * a fresh install never has to deal with a missing record.
     */
    public static function current(): self
    {
        return static::firstOrCreate(['id' => 1], [
            'studio_name' => 'Rock Entreprise and Partners',
        ]);
    }
}
