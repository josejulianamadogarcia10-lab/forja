<?php

namespace App\Http\Controllers;

use App\Models\EjercicioRutina;
use App\Models\Serie;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $rutina = $user->rutinaActiva;

        if (!$rutina) {
            return Inertia::render('dashboard', ['metricas' => null]);
        }

        $ejerciciosIds = EjercicioRutina::whereHas('diaRutina', function ($q) use ($rutina) {
            $q->where('rutina_id', $rutina->id);
        })->pluck('id');

        $seriesCompletadas = Serie::whereIn('ejercicio_rutina_id', $ejerciciosIds)
            ->where('completada', true)
            ->get();

        $volumenTotal = $seriesCompletadas->sum('reps_reales');

        $cargaAcumulada = $seriesCompletadas->sum(function ($serie) {
            return ($serie->peso_kg ?? 0) * $serie->reps_reales;
        });

        $rpePromedio = $seriesCompletadas->whereNotNull('rpe')->avg('rpe');

        $sesionesFinalizadas = $rutina->dias()
            ->with(['ejercicios' => function ($q) {}])
            ->get()
            ->pluck('id');

        $totalSesiones = \App\Models\Sesion::whereIn('dia_rutina_id', $sesionesFinalizadas)
            ->whereNotNull('finalizada_at')
            ->count();

        $cumplimientoPromedio = \App\Models\Sesion::whereIn('dia_rutina_id', $sesionesFinalizadas)
            ->whereNotNull('cumplimiento')
            ->avg('cumplimiento');

        $rachaActualMax = EjercicioRutina::whereIn('id', $ejerciciosIds)
            ->where('racha_tipo', 'avanzo')
            ->max('racha_actual');

        return Inertia::render('dashboard', [
            'metricas' => [
                'objetivo' => $user->configuracionRutina->objetivo,
                'bloque_actual' => $rutina->bloque_actual,
                'volumen_total_reps' => (int) $volumenTotal,
                'carga_acumulada_kg' => round($cargaAcumulada, 1),
                'rpe_promedio' => $rpePromedio ? round($rpePromedio, 1) : null,
                'sesiones_finalizadas' => $totalSesiones,
                'cumplimiento_promedio' => $cumplimientoPromedio ? round($cumplimientoPromedio, 1) : null,
                'racha_actual_maxima' => $rachaActualMax ?? 0,
            ],
        ]);
    }
}