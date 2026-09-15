<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\TipoEquipo;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TipoEquipoController extends Controller
{
    public function index()
    {
        return Inertia::render('admin/catalogos/TipoEquipo', [
            'tipos' => TipoEquipo::withCount('ejercicios')->get(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nombre' => 'required|string|max:255|unique:tipos_equipo,nombre',
            'complejidad' => 'required|in:libre,maquina_guiada,peso_corporal',
        ]);

        TipoEquipo::create($validated);

        return back()->with('success', 'Tipo de equipo agregado.');
    }
}