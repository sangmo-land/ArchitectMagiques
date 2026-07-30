<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Adds per-locale overrides for editorial content.
 *
 * The existing columns stay authoritative for the default locale, so nothing
 * needs backfilling and every published URL, index and slug-uniqueness
 * constraint keeps working untouched. A translation is a nested override:
 *
 *   {"fr": {"title": "Halle de Mokolo", "excerpt": "Une halle de marché…"}}
 *
 * Anything missing or blank falls back to the base column, which means the
 * French site is never empty — it degrades to the original language per field
 * rather than per page. See App\Models\Concerns\HasTranslations.
 */
return new class extends Migration
{
    /**
     * Every table holding copy a visitor reads. Inquiries are excluded: they
     * are written by visitors, not authored by the studio.
     *
     * @var array<int, string>
     */
    private array $tables = [
        'projects',
        'project_images',
        'categories',
        'services',
        'team_members',
        'journal_posts',
        'awards',
        'testimonials',
        'site_settings',
    ];

    public function up(): void
    {
        foreach ($this->tables as $table) {
            Schema::table($table, function (Blueprint $blueprint) {
                $blueprint->json('translations')->nullable();
            });
        }
    }

    public function down(): void
    {
        foreach ($this->tables as $table) {
            Schema::table($table, function (Blueprint $blueprint) {
                $blueprint->dropColumn('translations');
            });
        }
    }
};
