<?php

namespace App\Services;

use App\Models\EjercicioRutina;
use App\Models\Recomendacion;

class AnalisisService
{
    public function evaluarEjercicio(EjercicioRutina $ejercicioRutina, int $bloqueActual): void
    {
        $this->evaluarEstancamiento($ejercicioRutina, $bloqueActual);
        $this->evaluarProgresionPositiva($ejercicioRutina, $bloqueActual);
        // Fatiga y Sobrecarga se agregan después, en sus propios métodos.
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
            return; // no duplicar mientras ya haya una pendiente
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

    private function objetivoDelUsuario(EjercicioRutina $ejercicioRutina): string
    {
        $ejercicioRutina->loadMissing('diaRutina.rutina.user.configuracionRutina');
        return $ejercicioRutina->diaRutina->rutina->user->configuracionRutina->objetivo;
    }
}