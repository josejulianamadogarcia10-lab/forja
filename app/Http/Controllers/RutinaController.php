<?php

namespace App\Http\Controllers;

use App\Services\GeneradorRutinaService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class RutinaController extends Controller
{
    public function __construct(private GeneradorRutinaService $generador) {}

public function mostrar(Request $request)
{
    $rutina = $request->user()->rutinaActiva()->with([
        'dias.ejercicios.ejercicio',
        'dias.ejercicios.recomendaciones' => function ($q) {
            $q->whereIn('estado', ['pendiente', 'aplicada'])->latest();
        },
    ])->first();

    if ($rutina) {
        $this->filtrarRecomendacionesVisibles($rutina);
    }

    return Inertia::render('rutina/Mostrar', [
        'rutina' => $rutina,
        'unidadPreferida' => $request->user()->configuracionRutina?->unidad_peso_preferida ?? 'kg',
        'bloquesFase1' => (int) \App\Models\ParametroMotor::obtener('bloques_fase1', 6),
    ]);
}

/**
 * Una recomendación pendiente (Sobrecarga) siempre se muestra hasta que
 * el usuario decide. Una recomendación ya aplicada (Fatiga, Estancamiento,
 * Progresión positiva) solo se muestra mientras siga siendo del bloque
 * actual de la rutina — al avanzar de bloque, deja de mostrarse sola,
 * sin necesitar ningún proceso aparte que la "borre".
 */
private function filtrarRecomendacionesVisibles(\App\Models\Rutina $rutina): void
{
    $bloqueActual = $rutina->bloque_actual;

    foreach ($rutina->dias as $dia) {
        foreach ($dia->ejercicios as $ejercicioRutina) {
            $visibles = $ejercicioRutina->recomendaciones->filter(function ($rec) use ($bloqueActual) {
                if ($rec->estado === 'pendiente') {
                    return true;
                }

                return $rec->estado === 'aplicada' && $rec->bloque_generada === $bloqueActual;
            })->values();

            $ejercicioRutina->setRelation('recomendaciones', $visibles);
        }
    }
}
}