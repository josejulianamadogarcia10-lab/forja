<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private const GRUPOS = ['Pecho', 'Hombro', 'Espalda', 'Brazo', 'Pierna'];

    public function up(): void
    {
        Schema::table('taxonomia_musculos', function (Blueprint $table) {
            // Nullable: los músculos existentes se completan abajo o a mano en la pantalla de Taxonomía.
            $table->string('grupo_muscular')->nullable()->after('tamano');
        });

        // Respeta lo ya cargado: si todos los ejercicios de un músculo comparten un mismo grupo válido,
        // ese grupo pasa al músculo. Si hay mezcla o ningún ejercicio, queda sin asignar.
        foreach (DB::table('taxonomia_musculos')->get() as $musculo) {
            $grupos = DB::table('ejercicios')
                ->where('musculo_principal_id', $musculo->id)
                ->distinct()
                ->pluck('grupo_muscular');

            if ($grupos->count() === 1 && in_array($grupos->first(), self::GRUPOS, true)) {
                DB::table('taxonomia_musculos')->where('id', $musculo->id)->update(['grupo_muscular' => $grupos->first()]);
            }
        }
    }

    public function down(): void
    {
        Schema::table('taxonomia_musculos', function (Blueprint $table) {
            $table->dropColumn('grupo_muscular');
        });
    }
};
