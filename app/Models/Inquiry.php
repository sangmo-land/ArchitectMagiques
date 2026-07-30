<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Inquiry extends Model
{
    use HasFactory;

    /**
     * The contact form's fixed vocabularies.
     *
     * Stored as stable keys, never as display text: the visitor picks from a
     * translated list but the studio needs "new_build" to mean the same thing
     * whichever language the enquiry arrived in. Labels live in
     * lang/{locale}/site.php.
     *
     * These used to be spelled out in both ContactController and
     * StoreInquiryRequest, which meant a new option had to be added twice.
     * This is now the single source — the form, the validator and the admin all
     * read it from here.
     *
     * @var array<int, string>
     */
    public const PROJECT_TYPES = [
        'new_build',
        'extension',
        'renovation',
        'interiors',
        'masterplan',
        'other',
    ];

    /** @var array<int, string> */
    public const BUDGET_RANGES = [
        'under_50m',
        '50m_150m',
        '150m_500m',
        'over_500m',
        'undefined',
    ];

    protected $table = 'inquiries';

    protected $fillable = [
        'name',
        'email',
        'phone',
        'company',
        'project_type',
        'budget_range',
        'location',
        'message',
        'status',
        'internal_notes',
        'replied_at',
        'ip_address',
        'referrer',
    ];

    protected function casts(): array
    {
        return [
            'replied_at' => 'datetime',
        ];
    }

    public function scopeUnread(Builder $query): Builder
    {
        return $query->where('status', 'new');
    }

    /**
     * Project types as key => label in the active locale, for a select field.
     *
     * @return array<string, string>
     */
    public static function projectTypeOptions(): array
    {
        return static::options(self::PROJECT_TYPES, 'project_types');
    }

    /**
     * Budget bands as key => label in the active locale.
     *
     * @return array<string, string>
     */
    public static function budgetRangeOptions(): array
    {
        return static::options(self::BUDGET_RANGES, 'budget_ranges');
    }

    /**
     * Renders a stored key for display, in the active locale.
     *
     * Falls back to the raw value so enquiries captured before the options
     * became keys still read sensibly in the admin instead of showing a blank.
     */
    public static function label(?string $value, string $group): ?string
    {
        if (blank($value)) {
            return null;
        }

        $key = "site.{$group}.{$value}";
        $label = __($key);

        return $label === $key ? $value : $label;
    }

    /**
     * @param  array<int, string>  $keys
     * @return array<string, string>
     */
    private static function options(array $keys, string $group): array
    {
        return array_combine(
            $keys,
            array_map(fn (string $key) => __("site.{$group}.{$key}"), $keys),
        );
    }
}
