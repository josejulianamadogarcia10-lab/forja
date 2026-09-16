<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\TaxonomiaMusculo;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TaxonomiaMusculoController extends Controller
{
    public function index()
    {
        $musculos = TaxonomiaMusculo::withCount('ejercicios')->get();

        return Inertia::render('admin/taxonomia/Index', [
            'musculos' => $musculos,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nombre' => 'required|string|max:255|unique:taxonomia_musculos,nombre',
            'tamano' => 'required|in:grande,mediano,pequeno',
        ]);

        TaxonomiaMusculo::create($validated);

        return back()->with('success', 'Músculo agregado.');
    }

 public function update(Request $request, TaxonomiaMusculo $taxonomiaMusculo)
{
    $validated = $request->validate([
        'tamano' => 'required|in:grande,mediano,pequeno',
    ]);

    $tamanoAnterior = $taxonomiaMusculo->tamano;

    $taxonomiaMusculo->update($validated);

    \App\Models\HistorialCambio::registrar(
        'Cambió tamaño de músculo',
        $taxonomiaMusculo->nombre,
        $tamanoAnterior,
        $validated['tamano']
    );

    return back()->with('success', 'Tamaño actualizado — el cambio ya afecta a los ejercicios que usan este músculo.');
}
}