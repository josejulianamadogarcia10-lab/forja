<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Ejercicio;
use App\Models\HistorialCambio;
use App\Models\TipoEquipo;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class TipoEquipoController extends Controller
{
    private const ETIQUETA = [
        'libre' => 'Libre',
        'maquina_guiada' => 'Máquina guiada',
        'peso_corporal' => 'Peso corporal',
    ];

    public function index()
    {
        return Inertia::render('admin/catalogos/TipoEquipo', [
            'tipos' => TipoEquipo::withCount(['ejercicios', 'maquinas'])->orderBy('nombre')->get(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nombre' => 'required|string|max:255|unique:tipos_equipo,nombre',
            'complejidad' => 'required|in:libre,maquina_guiada,peso_corporal',
        ]);

        TipoEquipo::create($validated);
        HistorialCambio::registrar('Agregó tipo de equipo', $validated['nombre'], null, self::ETIQUETA[$validated['complejidad']]);

        return back()->with('success', 'Tipo de equipo agregado.');
    }

    public function update(Request $request, TipoEquipo $tipoEquipo)
    {
        $validated = $request->validate([
            'nombre' => ['required', 'string', 'max:255', Rule::unique('tipos_equipo', 'nombre')->ignore($tipoEquipo->id)],
            'complejidad' => 'required|in:libre,maquina_guiada,peso_corporal',
        ]);

        $anterior = "{$tipoEquipo->nombre} ({$this->etiqueta($tipoEquipo->complejidad)})";
        $cambioComplejidad = $tipoEquipo->complejidad !== $validated['complejidad'];

        $tipoEquipo->update($validated);

        // La complejidad de cada ejercicio se guarda copiada del equipo: se mantiene sincronizada.
        if ($cambioComplejidad) {
            Ejercicio::where('tipo_equipo_id', $tipoEquipo->id)->update(['complejidad' => $validated['complejidad']]);
        }

        $nuevo = "{$validated['nombre']} ({$this->etiqueta($validated['complejidad'])})";

        if ($anterior !== $nuevo) {
            HistorialCambio::registrar('Editó tipo de equipo', 'Tipo de equipo', $anterior, $nuevo);
        }

        return back()->with('success', 'Tipo de equipo actualizado.');
    }

    public function destroy(TipoEquipo $tipoEquipo)
    {
        if ($tipoEquipo->ejercicios()->exists() || $tipoEquipo->maquinas()->exists()) {
            return back()->withErrors(['catalogo' => 'No se puede eliminar: hay ejercicios o máquinas que usan este equipo.']);
        }

        $nombre = $tipoEquipo->nombre;
        $tipoEquipo->delete();
        HistorialCambio::registrar('Eliminó tipo de equipo', $nombre);

        return back()->with('success', 'Tipo de equipo eliminado.');
    }

    private function etiqueta(string $complejidad): string
    {
        return self::ETIQUETA[$complejidad] ?? $complejidad;
    }
}
