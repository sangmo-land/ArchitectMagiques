<?php

namespace App\Models;

use App\Models\Concerns\HasTranslations;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Award extends Model
{
    use HasFactory, HasTranslations;

    protected $fillable = [
        'project_id',
        'title',
        'organisation',
        'year',
        'result',
        'description',
        'is_published',
        'sort_order',
        'translations',
    ];

    /**
     * Prize names and awarding bodies are usually proper nouns that stay as
     * they are, but "Winner" / "Shortlisted" always needs translating — and a
     * local prize may well have an official French name. See HasTranslations.
     *
     * @var array<int, string>
     */
    protected array $translatable = [
        'title',
        'organisation',
        'result',
        'description',
    ];

    protected function casts(): array
    {
        return [
            'translations' => 'array',
            'year' => 'integer',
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
