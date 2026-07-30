<?php

namespace App\Models;

use App\Models\Concerns\HasTranslations;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TeamMember extends Model
{
    use HasFactory, HasTranslations;

    protected $fillable = [
        'name',
        'slug',
        'role',
        'bio',
        'photo',
        'email',
        'linkedin_url',
        'qualifications',
        'is_published',
        'sort_order',
        'translations',
    ];

    /**
     * A person's name is not translated. Their job title and biography are.
     * See HasTranslations.
     *
     * @var array<int, string>
     */
    protected array $translatable = [
        'role',
        'bio',
        'qualifications',
    ];

    protected function casts(): array
    {
        return [
            'translations' => 'array',
            'qualifications' => 'array',
            'is_published' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    public function getRouteKeyName(): string
    {
        return 'slug';
    }

    public function journalPosts(): HasMany
    {
        return $this->hasMany(JournalPost::class);
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('is_published', true);
    }
}
