<?php

namespace App\Http\Controllers;

use App\Models\DiaRutina;
use App\Models\Sesion;
use App\Models\Serie;
use App\Services\ProgresionService;
use App\Services\AnalisisService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SesionController extends Controller
{
    public function __construct(
        private ProgresionService $progresion,
        private AnalisisService $analisis
    ) {}

    public function crear(Request $request, DiaRutina $dia)
    {
        $sesion = Sesion::create([
            'user_id' => $request->user()->id,
            'dia_rutina_id' => $dia->id,
        ]);

        return redirect()->route('sesion.mostrar', $sesion);
    }

    public function mostrar(Sesion $sesion)
    {
        $sesion->load('user.configuracionRutina');

        return Inertia::render('sesion/Registrar', [
            'sesion' => $sesion,
            'dia' => $sesion->diaRutina->load('ejercicios.ejercicio'),
            'unidadPreferida' => $sesion->user->configuracionRutina->unidad_peso_preferida,
        ]);
    }

public function registrarSerie(Request $request, Sesion $sesion)
{
    $validated = $request->validate([
        'ejercicio_rutina_id' => 'required|exists:ejercicios_rutina,id',
        'numero_serie' => 'required|integer|min:1',
        'peso_kg' => 'nullable|numeric',
        'reps_reales' => 'nullable|integer',
        'rpe' => 'nullable|integer|min:1|max:10',
    ]);

    $ejercicioRutina = \App\Models\EjercicioRutina::with('ejercicio')->findOrFail($validated['ejercicio_rutina_id']);
    $requierePeso = $ejercicioRutina->ejercicio->requiere_peso;

    $completada = $requierePeso
        ? ($validated['peso_kg'] !== null && $validated['reps_reales'] !== null && $validated['rpe'] !== null)
        : ($validated['reps_reales'] !== null && $validated['rpe'] !== null);

    Serie::updateOrCreate(
        [
            'sesion_id' => $sesion->id,
            'ejercicio_rutina_id' => $validated['ejercicio_rutina_id'],
            'numero_serie' => $validated['numero_serie'],
        ],
        [
            'peso_kg' => $requierePeso ? $validated['peso_kg'] : null,
            'reps_sugeridas' => $ejercicioRutina->reps_objetivo, // ahora sí, el valor real
            'reps_reales' => $validated['reps_reales'],
            'rpe' => $validated['rpe'],
            'completada' => $completada,
        ]
    );

    return back();
}

    public function finalizar(Request $request, Sesion $sesion)
    {
        $sesion->update(['finalizada_at' => now()]);

        $sesion->load(['diaRutina.ejercicios.seriesRegistradas' => function ($q) use ($sesion) {
            $q->where('sesion_id', $sesion->id);
        }]);

        $totalPlaneadas = 0;
        $totalCompletadas = 0;

        foreach ($sesion->diaRutina->ejercicios as $ejercicioRutina) {
            $seriesDeEsteEjercicio = $ejercicioRutina->seriesRegistradas;

            $totalPlaneadas += $ejercicioRutina->series;
            $totalCompletadas += $seriesDeEsteEjercicio->where('completada', true)->count();

            $this->progresion->evaluarEjercicio($ejercicioRutina, $seriesDeEsteEjercicio->all());
            $this->analisis->evaluarEjercicio(
                $ejercicioRutina,
                $sesion->diaRutina->rutina->bloque_actual,
                $seriesDeEsteEjercicio->all()
            );
        }

        $cumplimiento = $totalPlaneadas > 0
            ? round(($totalCompletadas / $totalPlaneadas) * 100, 2)
            : 0;

        $sesion->update(['cumplimiento' => $cumplimiento]);

        $this->actualizarBloqueActual($sesion);

        return redirect()->route('rutina.mostrar')->with('success', 'Sesión finalizada.');
    }

    private function actualizarBloqueActual(Sesion $sesion): void
    {
        $rutina = $sesion->diaRutina->rutina;
        $totalDias = $rutina->dias()->count();

        if ($totalDias === 0) {
            return;
        }

        $totalSesionesFinalizadas = Sesion::whereHas('diaRutina', function ($q) use ($rutina) {
            $q->where('rutina_id', $rutina->id);
        })->whereNotNull('finalizada_at')->count();

        $nuevoBloque = intdiv($totalSesionesFinalizadas, $totalDias) + 1;

        if ($nuevoBloque !== $rutina->bloque_actual) {
            $rutina->update(['bloque_actual' => $nuevoBloque]);
        }
    }
}