<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\HistorialCambio;
use App\Models\Maquina;
use App\Models\TipoEquipo;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MaquinaController extends Controller
{
    public function index()
    {
        return Inertia::render('admin/catalogos/Maquina', [
            'maquinas' => Maquina::with('tipoEquipo:id,nombre')->orderBy('nombre')->get(),
            'tiposEquipo' => TipoEquipo::orderBy('nombre')->get(['id', 'nombre']),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nombre' => 'required|string|max:255',
            'tipo_equipo_id' => 'required|exists:tipos_equipo,id',
        ]);

        $maquina = Maquina::create($validated);
        HistorialCambio::registrar('Agregó máquina', $maquina->nombre, null, $maquina->tipoEquipo->nombre);

        return back()->with('success', 'Máquina agregada.');
    }

    public function update(Request $request, Maquina $maquina)
    {
        $validated = $request->validate([
            'nombre' => 'required|string|max:255',
            'tipo_equipo_id' => 'required|exists:tipos_equipo,id',
        ]);

        $anterior = "{$maquina->nombre} ({$maquina->tipoEquipo->nombre})";
        $maquina->update($validated);
        $maquina->load('tipoEquipo');
        $nuevo = "{$maquina->nombre} ({$maquina->tipoEquipo->nombre})";

        if ($anterior !== $nuevo) {
            HistorialCambio::registrar('Editó máquina', 'Máquina', $anterior, $nuevo);
        }

        return back()->with('success', 'Máquina actualizada.');
    }

    public function destroy(Maquina $maquina)
    {
        $nombre = $maquina->nombre;
        $maquina->delete();
        HistorialCambio::registrar('Eliminó máquina', $nombre);

        return back()->with('success', 'Máquina eliminada.');
    }
}
