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
    Schema::table('recomendaciones', function (Blueprint $table) {
        $table->integer('aplicada_hasta_bloque')->nullable()->change();
    });
}

public function down(): void
{
    Schema::table('recomendaciones', function (Blueprint $table) {
        $table->timestamp('aplicada_hasta_bloque')->nullable()->change();
    });
}
};
