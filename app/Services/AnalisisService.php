<?php

namespace App\Services;

use App\Models\EjercicioRutina;
use App\Models\Recomendacion;

class AnalisisService
{
    public function __construct(private ProgresionService $progresion) {}

    public function evaluarEjercicio(EjercicioRutina $ejercicioRutina, int $bloqueActual, array $seriesDeSesion): void
    {
        $this->evaluarEstancamiento($ejercicioRutina, $bloqueActual);
        $this->evaluarProgresionPositiva($ejercicioRutina, $bloqueActual);

        $exceso = $this->calcularExceso($seriesDeSesion);

        $this->evaluarFatiga($ejercicioRutina, $bloqueActual, $seriesDeSesion, $exceso);
        $this->evaluarSobrecarga($ejercicioRutina, $bloqueActual, $exceso);
        $this->resolverConflictos($ejercicioRutina);
    }

    private function calcularExceso(array $seriesDeSesion): ?float
    {
        $completadas = collect($seriesDeSesion)->where('completada', true);
        $planificado = $completadas->sum('reps_sugeridas');
        $real = $completadas->sum('reps_reales');

        if ($planificado <= 0) {
            return null;
        }

        return (($real - $planificado) / $planificado) * 100;
    }

    private function evaluarEstancamiento(EjercicioRutina $ejercicioRutina, int $bloqueActual): void
    {
        if ($ejercicioRutina->racha_tipo !== 'no_avanzo') {
            return;
        }

        $ventana = $this->ventanaEstancamiento($ejercicioRutina);

        if ($ejercicioRutina->racha_actual < $ventana) {
            return;
        }

        if ($this->tieneRecomendacionPendiente($ejercicioRutina, 'estancamiento')) {
            return;
        }

        Recomendacion::create([
            'ejercicio_rutina_id' => $ejercicioRutina->id,
            'regla' => 'estancamiento',
            'estado' => 'pendiente',
            'bloque_generada' => $bloqueActual,
            'explicacion' => "Llevás {$ejercicioRutina->racha_actual} bloques seguidos sin avanzar en este ejercicio — te sugerimos incrementar manualmente para romper el estancamiento.",
        ]);
    }

    private function evaluarProgresionPositiva(EjercicioRutina $ejercicioRutina, int $bloqueActual): void
    {
        if ($ejercicioRutina->racha_tipo !== 'avanzo') {
            return;
        }

        $ventana = $this->ventanaProgresionPositiva($ejercicioRutina);

        if ($ejercicioRutina->racha_actual < $ventana) {
            return;
        }

        if ($this->tieneRecomendacionPendiente($ejercicioRutina, 'progresion_positiva')) {
            return;
        }

        Recomendacion::create([
            'ejercicio_rutina_id' => $ejercicioRutina->id,
            'regla' => 'progresion_positiva',
            'estado' => 'pendiente',
            'bloque_generada' => $bloqueActual,
            'explicacion' => "Llevás {$ejercicioRutina->racha_actual} bloques seguidos avanzando fácil — te sugerimos un incremento extra, por encima de la progresión normal.",
        ]);
    }

    private function evaluarFatiga(EjercicioRutina $ejercicioRutina, int $bloqueActual, array $seriesDeSesion, ?float $exceso): void
    {
        $frecuencia = $this->frecuenciaDelUsuario($ejercicioRutina);

        // Condición de aplicabilidad: ≥4 días/semana siempre evalúa;
        // con 3 días (el mínimo permitido) solo si hubo exceso de volumen.
        if ($frecuencia < 4 && ($exceso === null || $exceso <= 0)) {
            return;
        }

        $rpePromedio = collect($seriesDeSesion)->whereNotNull('rpe')->avg('rpe');

        if ($rpePromedio === null) {
            return;
        }

        $umbral = $this->umbralFatigaPorObjetivo($ejercicioRutina);

        if ($rpePromedio <= $umbral) {
            return;
        }

        if ($this->tieneRecomendacionPendiente($ejercicioRutina, 'fatiga')) {
            return;
        }

        Recomendacion::create([
            'ejercicio_rutina_id' => $ejercicioRutina->id,
            'regla' => 'fatiga',
            'estado' => 'pendiente',
            'bloque_generada' => $bloqueActual,
            'explicacion' => "Tu esfuerzo percibido en esta sesión fue " . round($rpePromedio, 1) . ", por encima del umbral saludable para este objetivo — te sugerimos reducir el volumen 15% en este ejercicio.",
        ]);
    }

