<?php

namespace App\Http\Controllers;

use App\Models\DiaRutina;
use App\Models\Sesion;
use App\Models\Serie;
use App\Services\ProgresionService;
use App\Services\AnalisisService;
use App\Services\GeneradorRutinaService;
use App\Models\ParametroMotor;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SesionController extends Controller
{
    public function __construct(
        private ProgresionService $progresion,
        private AnalisisService $analisis,
        private GeneradorRutinaService $generador
    ) {}

    public function crear(Request $request, DiaRutina $dia)
    {
        abort_unless((int) $dia->rutina->user_id === (int) $request->user()->id, 403);
        $sesion = Sesion::create([
            'user_id' => $request->user()->id,
            'dia_rutina_id' => $dia->id,
        ]);

        return redirect()->route('sesion.mostrar', $sesion);
    }

    public function mostrar(Request $request, Sesion $sesion)
{
    abort_unless((int) $sesion->user_id === (int) $request->user()->id, 403);

    $sesion->load('user.configuracionRutina');

    return Inertia::render('sesion/Registrar', [
        'sesion' => $sesion,
        'dia' => $sesion->diaRutina->load('ejercicios.ejercicio'),
        'unidadPreferida' => $sesion->user->configuracionRutina->unidad_peso_preferida,
    ]);
}

public function registrarSerie(Request $request, Sesion $sesion)
{
    abort_unless((int) $sesion->user_id === (int) $request->user()->id, 403);
    $validated = $request->validate([
        'ejercicio_rutina_id' => 'required|exists:ejercicios_rutina,id',
        'numero_serie' => 'required|integer|min:1',
        'peso_kg' => 'nullable|numeric',
        'reps_reales' => 'nullable|integer',
        'rpe' => 'nullable|integer|min:1|max:10',
    ]);

    $ejercicioRutina = \App\Models\EjercicioRutina::with('ejercicio')->findOrFail($validated['ejercicio_rutina_id']);
    abort_unless((int) $ejercicioRutina->diaRutina->rutina->user_id === (int) $request->user()->id, 403);
    // El ejercicio debe pertenecer al día de esta sesión: no se mezclan series de otros días.
    abort_unless((int) $ejercicioRutina->dia_rutina_id === (int) $sesion->dia_rutina_id, 403);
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
        abort_unless((int) $sesion->user_id === (int) $request->user()->id, 403);

        $sesion->load(['diaRutina.ejercicios.seriesRegistradas' => function ($q) use ($sesion) {
            $q->where('sesion_id', $sesion->id);
        }]);

        // Se permite una sesión parcial, pero no una sesión vacía: debe haber
        // al menos una serie completa (peso, reps y RPE) en algún ejercicio.
        $hayDatos = $sesion->diaRutina->ejercicios->contains(
            fn ($er) => $er->seriesRegistradas->where('completada', true)->isNotEmpty()
        );
        if (!$hayDatos) {
            return back()->withErrors([
                'sesion' => 'Registrá al menos una serie completa (peso, reps y RPE) antes de finalizar.',
            ]);
        }

        $sesion->update(['finalizada_at' => now()]);

        $totalPlaneadas = 0;
        $totalCompletadas = 0;

        foreach ($sesion->diaRutina->ejercicios as $ejercicioRutina) {
            $seriesDeEsteEjercicio = $ejercicioRutina->seriesRegistradas;

            $totalPlaneadas += $ejercicioRutina->series;
            $totalCompletadas += $seriesDeEsteEjercicio->where('completada', true)->count();

            $eraDescarga = (bool) $ejercicioRutina->en_descarga;

            $this->progresion->evaluarEjercicio($ejercicioRutina, $seriesDeEsteEjercicio->all());
            if (!$eraDescarga
                && $sesion->diaRutina->rutina->tipo !== 'fase1'
                && $seriesDeEsteEjercicio->where('completada', true)->isNotEmpty()) {
                $this->analisis->evaluarEjercicio(
                    $ejercicioRutina,
                    $sesion->diaRutina->rutina->bloque_actual,
                    $seriesDeEsteEjercicio->all()
                );
            }
        }

        $cumplimiento = $totalPlaneadas > 0
            ? round(($totalCompletadas / $totalPlaneadas) * 100, 2)
            : 0;

        $sesion->update(['cumplimiento' => $cumplimiento]);

        $this->actualizarBloqueActual($sesion);

        $rutina = $sesion->diaRutina->rutina->fresh();
        if ($rutina->tipo === 'fase1'
            && $rutina->bloque_actual > (int) ParametroMotor::obtener('bloques_fase1', 6)) {
            $this->generador->transicionarAFase2($rutina);

            return redirect()->route('rutina.mostrar')
                ->with('success', 'Completaste la Fase de Adaptación. Tu rutina pasó a Fase 2.');
        }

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