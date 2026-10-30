<?php

namespace App\Http\Controllers;

use App\Models\DiaRutina;
use App\Models\EjercicioRutina;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ReubicacionController extends Controller
{
    public function opciones(EjercicioRutina $ejercicioRutina)
    {
        abort_unless((int) $ejercicioRutina->diaRutina->rutina->user_id === (int) auth()->id(), 403);
        $ejercicioRutina->load(['ejercicio', 'diaRutina.rutina']);

        $otrosDias = DiaRutina::where('rutina_id', $ejercicioRutina->diaRutina->rutina_id)
            ->where('id', '!=', $ejercicioRutina->dia_rutina_id)
            ->orderBy('orden')
            ->get();

        return Inertia::render('rutina/Reubicar', [
            'ejercicioRutina' => $ejercicioRutina,
            'otrosDias' => $otrosDias,
        ]);
    }

    public function reubicar(Request $request, EjercicioRutina $ejercicioRutina)
    {
        abort_unless((int) $ejercicioRutina->diaRutina->rutina->user_id === (int) auth()->id(), 403);
        $validated = $request->validate([
            'nuevo_dia_rutina_id' => 'required|exists:dias_rutina,id',
        ]);

        $ejercicioRutina->diaRutina; // ya cargado por el route model binding, solo por claridad
        $nuevoDia = DiaRutina::findOrFail($validated['nuevo_dia_rutina_id']);

        if ($nuevoDia->rutina_id !== $ejercicioRutina->diaRutina->rutina_id) {
            return back()->withErrors(['nuevo_dia_rutina_id' => 'El día debe pertenecer a la misma rutina.']);
        }

        // A propósito, no tocamos ningún otro campo — la progresión,
        // racha, peso, todo se conserva intacto al mover de día.
        $ejercicioRutina->dia_rutina_id = $nuevoDia->id;
        $ejercicioRutina->save();

        return redirect()->route('rutina.mostrar')->with('success', 'Ejercicio movido de día.');
    }
}