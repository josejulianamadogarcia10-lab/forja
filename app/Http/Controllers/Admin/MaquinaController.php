<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Maquina;
use App\Models\TipoEquipo;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MaquinaController extends Controller
{
    public function index()
    {
        $tipoMaquina = TipoEquipo::where('nombre', 'Máquina')->first();

        return Inertia::render('admin/catalogos/Maquina', [
            'maquinas' => Maquina::with('tipoEquipo')->get(),
            'tipoMaquinaExiste' => $tipoMaquina !== null,
        ]);
    }

    public function store(Request $request)
    {
        $tipoMaquina = TipoEquipo::where('nombre', 'Máquina')->first();

        if (!$tipoMaquina) {
            return back()->withErrors(['nombre' => 'Primero debe existir el tipo de equipo "Máquina".']);
        }

        $validated = $request->validate([
            'nombre' => 'required|string|max:255',
        ]);

        Maquina::create([
            'nombre' => $validated['nombre'],
            'tipo_equipo_id' => $tipoMaquina->id,
        ]);

        return back()->with('success', 'Máquina agregada.');
    }
}