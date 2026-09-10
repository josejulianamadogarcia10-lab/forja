<?php

namespace App\Http\Controllers;

use App\Models\Ejercicio;
use App\Models\PatronMovimiento;
use App\Models\TipoEquipo;
use App\Models\TaxonomiaMusculo;
use Illuminate\Http\Request;
use Inertia\Inertia;

class EjercicioController extends Controller
{
    public function index(Request $request)
    {
        $query = Ejercicio::with(['patronMovimiento', 'tipoEquipo', 'musculoPrincipal']);

        if ($request->boolean('solo_fase1')) {
            $query->whereHas('tipoEquipo', function ($q) {
                $q->whereIn('complejidad', ['maquina_guiada', 'peso_corporal']);
            });
        }

        return Inertia::render('ejercicios/Index', [
            'ejercicios' => $query->get(),
        ]);
    }

    public function create()
    {
        return Inertia::render('ejercicios/Create', [
            'patronesMovimiento' => PatronMovimiento::all(),
            'tiposEquipo' => TipoEquipo::all(),
            'musculos' => TaxonomiaMusculo::all(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nombre' => 'required|string|max:255',
            'grupo_muscular' => 'required|string|max:255',
            'patron_movimiento_id' => 'required|exists:patrones_movimiento,id',
            'tipo_equipo_id' => 'required|exists:tipos_equipo,id',
            'musculo_principal_id' => 'required|exists:taxonomia_musculos,id',
        ]);

        // La complejidad no la envía el formulario — se deriva del tipo de equipo elegido
        $tipoEquipo = TipoEquipo::findOrFail($validated['tipo_equipo_id']);
        $validated['complejidad'] = $tipoEquipo->complejidad;

        Ejercicio::create($validated);

        return redirect()->route('ejercicios.index');
    }

    public function edit(Ejercicio $ejercicio)
    {
        return Inertia::render('ejercicios/Edit', [
            'ejercicio' => $ejercicio,
            'patronesMovimiento' => PatronMovimiento::all(),
            'tiposEquipo' => TipoEquipo::all(),
            'musculos' => TaxonomiaMusculo::all(),
        ]);
    }

    public function update(Request $request, Ejercicio $ejercicio)
    {
        $validated = $request->validate([
            'nombre' => 'required|string|max:255',
            'grupo_muscular' => 'required|string|max:255',
            'patron_movimiento_id' => 'required|exists:patrones_movimiento,id',
            'tipo_equipo_id' => 'required|exists:tipos_equipo,id',
            'musculo_principal_id' => 'required|exists:taxonomia_musculos,id',
        ]);

        $tipoEquipo = TipoEquipo::findOrFail($validated['tipo_equipo_id']);
        $validated['complejidad'] = $tipoEquipo->complejidad;

        $ejercicio->update($validated);

        return redirect()->route('ejercicios.index');
    }

    public function destroy(Ejercicio $ejercicio)
    {
        $ejercicio->delete();
        return redirect()->route('ejercicios.index');
    }
}