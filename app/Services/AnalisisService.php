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

        if ($this->tuvoRecomendacionRecientemente($ejercicioRutina, 'estancamiento', $bloqueActual)) {
            return;
        }

        Recomendacion::create([
            'ejercicio_rutina_id' => $ejercicioRutina->id,
            'regla' => 'estancamiento',
            'estado' => 'aplicada',
            'bloque_generada' => $bloqueActual,
            'aplicada_hasta_bloque' => $bloqueActual + 1,
            'explicacion' => "Llevás {$ejercicioRutina->racha_actual} bloques seguidos sin avanzar en este ejercicio — aplicamos un incremento manual para romper el estancamiento.",
        ]);

        $this->progresion->incrementoManual($ejercicioRutina);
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

        if ($this->tuvoRecomendacionRecientemente($ejercicioRutina, 'progresion_positiva', $bloqueActual)) {
            return;
        }

        Recomendacion::create([
            'ejercicio_rutina_id' => $ejercicioRutina->id,
            'regla' => 'progresion_positiva',
            'estado' => 'aplicada',
            'bloque_generada' => $bloqueActual,
            'aplicada_hasta_bloque' => $bloqueActual + 1,
            'explicacion' => "Llevás {$ejercicioRutina->racha_actual} bloques seguidos avanzando fácil — aplicamos un incremento extra, por encima de la progresión normal.",
        ]);

        $this->progresion->incrementoManual($ejercicioRutina);
    }

    private function evaluarFatiga(EjercicioRutina $ejercicioRutina, int $bloqueActual, array $seriesDeSesion, ?float $exceso): void
    {
        $frecuencia = $this->frecuenciaDelUsuario($ejercicioRutina);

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

        if ($this->tuvoRecomendacionRecientemente($ejercicioRutina, 'fatiga', $bloqueActual)) {
            return;
        }

        Recomendacion::create([
            'ejercicio_rutina_id' => $ejercicioRutina->id,
            'regla' => 'fatiga',
            'estado' => 'aplicada',
            'bloque_generada' => $bloqueActual,
            'aplicada_hasta_bloque' => $bloqueActual + 1,
            'explicacion' => "Tu esfuerzo percibido en esta sesión fue " . round($rpePromedio, 1) . ", por encima del umbral saludable para este objetivo — redujimos el volumen 15% en este ejercicio.",
        ]);

        $this->progresion->reducirVolumen($ejercicioRutina, 0.15);
    }

    private function evaluarSobrecarga(EjercicioRutina $ejercicioRutina, int $bloqueActual, ?float $exceso): void
    {
        if ($exceso === null || $exceso <= 20) {
            return;
        }

        if ($this->tieneRecomendacionPendiente($ejercicioRutina, 'sobrecarga')) {
            return;
        }

        // Sobrecarga queda PENDIENTE — es la única de las 4 que espera
        // a que el usuario decida, no se aplica sola.
        Recomendacion::create([
            'ejercicio_rutina_id' => $ejercicioRutina->id,
            'regla' => 'sobrecarga',
            'estado' => 'pendiente',
            'bloque_generada' => $bloqueActual,
            'explicacion' => "Tu volumen real superó en " . round($exceso, 1) . "% lo planificado para este ejercicio — te sugerimos una descarga anticipada, solo en este ejercicio.",
        ]);
    }

    private function resolverConflictos(EjercicioRutina $ejercicioRutina): void
    {
        $reglasQueBajan = ['fatiga', 'sobrecarga'];
        $reglasQueSuben = ['estancamiento', 'progresion_positiva'];

        // Ahora que Fatiga/Estancamiento/ProgresionPositiva se aplican solas,
        // el conflicto real que puede resolverse acá es solo cuando Sobrecarga
        // (pendiente) coincide con una que ya se aplicó pidiendo subir en el
        // mismo momento — se pospone la que pedía subir.
        $recientes = $ejercicioRutina->recomendaciones()
            ->whereIn('estado', ['pendiente', 'aplicada'])
            ->where('bloque_generada', $ejercicioRutina->diaRutina->rutina->bloque_actual)
            ->get();

        $hayAlgunaQueBaja = $recientes->whereIn('regla', $reglasQueBajan)->isNotEmpty();

        if (!$hayAlgunaQueBaja) {
            return;
        }

        $recientes->whereIn('regla', $reglasQueSuben)->each(function ($recomendacion) {
            $recomendacion->update(['estado' => 'pospuesta']);
        });
    }

    private function tuvoRecomendacionRecientemente(EjercicioRutina $ejercicioRutina, string $regla, int $bloqueActual): bool
    {
        // Evita reaplicar la misma regla automática en el mismo bloque.
        return $ejercicioRutina->recomendaciones()
            ->where('regla', $regla)
            ->where('bloque_generada', $bloqueActual)
            ->exists();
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