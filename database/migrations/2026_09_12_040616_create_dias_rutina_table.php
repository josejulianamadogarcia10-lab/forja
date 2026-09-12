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
    Schema::create('dias_rutina', function (Blueprint $table) {
        $table->id();
        $table->foreignId('rutina_id')->constrained()->onDelete('cascade');
        $table->string('nombre'); // "Full body", "Push", "Pull", "Legs"
        $table->integer('orden');
        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('dias_rutina');
    }
};
