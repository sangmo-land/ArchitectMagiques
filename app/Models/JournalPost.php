<?php

namespace App\Models;

use App\Models\Concerns\HasTranslations;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class JournalPost extends Model
{
    use HasFactory, HasTranslations;

    protected $fillable = [
        'team_member_id',
        'translations',
        'title',
        'slug',
        'excerpt',
        'body',
        'cover_image',
        'category',
        'tags',
        'read_minutes',
        'is_featured',
        'is_published',
        'published_at',
        'meta_title',
        'meta_description',
    ];

    /**
     * The whole article translates, headline and body alike. `category` and
     * `tags` are free text the studio picks, so they translate as content
     * rather than through a lang file. See HasTranslations.
     *
     * @var array<int, string>
     */
    protected array $translatable = [
        'title',
        'excerpt',
        'body',
        'category',
        'tags',
        'meta_title',
        'meta_description',
    ];

    protected function casts(): array
    {
        return [
            'translations' => 'array',
            'tags' => 'array',
            'is_featured' => 'boolean',
            'is_published' => 'boolean',
            'published_at' => 'datetime',
            'read_minutes' => 'integer',
        ];
    }

    public function getRouteKeyName(): string
    {
        return 'slug';
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(TeamMember::class, 'team_member_id');
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('is_published', true)
            ->where(function (Builder $q) {
                $q->whereNull('published_at')->orWhere('published_at', '<=', now());
            });
    }
}
