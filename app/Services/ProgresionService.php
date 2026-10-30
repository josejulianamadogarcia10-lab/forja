<?php

namespace App\Services;

use App\Models\EjercicioRutina;
use App\Models\ParametroMotor;

class ProgresionService
{
    public function evaluarEjercicio(EjercicioRutina $ejercicioRutina, array $seriesRegistradas): bool
    {
        $completadas = collect($seriesRegistradas)->where('completada', true)->count();

        // Ejercicio sin ninguna serie completa en esta sesión: no se evalúa.
        // No avanza, no cuenta como estancamiento ni suma bloque de descarga.
        if ($completadas === 0) {
            return false;
        }

        // Primer peso de referencia: el de la última serie COMPLETA de la sesión
        // (las series en blanco se ignoran, aunque estén después).
        if ($ejercicioRutina->peso_actual_kg === null) {
            $ultimaConPeso = collect($seriesRegistradas)
                ->where('completada', true)
                ->filter(fn ($serie) => $serie->peso_kg !== null)
                ->last();
            if ($ultimaConPeso) {
                $ejercicioRutina->peso_actual_kg = $ultimaConPeso->peso_kg;
                $ejercicioRutina->save();
            }
        }

        $avanzo = true;

       foreach ($seriesRegistradas as $serie) {
    if (!$serie->completada) {
        $avanzo = false;
        break;
    }

    if ($serie->reps_reales < $ejercicioRutina->reps_objetivo) {
        $avanzo = false;
        break;
    }
}
        // Una serie sin registrar equivale a una serie no cumplida.
        if ($completadas < $ejercicioRutina->series) {
            $avanzo = false;
        }

        $ejercicioRutina->avanzo_ultima_vez = $avanzo;

        // Esta sesión se hizo con la carga reducida de una descarga: se
        // restauran series y peso previos, y no se evalúa progresión, racha
        // ni contador (el ciclo hasta la próxima descarga arranca de cero).
        if ($ejercicioRutina->en_descarga) {
            $ejercicioRutina->series = $ejercicioRutina->series_base ?? $ejercicioRutina->series;
            $ejercicioRutina->peso_actual_kg = $ejercicioRutina->peso_base ?? $ejercicioRutina->peso_actual_kg;
            $ejercicioRutina->series_base = null;
            $ejercicioRutina->peso_base = null;
            $ejercicioRutina->en_descarga = false;
            $ejercicioRutina->save();

            return $avanzo;
        }

        $tipoActual = $avanzo ? 'avanzo' : 'no_avanzo';
        if ($ejercicioRutina->racha_tipo === $tipoActual) {
            $ejercicioRutina->racha_actual += 1;
        } else {
            $ejercicioRutina->racha_tipo = $tipoActual;
            $ejercicioRutina->racha_actual = 1;
        }

        $ejercicioRutina->save();

        // Fase 1 (Adaptación Anatómica): series y reps fijas, sin progresión
        // ni descarga. Solo se conserva el peso registrado para heredarlo.
        $ejercicioRutina->loadMissing('diaRutina.rutina');
        if ($ejercicioRutina->diaRutina->rutina->tipo === 'fase1') {
            return $avanzo;
        }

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

        if ($ejercicioRutina->bloques_sin_descarga >= (int) ParametroMotor::obtener('bloques_descarga_automatica', 4)) {
            $this->aplicarDescarga($ejercicioRutina);
            $ejercicioRutina->bloques_sin_descarga = 0;
            $seDescargo = true;
        }

        $ejercicioRutina->save();

        return $seDescargo;
    }

    /**
     * Guarda los valores previos a la primera reducción de carga. Si ya hay
     * una descarga en curso se conservan los originales (no se apilan).
     */
    private function guardarBase(EjercicioRutina $ejercicioRutina): void
    {
        if (!$ejercicioRutina->en_descarga) {
            $ejercicioRutina->series_base = $ejercicioRutina->series;
            $ejercicioRutina->peso_base = $ejercicioRutina->peso_actual_kg;
            $ejercicioRutina->en_descarga = true;
        }
    }

    public function aplicarDescarga(EjercicioRutina $ejercicioRutina): void
    {
        $this->guardarBase($ejercicioRutina);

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
        // Un ejercicio sin peso externo progresa por repeticiones.
        $ejercicioRutina->loadMissing('ejercicio');
        if (!$ejercicioRutina->ejercicio->requiere_peso) {
            $this->progresionReps($ejercicioRutina);
            return;
        }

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

    private function incrementarPeso(?float $pesoActual, float $porcentaje): ?float
    {
        // Sin peso registrado no se inventa uno: el usuario debe digitar el suyo.
        if ($pesoActual === null) {
            return null;
        }

        return round($pesoActual * (1 + $porcentaje), 2);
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

    /**
     * Reduce el volumen del ejercicio de forma temporal (se restaura en la
     * siguiente sesión). Siempre baja al menos 1 serie cuando hay más de una;
     * si solo queda 1 serie, baja el peso ese mismo porcentaje. Devuelve una
     * descripción del cambio real, o null si no había nada que reducir.
     */
    public function reducirVolumen(EjercicioRutina $ejercicioRutina, float $porcentaje): ?string
    {
        if ($ejercicioRutina->series > 1) {
            $this->guardarBase($ejercicioRutina);
            $antes = $ejercicioRutina->series;
            $ejercicioRutina->series = max(1, (int) floor($antes * (1 - $porcentaje)));
            $ejercicioRutina->save();

            return "pasaste de {$antes} a {$ejercicioRutina->series} series";
        }

        if ($ejercicioRutina->peso_actual_kg) {
            $this->guardarBase($ejercicioRutina);
            $antes = $ejercicioRutina->peso_actual_kg;
            $ejercicioRutina->peso_actual_kg = round($antes * (1 - $porcentaje), 2);
            $ejercicioRutina->save();

            return "bajamos el peso de {$antes} kg a {$ejercicioRutina->peso_actual_kg} kg";
        }

        return null;
    }

public function incrementoManual(EjercicioRutina $ejercicioRutina): void
{
    $ejercicioRutina->loadMissing('ejercicio.musculoPrincipal');

    if ($ejercicioRutina->fase_progresion === 'reps' || !$ejercicioRutina->ejercicio->requiere_peso) {
        $ejercicioRutina->reps_objetivo += 1;
    } elseif ($ejercicioRutina->peso_actual_kg !== null) {
        $tamano = $ejercicioRutina->ejercicio->musculoPrincipal->tamano ?? 'pequeno';
        $porcentaje = $tamano === 'grande' ? 0.05 : 0.025;
        $ejercicioRutina->peso_actual_kg = round($ejercicioRutina->peso_actual_kg * (1 + $porcentaje), 2);
    }

    $ejercicioRutina->save();
}
}