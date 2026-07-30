<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('inquiries', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email');
            $table->string('phone')->nullable();
            $table->string('company')->nullable();
            $table->string('project_type')->nullable();
            $table->string('budget_range')->nullable();
            $table->string('location')->nullable();
            $table->text('message');

            $table->string('status')->default('new'); // new | read | replied | archived
            $table->text('internal_notes')->nullable();
            $table->timestamp('replied_at')->nullable();

            // Light provenance for spam triage
            $table->string('ip_address', 45)->nullable();
            $table->string('referrer')->nullable();

            $table->timestamps();

            $table->index(['status', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('inquiries');
    }
};
