<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Ejercicio;
use App\Models\HistorialCambio;
use App\Models\TaxonomiaMusculo;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class TaxonomiaMusculoController extends Controller
{
    public function index()
    {
        return Inertia::render('admin/taxonomia/Index', [
            'musculos' => TaxonomiaMusculo::withCount('ejercicios')->orderBy('nombre')->get(),
            'gruposMusculares' => Ejercicio::GRUPOS_MUSCULARES,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nombre' => 'required|string|max:255|unique:taxonomia_musculos,nombre',
            'tamano' => 'required|in:grande,mediano,pequeno',
            'grupo_muscular' => ['required', Rule::in(Ejercicio::GRUPOS_MUSCULARES)],
        ]);

        TaxonomiaMusculo::create($validated);
        HistorialCambio::registrar('Agregó músculo', $validated['nombre'], null, "{$validated['tamano']} · {$validated['grupo_muscular']}");

        return back()->with('success', 'Músculo agregado.');
    }

    public function update(Request $request, TaxonomiaMusculo $taxonomiaMusculo)
    {
        $validated = $request->validate([
            'nombre' => ['required', 'string', 'max:255', Rule::unique('taxonomia_musculos', 'nombre')->ignore($taxonomiaMusculo->id)],
            'tamano' => 'required|in:grande,mediano,pequeno',
            'grupo_muscular' => ['required', Rule::in(Ejercicio::GRUPOS_MUSCULARES)],
        ]);

        $nombreAnterior = $taxonomiaMusculo->nombre;
        $tamanoAnterior = $taxonomiaMusculo->tamano;
        $grupoAnterior = $taxonomiaMusculo->grupo_muscular;

        $taxonomiaMusculo->update($validated);

        // El ejercicio guarda una copia del grupo de su músculo: se mantiene sincronizada.
        if ($grupoAnterior !== $validated['grupo_muscular']) {
            Ejercicio::where('musculo_principal_id', $taxonomiaMusculo->id)
                ->update(['grupo_muscular' => $validated['grupo_muscular']]);
            HistorialCambio::registrar('Cambió grupo de músculo', $validated['nombre'], $grupoAnterior ?? 'Sin asignar', $validated['grupo_muscular']);
        }

        if ($tamanoAnterior !== $validated['tamano']) {
            HistorialCambio::registrar('Cambió tamaño de músculo', $validated['nombre'], $tamanoAnterior, $validated['tamano']);
        }

        if ($nombreAnterior !== $validated['nombre']) {
            HistorialCambio::registrar('Renombró músculo', 'Músculo', $nombreAnterior, $validated['nombre']);
        }

        return back()->with('success', 'Músculo actualizado — el cambio ya afecta a los ejercicios que lo usan.');
    }

    public function destroy(TaxonomiaMusculo $taxonomiaMusculo)
    {
        if ($taxonomiaMusculo->ejercicios()->exists()) {
            return back()->withErrors(['catalogo' => 'No se puede eliminar: hay ejercicios que usan este músculo.']);
        }

        $nombre = $taxonomiaMusculo->nombre;
        $taxonomiaMusculo->delete();
        HistorialCambio::registrar('Eliminó músculo', $nombre);

        return back()->with('success', 'Músculo eliminado.');
    }
}
