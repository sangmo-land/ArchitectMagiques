<?php

namespace App\Models;

use App\Models\Concerns\HasTranslations;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Service extends Model
{
    use HasFactory, HasTranslations;

    protected $fillable = [
        'title',
        'slug',
        'number',
        'summary',
        'description',
        'deliverables',
        'image',
        'is_published',
        'sort_order',
        'translations',
    ];

    /**
     * `number` is editorial numbering ("01"), not language. `deliverables` is a
     * list of strings and is translated wholesale. See HasTranslations.
     *
     * @var array<int, string>
     */
    protected array $translatable = [
        'title',
        'summary',
        'description',
        'deliverables',
    ];

    protected function casts(): array
    {
        return [
            'translations' => 'array',
            'deliverables' => 'array',
            'is_published' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    public function getRouteKeyName(): string
    {
        return 'slug';
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('is_published', true);
    }
}
