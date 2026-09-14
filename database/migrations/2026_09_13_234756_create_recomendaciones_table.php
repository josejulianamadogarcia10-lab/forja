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
    Schema::create('recomendaciones', function (Blueprint $table) {
        $table->id();
        $table->foreignId('ejercicio_rutina_id')->constrained('ejercicios_rutina')->onDelete('cascade');
        $table->enum('regla', ['fatiga', 'sobrecarga', 'estancamiento', 'progresion_positiva']);
        $table->enum('estado', ['pendiente', 'aplicada', 'pospuesta'])->default('pendiente');
        $table->integer('bloque_generada');
        $table->text('explicacion');
        $table->timestamp('aplicada_hasta_bloque')->nullable(); // controla la duración de 1 bloque
        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('recomendaciones');
    }
};
