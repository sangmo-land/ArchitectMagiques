<?php

namespace App\Models;

use App\Models\Concerns\HasTranslations;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProjectImage extends Model
{
    use HasFactory, HasTranslations;

    protected $fillable = [
        'project_id',
        'path',
        'caption',
        'alt',
        'layout',
        'sort_order',
        'translations',
    ];

    /**
     * Captions are printed under the plate and alt text is read aloud by a
     * screen reader, so both need translating. See HasTranslations.
     *
     * @var array<int, string>
     */
    protected array $translatable = [
        'caption',
        'alt',
    ];

    protected function casts(): array
    {
        return [
            'translations' => 'array',
            'sort_order' => 'integer',
        ];
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }
}
