<?php

namespace App\Http\Controllers;

use App\Models\ConfiguracionRutina;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class ConfiguracionRutinaController extends Controller
{
    public function create()
    {
        return Inertia::render('rutina/Configurar');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'objetivo' => ['required', Rule::in(['hipertrofia', 'fuerza', 'resistencia'])],
            'nivel_experiencia' => ['required', Rule::in(['principiante', 'intermedio', 'avanzado'])],
            'frecuencia_semanal' => ['required', 'integer', 'min:3', 'max:6'],
            'unidad_peso_preferida' => ['required', Rule::in(['kg', 'lb'])],
        ]);

   
        if ($validated['nivel_experiencia'] === 'principiante' && $validated['objetivo'] === 'fuerza') {
            return back()->withErrors([
                'objetivo' => 'El objetivo Fuerza no está disponible para nivel Principiante.',
            ]);
        }

        $request->user()->configuracionRutina()->updateOrCreate([], $validated);

        return redirect()->route('rutina.configurar')->with('success', 'Configuración guardada.');
    }
}