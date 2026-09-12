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
    Schema::create('ejercicios_rutina', function (Blueprint $table) {
        $table->id();
       $table->foreignId('dia_rutina_id')->constrained('dias_rutina')->onDelete('cascade');
        $table->foreignId('ejercicio_id')->constrained();
        $table->integer('series');
        $table->integer('reps_objetivo');
        $table->decimal('peso_actual_kg', 6, 2)->nullable();
        $table->enum('fase_progresion', ['reps', 'peso'])->default('reps');
        $table->boolean('avanzo_ultima_vez')->nullable();
        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('ejercicios_rutina');
    }
};
