<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\HistorialCambio;
use App\Models\PatronMovimiento;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class PatronMovimientoController extends Controller
{
    public function index()
    {
        return Inertia::render('admin/catalogos/PatronMovimiento', [
            'patrones' => PatronMovimiento::withCount('ejercicios')->orderBy('nombre')->get(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nombre' => 'required|string|max:255|unique:patrones_movimiento,nombre',
        ]);

        PatronMovimiento::create($validated);
        HistorialCambio::registrar('Agregó patrón de movimiento', $validated['nombre']);

        return back()->with('success', 'Patrón de movimiento agregado.');
    }

    public function update(Request $request, PatronMovimiento $patronMovimiento)
    {
        $validated = $request->validate([
            'nombre' => ['required', 'string', 'max:255', Rule::unique('patrones_movimiento', 'nombre')->ignore($patronMovimiento->id)],
        ]);

        $anterior = $patronMovimiento->nombre;

        if ($anterior !== $validated['nombre']) {
            $patronMovimiento->update($validated);
            HistorialCambio::registrar('Renombró patrón de movimiento', 'Patrón de movimiento', $anterior, $validated['nombre']);
        }

        return back()->with('success', 'Patrón actualizado.');
    }

    public function destroy(PatronMovimiento $patronMovimiento)
    {
        if ($patronMovimiento->ejercicios()->exists()) {
            return back()->withErrors(['catalogo' => 'No se puede eliminar: hay ejercicios que usan este patrón.']);
        }

        $nombre = $patronMovimiento->nombre;
        $patronMovimiento->delete();
        HistorialCambio::registrar('Eliminó patrón de movimiento', $nombre);

        return back()->with('success', 'Patrón eliminado.');
    }
}
