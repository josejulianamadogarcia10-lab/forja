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
      Schema::create('taxonomia_musculos', function (Blueprint $table) {
    $table->id();
    $table->string('nombre')->unique();
    $table->enum('tamano', ['grande', 'mediano', 'pequeno']);
    $table->timestamps();
});
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('taxonomia_musculos');
    }
};
