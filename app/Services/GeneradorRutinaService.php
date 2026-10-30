<?php

namespace App\Services;

use App\Models\User;
use App\Models\Rutina;
use App\Models\DiaRutina;
use App\Models\EjercicioRutina;
use App\Models\Ejercicio;
use Illuminate\Support\Collection;

class GeneradorRutinaService
{
    // Máximo de ejercicios por día, en ambas fases.
    private const TOPE_EJERCICIOS_DIA = 6;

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

    /**
     * Cierra la rutina de Fase 1 y crea la de Fase 2 con el objetivo y la
     * frecuencia de la configuración. Los pesos registrados en Fase 1 se
     * heredan por ejercicio como punto de partida (conservador: eran ligeros).
     */
    public function transicionarAFase2(Rutina $fase1): Rutina
    {
        $user = $fase1->user;
        $config = $user->configuracionRutina;

        $pesosPrevios = EjercicioRutina::whereIn(
            'dia_rutina_id',
            $fase1->dias()->pluck('id')
        )
            ->whereNotNull('peso_actual_kg')
            ->orderBy('id')
            ->pluck('peso_actual_kg', 'ejercicio_id')
            ->all();

        $fase1->update(['activa' => false]);

        return $this->generarFase2(
            $user,
            $config->objetivo,
            $config->frecuencia_semanal,
            $pesosPrevios
        );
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
        $ejerciciosFase1 = $this->seleccionarEjerciciosFase1();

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

  private function generarFase2(User $user, string $objetivo, int $frecuencia, array $pesosPrevios = []): Rutina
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
    $ejerciciosDia = $this->seleccionarEjerciciosDia($gruposMuscularesDia);

    foreach ($ejerciciosDia as $ejercicio) {
        EjercicioRutina::create([
            'dia_rutina_id' => $diaRutina->id,
            'ejercicio_id' => $ejercicio->id,
            'series' => $this->seriesInicialPorObjetivo($objetivo),
            'reps_objetivo' => $repsInicial,
            'peso_actual_kg' => $pesosPrevios[$ejercicio->id] ?? null,
            'fase_progresion' => $faseInicial,
            'avanzo_ultima_vez' => null,
        ]);
    }
}

    return $rutina;
}

/**
 * Fase 1: entre los ejercicios guiados o de peso corporal, uno por patrón de movimiento.
 * Dentro de cada patrón gana la máquina guiada sobre el peso corporal y, a igualdad, el de menor id.
 * Los patrones se recorren por id y se toman como máximo TOPE_EJERCICIOS_DIA.
 */
private function seleccionarEjerciciosFase1(): Collection
{
    $prioridad = ['maquina_guiada' => 0, 'peso_corporal' => 1];

    return Ejercicio::whereIn('complejidad', array_keys($prioridad))
        ->get()
        ->groupBy('patron_movimiento_id')
        ->sortKeys()
        ->map(fn (Collection $grupo) => $grupo
            ->sort(fn ($a, $b) => [$prioridad[$a->complejidad], $a->id] <=> [$prioridad[$b->complejidad], $b->id])
            ->first())
        ->values()
        ->take(self::TOPE_EJERCICIOS_DIA);
}

/**
 * Fase 2, en tres pasos y siempre en el mismo orden (dos generaciones dan el mismo resultado):
 *  1. Un ejercicio por patrón de movimiento (el de menor id).
 *  2. Si quedan lugares, un ejercicio por cada músculo que aún no apareció, empezando por los grandes.
 *  3. Si todavía quedan lugares, los demás ejercicios, de músculos grandes a pequeños y luego por id.
 */
private function seleccionarEjerciciosDia(array $grupos): Collection
{
    $tamano = ['grande' => 0, 'mediano' => 1, 'pequeno' => 2];
    $orden = fn ($a, $b) => [$tamano[$a->musculoPrincipal->tamano] ?? 3, $a->id] <=> [$tamano[$b->musculoPrincipal->tamano] ?? 3, $b->id];

    $candidatos = Ejercicio::with('musculoPrincipal')
        ->whereIn('grupo_muscular', $grupos)
        ->orderBy('id')
        ->get();

    // Paso 1: un ejercicio por patrón.
    $seleccion = $candidatos
        ->groupBy('patron_movimiento_id')
        ->sortKeys()
        ->map(fn (Collection $grupo) => $grupo->first())
        ->values()
        ->take(self::TOPE_EJERCICIOS_DIA);

    // Paso 2: músculos que todavía no están representados.
    $faltan = self::TOPE_EJERCICIOS_DIA - $seleccion->count();

    if ($faltan > 0) {
        $musculosCubiertos = $seleccion->pluck('musculo_principal_id');
        $idsElegidos = $seleccion->pluck('id');

        $nuevosMusculos = $candidatos
            ->reject(fn ($e) => $idsElegidos->contains($e->id) || $musculosCubiertos->contains($e->musculo_principal_id))
            ->groupBy('musculo_principal_id')
            ->map(fn (Collection $grupo) => $grupo->first())
            ->sort($orden)
            ->take($faltan);

        $seleccion = $seleccion->concat($nuevosMusculos)->values();
    }

    // Paso 3: se completa con el resto.
    $faltan = self::TOPE_EJERCICIOS_DIA - $seleccion->count();

    if ($faltan > 0) {
        $idsElegidos = $seleccion->pluck('id');

        $resto = $candidatos
            ->reject(fn ($e) => $idsElegidos->contains($e->id))
            ->sort($orden)
            ->take($faltan);

        $seleccion = $seleccion->concat($resto)->values();
    }

    return $seleccion;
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