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
    Schema::table('users', function (Blueprint $table) {
        $table->dropForeign(['sub_rol_id']);
        $table->dropColumn('sub_rol_id');
    });

    Schema::dropIfExists('permisos_sub_rol');
    Schema::dropIfExists('sub_roles');
}

public function down(): void
{
    // No se reconstruye — este rediseño reemplaza por completo
    // el enfoque de sub-roles reusables.
    Schema::create('sub_roles', function (Blueprint $table) {
        $table->id();
        $table->string('nombre')->unique();
        $table->timestamps();
    });

    Schema::create('permisos_sub_rol', function (Blueprint $table) {
        $table->id();
        $table->foreignId('sub_rol_id')->constrained('sub_roles')->onDelete('cascade');
        $table->string('modulo');
        $table->boolean('ver')->default(false);
        $table->boolean('editar')->default(false);
        $table->timestamps();
    });

    Schema::table('users', function (Blueprint $table) {
        $table->foreignId('sub_rol_id')->nullable()->constrained('sub_roles')->onDelete('set null');
    });
}
};
