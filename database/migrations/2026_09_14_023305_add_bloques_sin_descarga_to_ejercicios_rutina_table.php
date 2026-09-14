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
    Schema::table('ejercicios_rutina', function (Blueprint $table) {
        $table->integer('bloques_sin_descarga')->default(0);
    });
}

public function down(): void
{
    Schema::table('ejercicios_rutina', function (Blueprint $table) {
        $table->dropColumn('bloques_sin_descarga');
    });
}
};
