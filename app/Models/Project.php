<?php

namespace App\Models;

use App\Models\Concerns\HasTranslations;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Project extends Model
{
    use HasFactory, HasTranslations;

    protected $fillable = [
        'category_id',
        'translations',
        'title',
        'slug',
        'subtitle',
        'client',
        'location',
        'city',
        'country',
        'year',
        'status',
        'area_sqm',
        'typology',
        'latitude',
        'longitude',
        'excerpt',
        'description',
        'brief',
        'approach',
        'cover_image',
        'hero_image',
        'credits',
        'facts',
        'is_featured',
        'is_published',
        'published_at',
        'sort_order',
        'meta_title',
        'meta_description',
    ];

    /**
     * Fields the studio can override per locale. Slugs, dates, coordinates and
     * proper nouns (client, city, country) stay language-neutral — as does the
     * project title, which is already French and is the building's name rather
     * than a description of it.
     *
     * @var array<int, string>
     */
    protected array $translatable = [
        'subtitle',
        'excerpt',
        'description',
        'brief',
        'approach',
        'typology',
        'credits',
        'facts',
        'meta_title',
        'meta_description',
    ];

    protected function casts(): array
    {
        return [
            'translations' => 'array',
            'credits' => 'array',
            'facts' => 'array',
            'is_featured' => 'boolean',
            'is_published' => 'boolean',
            'published_at' => 'datetime',
            'year' => 'integer',
            'area_sqm' => 'integer',
            'sort_order' => 'integer',
            'latitude' => 'decimal:7',
            'longitude' => 'decimal:7',
        ];
    }

    public function getRouteKeyName(): string
    {
        return 'slug';
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function images(): HasMany
    {
        return $this->hasMany(ProjectImage::class)->orderBy('sort_order');
    }

    public function awards(): HasMany
    {
        return $this->hasMany(Award::class);
    }

    public function testimonials(): HasMany
    {
        return $this->hasMany(Testimonial::class);
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('is_published', true)
            ->where(function (Builder $q) {
                $q->whereNull('published_at')->orWhere('published_at', '<=', now());
            });
    }

    public function scopeFeatured(Builder $query): Builder
    {
        return $query->where('is_featured', true);
    }

    /**
     * The studio orders its portfolio manually first, then by recency.
     */
    public function scopeOrdered(Builder $query): Builder
    {
        return $query->orderBy('sort_order')
            ->orderByDesc('year')
            ->orderByDesc('id');
    }

    /**
     * Status is a fixed vocabulary, so its label is a translation key rather
     * than editable content — see lang/{locale}/site.php.
     */
    public function getStatusLabelAttribute(): string
    {
        $status = in_array($this->status, ['concept', 'in_progress', 'completed'], true)
            ? $this->status
            : 'completed';

        return __("site.project_status.{$status}");
    }
}
