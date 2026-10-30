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
        $query = Ejercicio::with(['patronMovimiento', 'tipoEquipo', 'musculoPrincipal'])->withCount('ejerciciosRutina');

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
            'patron_movimiento_id' => 'required|exists:patrones_movimiento,id',
            'tipo_equipo_id' => 'required|exists:tipos_equipo,id',
            'musculo_principal_id' => 'required|exists:taxonomia_musculos,id',
            'requiere_peso' => 'required|boolean',
        ]);

        // El grupo muscular no lo envía el formulario: se toma del músculo principal elegido.
        $musculo = TaxonomiaMusculo::findOrFail($validated['musculo_principal_id']);

        if (!$musculo->grupo_muscular) {
            return back()->withErrors([
                'musculo_principal_id' => 'Este músculo no tiene grupo muscular asignado. Asígnalo primero en la Taxonomía de músculos.',
            ])->withInput();
        }

        $validated['grupo_muscular'] = $musculo->grupo_muscular;

        // La complejidad no la envía el formulario — se deriva del tipo de equipo elegido
        $tipoEquipo = TipoEquipo::findOrFail($validated['tipo_equipo_id']);
        $validated['complejidad'] = $tipoEquipo->complejidad;

        $ejercicio = Ejercicio::create($validated);
        \App\Models\HistorialCambio::registrar('Agregó ejercicio', $ejercicio->nombre);

        return redirect()->route('admin.ejercicios.index');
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
            'patron_movimiento_id' => 'required|exists:patrones_movimiento,id',
            'tipo_equipo_id' => 'required|exists:tipos_equipo,id',
            'musculo_principal_id' => 'required|exists:taxonomia_musculos,id',
            'requiere_peso' => 'required|boolean',
        ]);

        // El grupo muscular no lo envía el formulario: se toma del músculo principal elegido.
        $musculo = TaxonomiaMusculo::findOrFail($validated['musculo_principal_id']);

        if ($musculo->grupo_muscular) {
            $validated['grupo_muscular'] = $musculo->grupo_muscular;
        } elseif ((int) $validated['musculo_principal_id'] === (int) $ejercicio->musculo_principal_id) {
            // Músculo sin grupo asignado y sin cambio de músculo: se conserva el grupo actual del ejercicio.
            $validated['grupo_muscular'] = $ejercicio->grupo_muscular;
        } else {
            return back()->withErrors([
                'musculo_principal_id' => 'Este músculo no tiene grupo muscular asignado. Asígnalo primero en la Taxonomía de músculos.',
            ]);
        }

        $tipoEquipo = TipoEquipo::findOrFail($validated['tipo_equipo_id']);
        $validated['complejidad'] = $tipoEquipo->complejidad;

        $ejercicio->update($validated);
        \App\Models\HistorialCambio::registrar('Editó ejercicio', $ejercicio->nombre);

        return redirect()->route('admin.ejercicios.index');
    }

    public function destroy(Ejercicio $ejercicio)
{
    if (\App\Models\EjercicioRutina::where('ejercicio_id', $ejercicio->id)->exists()) {
        return back()->withErrors([
            'eliminar' => 'No se puede eliminar: el ejercicio está en uso en una o más rutinas.',
        ]);
    }

    $nombre = $ejercicio->nombre;
    $ejercicio->delete();
    \App\Models\HistorialCambio::registrar('Eliminó ejercicio', $nombre);

    return redirect()->route('admin.ejercicios.index');
}
}