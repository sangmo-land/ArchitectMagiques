<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * The Cameroonian trade-register (NRCCM) and taxpayer (NUI) numbers, which
 * carry the same identifying weight here that a company number does elsewhere
 * and belong in the footer's fine print. Both are language-neutral.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('site_settings', function (Blueprint $table) {
            $table->string('registration_number')->nullable()->after('opening_hours');
            $table->string('tax_number')->nullable()->after('registration_number');
        });
    }

    public function down(): void
    {
        Schema::table('site_settings', function (Blueprint $table) {
            $table->dropColumn(['registration_number', 'tax_number']);
        });
    }
};
