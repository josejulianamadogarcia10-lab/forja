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
    Schema::create('permisos_usuario', function (Blueprint $table) {
        $table->id();
        $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
        $table->string('modulo');
        $table->boolean('ver')->default(false);
        $table->boolean('editar')->default(false);
        $table->timestamps();
    });
}

public function down(): void
{
    Schema::dropIfExists('permisos_usuario');
}
};
