<?php

namespace App\Http\Controllers;

use App\Models\ConfiguracionRutina;
use App\Services\GeneradorRutinaService;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class ConfiguracionRutinaController extends Controller
{
    public function __construct(private GeneradorRutinaService $generador) {}

    public function create(Request $request)
    {
        return Inertia::render('rutina/Configurar', [
            'tieneRutinaActiva' => $request->user()->rutinaActiva()->exists(),
        ]);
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

        // Generar una rutina nueva reemplaza la activa: se pierde el avance de
        // bloque y los pesos de la rutina actual (el historial se conserva).
        if ($request->user()->rutinaActiva()->exists() && !$request->boolean('confirmar_reemplazo')) {
            return back()->withErrors([
                'confirmar_reemplazo' => 'Confirmá que querés reemplazar tu rutina actual.',
            ]);
        }

        $request->user()->configuracionRutina()->updateOrCreate([], $validated);

        // Ahora sí: generamos la rutina como parte de esta misma acción.
        $this->generador->generarRutinaInicial($request->user());

        return redirect()->route('rutina.mostrar')->with('success', 'Rutina generada.');
    }
}