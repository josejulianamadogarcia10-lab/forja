<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PatronMovimiento;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PatronMovimientoController extends Controller
{
    public function index()
    {
        return Inertia::render('admin/catalogos/PatronMovimiento', [
            'patrones' => PatronMovimiento::withCount('ejercicios')->get(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nombre' => 'required|string|max:255|unique:patrones_movimiento,nombre',
        ]);

        PatronMovimiento::create($validated);

        return back()->with('success', 'Patrón de movimiento agregado.');
    }

    public function destroy(PatronMovimiento $patronMovimiento)
    {
        if ($patronMovimiento->ejercicios()->exists()) {
            return back()->withErrors(['patron' => 'No se puede eliminar: hay ejercicios que lo usan.']);
        }

        $patronMovimiento->delete();

        return back()->with('success', 'Patrón eliminado.');
    }
}