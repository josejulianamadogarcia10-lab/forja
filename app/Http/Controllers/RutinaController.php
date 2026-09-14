<?php

namespace App\Http\Controllers;

use App\Services\GeneradorRutinaService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class RutinaController extends Controller
{
    public function __construct(private GeneradorRutinaService $generador) {}

    public function generar(Request $request)
    {
        $rutina = $this->generador->generarRutinaInicial($request->user());

        return redirect()->route('rutina.mostrar')->with('success', 'Rutina generada.');
    }

    public function mostrar(Request $request)
{
    $rutina = $request->user()->rutinaActiva()->with([
        'dias.ejercicios.ejercicio',
        'dias.ejercicios.recomendaciones' => function ($q) {
            $q->whereIn('estado', ['pendiente', 'aplicada'])->latest();
        },
    ])->first();

    return Inertia::render('rutina/Mostrar', [
        'rutina' => $rutina,
    ]);
}
}