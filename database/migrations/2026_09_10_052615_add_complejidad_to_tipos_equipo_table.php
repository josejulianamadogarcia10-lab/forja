<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
  public function up(): void
{
    Schema::table('tipos_equipo', function (Blueprint $table) {
        $table->enum('complejidad', ['libre', 'maquina_guiada', 'peso_corporal']);
    });
}

public function down(): void
{
    Schema::table('tipos_equipo', function (Blueprint $table) {
        $table->dropColumn('complejidad');
    });
}
};
