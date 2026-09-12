<?php

namespace App\Services;

use App\Models\User;
use App\Models\Rutina;
use App\Models\DiaRutina;
use App\Models\EjercicioRutina;
use App\Models\Ejercicio;

class GeneradorRutinaService
{
    public function generarRutinaInicial(User $user): Rutina
{
    // Desactivar cualquier rutina anterior antes de generar una nueva —
    // evita que queden dos rutinas activa=true al mismo tiempo.
    $user->rutinas()->where('activa', true)->update(['activa' => false]);

    $config = $user->configuracionRutina;

    if ($config->nivel_experiencia === 'principiante') {
        return $this->generarFase1($user, $config->frecuencia_semanal);
    }

    return $this->generarFase2($user, $config->objetivo, $config->frecuencia_semanal);
}

    private function generarFase1(User $user, int $frecuencia): Rutina
    {
        $rutina = Rutina::create([
            'user_id' => $user->id,
            'tipo' => 'fase1',
            'bloque_actual' => 1,
            'activa' => true,
        ]);

        // Fase 1: full-body, se repite el mismo contenido tantas veces
        // como días eligió el usuario (3.1-bis, ya cerrado: frecuencia
        // se respeta tal cual, sin restricción adicional).
        $ejerciciosFase1 = Ejercicio::where('complejidad', '!=', 'libre')->get();

        for ($dia = 1; $dia <= $frecuencia; $dia++) {
            $diaRutina = DiaRutina::create([
                'rutina_id' => $rutina->id,
                'nombre' => "Full body — día {$dia}",
                'orden' => $dia,
            ]);

            foreach ($ejerciciosFase1 as $ejercicio) {
                EjercicioRutina::create([
                    'dia_rutina_id' => $diaRutina->id,
                    'ejercicio_id' => $ejercicio->id,
                    'series' => 3,
                    'reps_objetivo' => 12, // Fase 1: 12-15 reps, peso ligero — fijo, sin doble progresión
                    'fase_progresion' => 'reps',
                    'avanzo_ultima_vez' => null,
                ]);
            }
        }

        return $rutina;
    }

  private function generarFase2(User $user, string $objetivo, int $frecuencia): Rutina
{
    $rutina = Rutina::create([
        'user_id' => $user->id,
        'tipo' => 'fase2',
        'bloque_actual' => 1,
        'activa' => true,
    ]);

    $division = $this->obtenerDivisionDias($frecuencia);
    $repsInicial = $this->repsInicialPorObjetivo($objetivo);
    $faseInicial = $objetivo === 'fuerza' ? 'peso' : 'reps';

    foreach ($division as $orden => $clave) {
    $diaRutina = DiaRutina::create([
        'rutina_id' => $rutina->id,
        'nombre' => $this->nombreDiaLegible($clave),
        'orden' => $orden + 1,
    ]);

    $gruposMuscularesDia = $this->gruposMuscularesPorDia($clave);
    $ejerciciosDia = Ejercicio::whereIn('grupo_muscular', $gruposMuscularesDia)->get();

    foreach ($ejerciciosDia as $ejercicio) {
        EjercicioRutina::create([
            'dia_rutina_id' => $diaRutina->id,
            'ejercicio_id' => $ejercicio->id,
            'series' => $this->seriesInicialPorObjetivo($objetivo),
            'reps_objetivo' => $repsInicial,
            'fase_progresion' => $faseInicial,
            'avanzo_ultima_vez' => null,
        ]);
    }
}

    return $rutina;
}

private function obtenerDivisionDias(int $frecuencia): array
{
    return match ($frecuencia) {
        3 => ['pierna', 'empuje', 'traccion'],
        4 => ['empuje', 'traccion', 'pierna', 'empuje'],
        5 => ['empuje', 'traccion', 'pierna', 'empuje', 'traccion'],
        6 => ['empuje', 'traccion', 'pierna', 'empuje', 'traccion', 'pierna'],
        default => ['empuje', 'traccion', 'pierna'],
    };
}

private function nombreDiaLegible(string $clave): string
{
    return match ($clave) {
        'empuje' => 'Empuje',
        'traccion' => 'Tracción',
        'pierna' => 'Pierna',
        default => ucfirst($clave),
    };
}

private function gruposMuscularesPorDia(string $clave): array
{
    return match ($clave) {
        'empuje' => ['Pecho', 'Hombro'],
        'traccion' => ['Espalda', 'Brazo'],
        'pierna' => ['Pierna'],
        default => [],
    };
}

    private function repsInicialPorObjetivo(string $objetivo): int
    {
        return match ($objetivo) {
            'hipertrofia' => 8,
            'fuerza' => 5, // reps fijas, no sube — ver doble progresión Fuerza
            'resistencia' => 15,
        };
    }

    private function seriesInicialPorObjetivo(string $objetivo): int
    {
        return match ($objetivo) {
            'hipertrofia' => 3,
            'fuerza' => 3,
            'resistencia' => 3,
        };
    }
}