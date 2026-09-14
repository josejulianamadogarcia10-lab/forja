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
        $table->integer('racha_actual')->default(0);
        $table->enum('racha_tipo', ['avanzo', 'no_avanzo'])->nullable();
    });
}

public function down(): void
{
    Schema::table('ejercicios_rutina', function (Blueprint $table) {
        $table->dropColumn(['racha_actual', 'racha_tipo']);
    });
}
};
