<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Single-row table: everything the studio can edit that isn't a
        // repeatable content entity.
        Schema::create('site_settings', function (Blueprint $table) {
            $table->id();

            $table->string('studio_name')->default('Rock Entreprise and Partners');
            $table->string('tagline')->nullable();
            $table->text('manifesto')->nullable();
            $table->longText('about')->nullable();
            $table->string('founded_year')->nullable();

            $table->string('email')->nullable();
            $table->string('phone')->nullable();
            $table->text('address')->nullable();
            $table->string('city')->nullable();
            $table->string('country')->nullable();
            $table->string('opening_hours')->nullable();

            $table->string('instagram_url')->nullable();
            $table->string('linkedin_url')->nullable();
            $table->string('pinterest_url')->nullable();
            $table->string('behance_url')->nullable();

            $table->json('stats')->nullable(); // e.g. projects delivered, awards, years

            $table->string('meta_title')->nullable();
            $table->text('meta_description')->nullable();
            $table->string('og_image')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('site_settings');
    }
};
