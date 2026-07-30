<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('projects', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->nullable()->constrained()->nullOnDelete();

            $table->string('title');
            $table->string('slug')->unique();
            $table->string('subtitle')->nullable();

            // Fact sheet — the metadata an architecture practice publishes per project
            $table->string('client')->nullable();
            $table->string('location')->nullable();
            $table->string('city')->nullable();
            $table->string('country')->nullable();
            $table->year('year')->nullable();
            $table->string('status')->default('completed'); // concept | in_progress | completed
            $table->unsignedInteger('area_sqm')->nullable();
            $table->string('typology')->nullable();
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();

            // Narrative
            $table->text('excerpt')->nullable();
            $table->longText('description')->nullable();
            $table->longText('brief')->nullable();
            $table->longText('approach')->nullable();

            // Media
            $table->string('cover_image')->nullable();
            $table->string('hero_image')->nullable();

            // Credits + collaborators, stored as structured lists
            $table->json('credits')->nullable();
            $table->json('facts')->nullable();

            // Publication
            $table->boolean('is_featured')->default(false);
            $table->boolean('is_published')->default(false);
            $table->timestamp('published_at')->nullable();
            $table->unsignedInteger('sort_order')->default(0);

            // SEO
            $table->string('meta_title')->nullable();
            $table->text('meta_description')->nullable();

            $table->timestamps();

            $table->index(['is_published', 'published_at']);
            $table->index(['is_featured', 'sort_order']);
            $table->index('year');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('projects');
    }
};
