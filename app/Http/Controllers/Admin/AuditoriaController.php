<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Recomendacion;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AuditoriaController extends Controller
{
    public function index(Request $request)
    {
        $dias = $request->input('dias', 'todo');

        return Inertia::render('admin/auditoria/Index', [
            'porRegla' => $this->agregadoPorRegla($dias),
            'porUsuario' => $this->desglosePorUsuario($dias),
            'periodoActual' => $dias,
        ]);
    }

    private function consultaBase(string $dias)
    {
        $query = Recomendacion::query();

        if ($dias !== 'todo') {
            $query->where('created_at', '>=', now()->subDays((int) $dias));
        }

        return $query;
    }

    private function agregadoPorRegla(string $dias): array
    {
        $reglas = ['fatiga', 'sobrecarga', 'estancamiento', 'progresion_positiva'];

        return collect($reglas)->map(function ($regla) use ($dias) {
            $disparos = $this->consultaBase($dias)->where('regla', $regla)->count();
            $aplicadas = $this->consultaBase($dias)->where('regla', $regla)->where('estado', 'aplicada')->count();
            $pospuestas = $this->consultaBase($dias)->where('regla', $regla)->where('estado', 'pospuesta')->count();

            $tasaAplicacion = $disparos > 0 ? round(($aplicadas / $disparos) * 100, 1) : 0;

            return [
                'regla' => $regla,
                'disparos' => $disparos,
                'aplicadas' => $aplicadas,
                'pospuestas' => $pospuestas,
                'tasa_aplicacion' => $tasaAplicacion,
            ];
        })->values()->all();
    }

    private function desglosePorUsuario(string $dias): array
    {
        $recomendaciones = $this->consultaBase($dias)
            ->with('ejercicioRutina.diaRutina.rutina.user')
            ->get();

        $porUsuario = $recomendaciones->groupBy(function ($rec) {
            return $rec->ejercicioRutina?->diaRutina?->rutina?->user?->id;
        })->filter(function ($grupo, $userId) {
            return $userId !== null;
        });

        return $porUsuario->map(function ($grupo) {
            $user = $grupo->first()->ejercicioRutina->diaRutina->rutina->user;

            return [
                'usuario' => $user->name,
                'fatiga' => $grupo->where('regla', 'fatiga')->count(),
                'sobrecarga' => $grupo->where('regla', 'sobrecarga')->count(),
                'estancamiento' => $grupo->where('regla', 'estancamiento')->count(),
                'progresion_positiva' => $grupo->where('regla', 'progresion_positiva')->count(),
                'total' => $grupo->count(),
            ];
        })->sortByDesc('total')->values()->all();
    }
}