<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * The studio publishes two numbers. They cannot share the `phone` column:
 * every render site wraps that value in a single `tel:` link with whitespace
 * stripped, so "690 26 28 13 / 679 20 96 26" would dial one impossible number.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('site_settings', function (Blueprint $table) {
            $table->string('phone_secondary')->nullable()->after('phone');
        });
    }

    public function down(): void
    {
        Schema::table('site_settings', function (Blueprint $table) {
            $table->dropColumn('phone_secondary');
        });
    }
};
