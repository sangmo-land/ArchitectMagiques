<?php

namespace App\Models;

use App\Models\Concerns\HasTranslations;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Testimonial extends Model
{
    use HasFactory, HasTranslations;

    protected $fillable = [
        'project_id',
        'quote',
        'author',
        'author_role',
        'author_company',
        'is_published',
        'sort_order',
        'translations',
    ];

    /**
     * A quotation is someone's actual words, so translating it is an editorial
     * decision — the field is offered, and leaving it empty legitimately means
     * "quote them as they spoke". The author's name never translates.
     * See HasTranslations.
     *
     * @var array<int, string>
     */
    protected array $translatable = [
        'quote',
        'author_role',
        'author_company',
    ];

    protected function casts(): array
    {
        return [
            'translations' => 'array',
            'is_published' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('is_published', true);
    }
}
