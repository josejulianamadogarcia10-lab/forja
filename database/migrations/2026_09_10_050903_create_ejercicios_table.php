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
        Schema::create('ejercicios', function (Blueprint $table) {
    $table->id();
    $table->string('nombre');
    $table->string('grupo_muscular');
    $table->foreignId('patron_movimiento_id')->constrained('patrones_movimiento');
    $table->foreignId('tipo_equipo_id')->constrained('tipos_equipo');
    $table->foreignId('musculo_principal_id')->constrained('taxonomia_musculos');
    $table->string('complejidad'); // se calcula/autocompleta desde tipo_equipo, no editable manual
    $table->timestamps();
});
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('ejercicios');
    }
};
