<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;

class HistorialController extends Controller
{
    public function index(Request $request)
    {
        $sesiones = $request->user()->sesiones()
            ->whereNotNull('finalizada_at')
            ->with(['diaRutina', 'series.ejercicioRutina.ejercicio'])
            ->orderByDesc('finalizada_at')
            ->get();

        return Inertia::render('historial/Index', [
            'sesiones' => $sesiones,
        ]);
    }
}