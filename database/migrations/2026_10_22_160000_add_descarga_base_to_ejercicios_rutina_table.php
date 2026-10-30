<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('ejercicios_rutina', function (Blueprint $table) {
            // Valores previos a una descarga, para restaurarlos al terminar.
            $table->unsignedInteger('series_base')->nullable();
            $table->decimal('peso_base', 6, 2)->nullable();
            $table->boolean('en_descarga')->default(false);
        });
    }

    public function down(): void
    {
        Schema::table('ejercicios_rutina', function (Blueprint $table) {
            $table->dropColumn(['series_base', 'peso_base', 'en_descarga']);
        });
    }
};
