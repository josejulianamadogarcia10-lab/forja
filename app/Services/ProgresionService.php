<?php

namespace App\Services;

use App\Models\EjercicioRutina;
use App\Models\ParametroMotor;

class ProgresionService
{
    public function evaluarEjercicio(EjercicioRutina $ejercicioRutina, array $seriesRegistradas): bool
    {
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

        $tipoActual = $avanzo ? 'avanzo' : 'no_avanzo';
        if ($ejercicioRutina->racha_tipo === $tipoActual) {
            $ejercicioRutina->racha_actual += 1;
        } else {
            $ejercicioRutina->racha_tipo = $tipoActual;
            $ejercicioRutina->racha_actual = 1;
        }

        $ejercicioRutina->save();

        // La descarga automática se decide PRIMERO — es preventiva y
        // gana siempre sobre el reinicio de ciclo, aunque ambos
        // coincidan en el mismo bloque.
        $seDescargo = $this->incrementarContadorDescarga($ejercicioRutina);

        if ($avanzo && !$seDescargo) {
            $this->aplicarProgresion($ejercicioRutina);
        }
        // Si $seDescargo es true, el reinicio de ciclo (si correspondía)
        // queda congelado — se resuelve solo en el próximo bloque en que
        // vuelva a avanzar, sin volumen reducido en el camino.

        return $avanzo;
    }

    private function incrementarContadorDescarga(EjercicioRutina $ejercicioRutina): bool
    {
        $ejercicioRutina->bloques_sin_descarga += 1;

        $seDescargo = false;

        if ($ejercicioRutina->bloques_sin_descarga >= 4) {
            $this->aplicarDescarga($ejercicioRutina);
            $ejercicioRutina->bloques_sin_descarga = 0;
            $seDescargo = true;
        }

        $ejercicioRutina->save();

        return $seDescargo;
    }

    public function aplicarDescarga(EjercicioRutina $ejercicioRutina): void
    {
        $objetivo = $this->objetivoDelUsuario($ejercicioRutina);

        $ejercicioRutina->series = max(1, intdiv($ejercicioRutina->series, 2));

        if ($ejercicioRutina->peso_actual_kg) {
            $factor = $objetivo === 'fuerza' ? 0.90 : 0.75;
            $ejercicioRutina->peso_actual_kg = round($ejercicioRutina->peso_actual_kg * $factor, 2);
        }

        $ejercicioRutina->save();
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
            $ejercicioRutina->reps_objetivo = $baseReps;

            $ejercicioRutina->loadMissing('ejercicio');
            if ($ejercicioRutina->ejercicio->requiere_peso) {
                $ejercicioRutina->peso_actual_kg = $this->incrementarPeso(
                    $ejercicioRutina->peso_actual_kg,
                    $this->porcentajeIncrementoPorTamano($ejercicioRutina)
                );
            }
        } else {
            $ejercicioRutina->reps_objetivo += 1;
        }

        $ejercicioRutina->save();
    }

    private function progresionPeso(EjercicioRutina $ejercicioRutina): void
    {
        $ejercicioRutina->peso_actual_kg = $this->incrementarPeso(
            $ejercicioRutina->peso_actual_kg,
            $this->porcentajeIncrementoPorTamano($ejercicioRutina)
        );

        $ejercicioRutina->save();
    }

    private function porcentajeIncrementoPorTamano(EjercicioRutina $ejercicioRutina): float
    {
        $ejercicioRutina->loadMissing('ejercicio.musculoPrincipal');
        $tamano = $ejercicioRutina->ejercicio->musculoPrincipal->tamano ?? 'pequeno';

        return $tamano === 'grande' ? 0.05 : 0.025;
    }

    private function incrementarPeso(?float $pesoActual, float $porcentaje): float
    {
        $base = $pesoActual ?? 20.0;
        return round($base * (1 + $porcentaje), 2);
    }

    private function objetivoDelUsuario(EjercicioRutina $ejercicioRutina): string
    {
        $ejercicioRutina->loadMissing('diaRutina.rutina.user.configuracionRutina');
        return $ejercicioRutina->diaRutina->rutina->user->configuracionRutina->objetivo;
    }

    private function topeRepsPorObjetivo(string $objetivo): int
{
    if ($objetivo === 'fuerza') {
        return (int) ParametroMotor::obtener('reps_fijas_fuerza_max', 5);
    }
    return (int) ParametroMotor::obtener("tope_reps_{$objetivo}", 12);
}

private function baseRepsPorObjetivo(string $objetivo): int
{
    if ($objetivo === 'fuerza') {
        return (int) ParametroMotor::obtener('reps_fijas_fuerza_min', 3);
    }
    return (int) ParametroMotor::obtener("base_reps_{$objetivo}", 8);
}

    public function reducirVolumen(EjercicioRutina $ejercicioRutina, float $porcentaje): void
{
    $ejercicioRutina->series = max(1, (int) round($ejercicioRutina->series * (1 - $porcentaje)));
    $ejercicioRutina->save();
}

public function incrementoManual(EjercicioRutina $ejercicioRutina): void
{
    if ($ejercicioRutina->fase_progresion === 'reps') {
        $ejercicioRutina->reps_objetivo += 1;
    } else {
        $ejercicioRutina->loadMissing('ejercicio.musculoPrincipal');
        $tamano = $ejercicioRutina->ejercicio->musculoPrincipal->tamano ?? 'pequeno';
        $porcentaje = $tamano === 'grande' ? 0.05 : 0.025;
        $ejercicioRutina->peso_actual_kg = round(($ejercicioRutina->peso_actual_kg ?? 20) * (1 + $porcentaje), 2);
    }

    $ejercicioRutina->save();
}
}