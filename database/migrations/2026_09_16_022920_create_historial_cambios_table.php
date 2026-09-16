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
    Schema::create('historial_cambios', function (Blueprint $table) {
        $table->id();
        $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
        $table->string('accion'); // ej: "Editó parámetro", "Cambió tamaño de músculo"
        $table->string('detalle');
        $table->string('valor_anterior')->nullable();
        $table->string('valor_nuevo')->nullable();
        $table->timestamps();
    });
}

public function down(): void
{
    Schema::dropIfExists('historial_cambios');
}
};
