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
    Schema::create('configuraciones_rutina', function (Blueprint $table) {
        $table->id();
        $table->foreignId('user_id')->constrained()->onDelete('cascade');
        $table->enum('objetivo', ['hipertrofia', 'fuerza', 'resistencia']);
        $table->enum('nivel_experiencia', ['principiante', 'intermedio', 'avanzado']);
        $table->integer('frecuencia_semanal');
        $table->string('unidad_peso_preferida')->default('kg');
        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('configuraciones_rutina');
    }
};
