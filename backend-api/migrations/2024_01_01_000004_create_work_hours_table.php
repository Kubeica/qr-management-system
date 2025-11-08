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
        Schema::create('work_hours', function (Blueprint $table) {
            $table->id();
            $table->string('number'); // Item number (machine/employee/tool)
            $table->string('name');
            $table->enum('type', ['machine', 'employee', 'tool']);
            $table->decimal('hours', 8, 2);
            $table->decimal('hourly_rate', 10, 2);
            $table->decimal('total_pay', 12, 2);
            $table->date('date');
            $table->string('location')->nullable();
            $table->text('notes')->nullable();
            $table->string('submitted_by');
            $table->timestamps();

            // Indexes for faster queries
            $table->index('number');
            $table->index('date');
            $table->index('type');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('work_hours');
    }
};