    private function evaluarSobrecarga(EjercicioRutina $ejercicioRutina, int $bloqueActual, ?float $exceso): void
    {
        if ($exceso === null || $exceso <= 20) {
            return;
        }

        if ($this->tieneRecomendacionPendiente($ejercicioRutina, 'sobrecarga')) {
            return;
        }

        Recomendacion::create([
            'ejercicio_rutina_id' => $ejercicioRutina->id,
            'regla' => 'sobrecarga',
            'estado' => 'pendiente',
            'bloque_generada' => $bloqueActual,
            'explicacion' => "Tu volumen real superó en " . round($exceso, 1) . "% lo planificado para este ejercicio — activamos una descarga anticipada, solo en este ejercicio.",
        ]);

        // La descarga anticipada "cuenta como" la del ciclo vigente —
        // reinicia el contador hacia la próxima descarga automática de bloque 4.
        $this->progresion->aplicarDescarga($ejercicioRutina);
        $ejercicioRutina->bloques_sin_descarga = 0;
        $ejercicioRutina->save();
    }

    private function resolverConflictos(EjercicioRutina $ejercicioRutina): void
    {
        $reglasQueBajan = ['fatiga', 'sobrecarga'];
        $reglasQueSuben = ['estancamiento', 'progresion_positiva'];

        $pendientes = $ejercicioRutina->recomendaciones()->where('estado', 'pendiente')->get();
        $hayAlgunaQueBaja = $pendientes->whereIn('regla', $reglasQueBajan)->isNotEmpty();

        if (!$hayAlgunaQueBaja) {
            return;
        }

        $pendientes->whereIn('regla', $reglasQueSuben)->each(function ($recomendacion) {
            $recomendacion->update(['estado' => 'pospuesta']);
        });
    }

    private function tieneRecomendacionPendiente(EjercicioRutina $ejercicioRutina, string $regla): bool
    {
        return $ejercicioRutina->recomendaciones()
            ->where('regla', $regla)
            ->where('estado', 'pendiente')
            ->exists();
    }

    private function ventanaEstancamiento(EjercicioRutina $ejercicioRutina): int
    {
        $objetivo = $this->objetivoDelUsuario($ejercicioRutina);
        return match ($objetivo) {
            'fuerza' => 5,
            'hipertrofia' => 4,
            'resistencia' => 3,
            default => 4,
        };
    }

    private function ventanaProgresionPositiva(EjercicioRutina $ejercicioRutina): int
    {
        $objetivo = $this->objetivoDelUsuario($ejercicioRutina);
        return match ($objetivo) {
            'fuerza' => 4,
            'hipertrofia' => 3,
            'resistencia' => 2,
            default => 3,
        };
    }

    private function umbralFatigaPorObjetivo(EjercicioRutina $ejercicioRutina): float
    {
        $objetivo = $this->objetivoDelUsuario($ejercicioRutina);
        return match ($objetivo) {
            'fuerza' => 9.0,
            'hipertrofia' => 8.0,
            'resistencia' => 8.5,
            default => 8.0,
        };
    }

    private function objetivoDelUsuario(EjercicioRutina $ejercicioRutina): string
    {
        $ejercicioRutina->loadMissing('diaRutina.rutina.user.configuracionRutina');
        return $ejercicioRutina->diaRutina->rutina->user->configuracionRutina->objetivo;
    }

    private function frecuenciaDelUsuario(EjercicioRutina $ejercicioRutina): int
    {
        $ejercicioRutina->loadMissing('diaRutina.rutina.user.configuracionRutina');
        return $ejercicioRutina->diaRutina->rutina->user->configuracionRutina->frecuencia_semanal;
    }
}