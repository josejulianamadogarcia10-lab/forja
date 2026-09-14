<?php

namespace App\Services;

use App\Models\EjercicioRutina;
use App\Models\Recomendacion;
use App\Models\Sesion;

class AnalisisService
{
  public function evaluarEjercicio(EjercicioRutina $ejercicioRutina, int $bloqueActual): void
{
    $this->evaluarEstancamiento($ejercicioRutina, $bloqueActual);
    $this->evaluarProgresionPositiva($ejercicioRutina, $bloqueActual);
    $this->evaluarFatiga($ejercicioRutina, $bloqueActual);
    $this->evaluarSobrecarga($ejercicioRutina, $bloqueActual);
    $this->resolverConflictos($ejercicioRutina);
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

    private function evaluarFatiga(EjercicioRutina $ejercicioRutina, int $bloqueActual): void
    {
        // PENDIENTE: falta la condición de aplicabilidad por frecuencia
        // (2-3 días/semana solo se evalúa si hay exceso de volumen —
        // depende del mismo cálculo que usa Sobrecarga).

        $ultimaSesion = $this->ultimaSesionCon($ejercicioRutina);

        if (!$ultimaSesion) {
            return;
        }

        $rpePromedio = $ultimaSesion->series()
            ->where('ejercicio_rutina_id', $ejercicioRutina->id)
            ->whereNotNull('rpe')
            ->avg('rpe');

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
            'explicacion' => "Tu esfuerzo percibido en la última sesión fue " . round($rpePromedio, 1) . ", por encima del umbral saludable para este objetivo — te sugerimos reducir el volumen 15% en este ejercicio.",
        ]);
    }

    private function evaluarSobrecarga(EjercicioRutina $ejercicioRutina, int $bloqueActual): void
    {
        // Simplificación: "sesión más reciente" hace de bloque de comparación.
        $sesiones = Sesion::whereHas('series', function ($q) use ($ejercicioRutina) {
            $q->where('ejercicio_rutina_id', $ejercicioRutina->id)->where('completada', true);
        })
            ->whereNotNull('finalizada_at')
            ->orderByDesc('finalizada_at')
            ->take(2)
            ->get();

        if ($sesiones->count() < 2) {
            return;
        }

        $actual = $sesiones[0];
        $anterior = $sesiones[1];

        $volumenActual = $this->volumenSesion($actual, $ejercicioRutina);
        $volumenAnterior = $this->volumenSesion($anterior, $ejercicioRutina);

        if ($volumenAnterior <= 0) {
            return;
        }

        // PENDIENTE: el incremento automático real depende de la fase de
        // progresión de cada objetivo — acá se usa un valor fijo (8%)
        // en vez del cálculo exacto por objetivo/ejercicio.
        $incrementoAutomatico = 0.08;
        $volumenPlanificado = $volumenAnterior * (1 + $incrementoAutomatico);
        $exceso = (($volumenActual - $volumenPlanificado) / $volumenPlanificado) * 100;

        if ($exceso <= 20) {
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
            'explicacion' => "Tu volumen real superó en " . round($exceso, 1) . "% lo planificado para este ejercicio — te sugerimos una descarga anticipada, solo en este ejercicio.",
        ]);

        // PENDIENTE: falta reiniciar el contador hacia la descarga
        // automática de bloque 4 — ese contador aún no existe en el sistema.
    }

    private function resolverConflictos(EjercicioRutina $ejercicioRutina): void
{
    $reglasQueBajan = ['fatiga', 'sobrecarga'];
    $reglasQueSuben = ['estancamiento', 'progresion_positiva'];

    $pendientes = $ejercicioRutina->recomendaciones()
        ->where('estado', 'pendiente')
        ->get();

    $hayAlgunaQueBaja = $pendientes->whereIn('regla', $reglasQueBajan)->isNotEmpty();

    if (!$hayAlgunaQueBaja) {
        return; // no hay conflicto que resolver
    }

    // La que pide bajar gana — se cancelan las que piden subir.
    $pendientes->whereIn('regla', $reglasQueSuben)->each(function ($recomendacion) {
        $recomendacion->update(['estado' => 'pospuesta']);
    });
}

    private function volumenSesion(Sesion $sesion, EjercicioRutina $ejercicioRutina): float
    {
        return (float) $sesion->series()
            ->where('ejercicio_rutina_id', $ejercicioRutina->id)
            ->where('completada', true)
            ->sum('reps_reales');
    }

    private function ultimaSesionCon(EjercicioRutina $ejercicioRutina): ?Sesion
    {
        return Sesion::whereHas('series', function ($q) use ($ejercicioRutina) {
            $q->where('ejercicio_rutina_id', $ejercicioRutina->id);
        })
            ->whereNotNull('finalizada_at')
            ->orderByDesc('finalizada_at')
            ->first();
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
}