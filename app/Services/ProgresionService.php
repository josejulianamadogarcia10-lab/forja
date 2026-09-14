<?php

namespace App\Services;

use App\Models\EjercicioRutina;

class ProgresionService
{
public function evaluarEjercicio(EjercicioRutina $ejercicioRutina, array $seriesRegistradas): bool
{
    // Si es la primera vez que este ejercicio se evalúa, el peso de arranque
    // es el que el usuario realmente registró, no un piso arbitrario.
    if ($ejercicioRutina->peso_actual_kg === null && !empty($seriesRegistradas)) {
        $pesoRegistrado = $seriesRegistradas[array_key_last($seriesRegistradas)]->peso_kg;
        if ($pesoRegistrado !== null) {
            $ejercicioRutina->peso_actual_kg = $pesoRegistrado;
            $ejercicioRutina->save();
        }
    }
  $avanzo = true;
        foreach ($seriesRegistradas as $serie) {
            if (!$serie->completada) {
                $avanzo = false;
                break;
            }

            if ($ejercicioRutina->fase_progresion === 'reps') {
                if ($serie->reps_reales < $ejercicioRutina->reps_objetivo) {
                    $avanzo = false;
                    break;
                }
            }
        }
$ejercicioRutina->avanzo_ultima_vez = $avanzo;

// Actualizar racha: si el resultado es igual al tipo de racha actual,
// suma; si cambió de dirección, reinicia en 1.
$tipoActual = $avanzo ? 'avanzo' : 'no_avanzo';

if ($ejercicioRutina->racha_tipo === $tipoActual) {
    $ejercicioRutina->racha_actual += 1;
} else {
    $ejercicioRutina->racha_tipo = $tipoActual;
    $ejercicioRutina->racha_actual = 1;
}

$ejercicioRutina->save();

if ($avanzo) {
    $this->aplicarProgresion($ejercicioRutina);
}

        return $avanzo;
    }

    private function aplicarProgresion(EjercicioRutina $ejercicioRutina): void
    {
        if ($ejercicioRutina->fase_progresion === 'reps') {
            $this->progresionReps($ejercicioRutina);
        } else {
            $this->progresionPeso($ejercicioRutina);
        }
    }

    private function progresionReps(EjercicioRutina $ejercicioRutina): void
    {
        $objetivo = $this->objetivoDelUsuario($ejercicioRutina);
        $topeReps = $this->topeRepsPorObjetivo($objetivo);
        $baseReps = $this->baseRepsPorObjetivo($objetivo);

        if ($ejercicioRutina->reps_objetivo >= $topeReps) {
            // Completó el ciclo de reps — reinicia y sube peso
            $ejercicioRutina->reps_objetivo = $baseReps;
            $ejercicioRutina->peso_actual_kg = $this->incrementarPeso(
                $ejercicioRutina->peso_actual_kg,
                $this->porcentajeIncrementoPorTamano($ejercicioRutina)
            );
        } else {
            $ejercicioRutina->reps_objetivo += 1;
        }

        $ejercicioRutina->save();
    }

    private function progresionPeso(EjercicioRutina $ejercicioRutina): void
    {
        // Fuerza: reps fijas, siempre sube peso.
        $ejercicioRutina->peso_actual_kg = $this->incrementarPeso(
            $ejercicioRutina->peso_actual_kg,
            $this->porcentajeIncrementoPorTamano($ejercicioRutina)
        );

        $ejercicioRutina->save();
    }

    private function porcentajeIncrementoPorTamano(EjercicioRutina $ejercicioRutina): float
    {
        // Criterio cerrado en logica-sistema-v19.md: el tamaño del músculo
        // principal decide el incremento, sin importar músculos secundarios.
        $ejercicioRutina->loadMissing('ejercicio.musculoPrincipal');
        $tamano = $ejercicioRutina->ejercicio->musculoPrincipal->tamano ?? 'pequeno';

        return $tamano === 'grande' ? 0.05 : 0.025;
    }

   private function incrementarPeso(?float $pesoActual, float $porcentaje): float
{
    $base = $pesoActual ?? 20.0; // respaldo, no debería usarse si el flujo normal funciona
    return round($base * (1 + $porcentaje), 2);
}

    private function objetivoDelUsuario(EjercicioRutina $ejercicioRutina): string
    {
        $ejercicioRutina->loadMissing('diaRutina.rutina.user.configuracionRutina');
        return $ejercicioRutina->diaRutina->rutina->user->configuracionRutina->objetivo;
    }

    private function topeRepsPorObjetivo(string $objetivo): int
    {
        return match ($objetivo) {
            'hipertrofia' => 12,
            'resistencia' => 20,
            default => 12,
        };
    }

    private function baseRepsPorObjetivo(string $objetivo): int
    {
        return match ($objetivo) {
            'hipertrofia' => 8,
            'resistencia' => 15,
            default => 8,
        };
    }
}