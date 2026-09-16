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
    Schema::create('permisos_sub_rol', function (Blueprint $table) {
        $table->id();
        $table->foreignId('sub_rol_id')->constrained('sub_roles')->onDelete('cascade');
        $table->string('modulo'); // 'dashboard', 'usuarios', 'catalogo', 'parametros_auditoria', 'roles'
        $table->boolean('ver')->default(false);
        $table->boolean('editar')->default(false);
        $table->timestamps();
    });
}

public function down(): void
{
    Schema::dropIfExists('permisos_sub_rol');
}
};
