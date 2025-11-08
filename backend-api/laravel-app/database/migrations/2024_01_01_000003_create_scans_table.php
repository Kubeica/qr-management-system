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
        Schema::create('scans', function (Blueprint $table) {
            $table->id();
            $table->string('item_number');
            $table->string('item_name');
            $table->enum('item_type', ['machine', 'employee', 'tool', 'tipper']);
            $table->enum('action', ['check-in', 'check-out'])->default('check-in');
            $table->timestamp('timestamp');
            $table->string('location')->nullable();
            $table->text('note')->nullable();
            $table->string('submitted_by');
            $table->timestamps();

            // Foreign key (optional)
            // $table->foreign('item_number')->references('number')->on('items')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('scans');
    }
};
