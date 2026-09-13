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
    Schema::create('series', function (Blueprint $table) {
        $table->id();
        $table->foreignId('sesion_id')->constrained('sesiones')->onDelete('cascade');
        $table->foreignId('ejercicio_rutina_id')->constrained('ejercicios_rutina');
        $table->integer('numero_serie'); // 1, 2, 3...
        $table->decimal('peso_kg', 6, 2)->nullable(); // siempre canónico en kg, sin redondear
        $table->integer('reps_sugeridas');
        $table->integer('reps_reales')->nullable();
        $table->integer('rpe')->nullable();
        $table->boolean('completada')->default(false);
        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('series');
    }
};
