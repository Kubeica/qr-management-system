<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('tipper_loads', function (Blueprint $table) {
            $table->id();
            $table->string('tipper_number');
            $table->string('tipper_name');
            $table->string('load_type'); // e.g., "quarry", "debris", etc.
            $table->decimal('quantity', 10, 2); // Number of loads
            $table->string('unit')->default('loads');
            $table->string('origin')->nullable();
            $table->string('destination')->nullable();
            $table->decimal('price_per_load', 10, 2);
            $table->decimal('total_cost', 12, 2);
            $table->date('date');
            $table->text('notes')->nullable();
            $table->string('submitted_by');
            $table->timestamps();

            // Indexes for faster queries
            $table->index('tipper_number');
            $table->index('date');
            $table->index('load_type');
            $table->index('origin');
            $table->index('destination');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tipper_loads');
    }
};
