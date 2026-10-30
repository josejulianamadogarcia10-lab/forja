<?php

namespace App\Http\Controllers;

use App\Models\Ejercicio;
use App\Models\EjercicioRutina;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SustitucionController extends Controller
{
    public function opciones(EjercicioRutina $ejercicioRutina)
{
    abort_unless((int) $ejercicioRutina->diaRutina->rutina->user_id === (int) auth()->id(), 403);

    $ejercicioRutina->load('ejercicio');

        $alternativas = Ejercicio::where('grupo_muscular', $ejercicioRutina->ejercicio->grupo_muscular)
            ->where('id', '!=', $ejercicioRutina->ejercicio_id)
            ->get();

        return Inertia::render('rutina/Sustituir', [
            'ejercicioRutina' => $ejercicioRutina,
            'alternativas' => $alternativas,
        ]);
    }

    public function sustituir(Request $request, EjercicioRutina $ejercicioRutina)
{
    abort_unless((int) $ejercicioRutina->diaRutina->rutina->user_id === (int) auth()->id(), 403);

    $validated = $request->validate([
            'nuevo_ejercicio_id' => 'required|exists:ejercicios,id',
        ]);

        $nuevoEjercicio = Ejercicio::findOrFail($validated['nuevo_ejercicio_id']);
        $ejercicioRutina->load('ejercicio');

        if ($nuevoEjercicio->grupo_muscular !== $ejercicioRutina->ejercicio->grupo_muscular) {
            return back()->withErrors(['nuevo_ejercicio_id' => 'El ejercicio debe ser del mismo grupo muscular.']);
        }

        $esPrimeraSustitucion = !$ejercicioRutina->fue_sustituido;

        if ($ejercicioRutina->fase_progresion === 'reps') {
            // Fase de reps: mismo peso, reps reducidas en 1-2
            $ejercicioRutina->reps_objetivo = max(1, $ejercicioRutina->reps_objetivo - 2);
        } else {
            // Fase de peso: mismas reps, peso reducido 10%
            if ($ejercicioRutina->peso_actual_kg) {
                $ejercicioRutina->peso_actual_kg = round($ejercicioRutina->peso_actual_kg * 0.90, 2);
            }
        }

        if ($esPrimeraSustitucion) {
            $ejercicioRutina->series = max(1, $ejercicioRutina->series - 1);
        }

        $ejercicioRutina->ejercicio_id = $nuevoEjercicio->id;
        $ejercicioRutina->fue_sustituido = true;
        $ejercicioRutina->save();

        return redirect()->route('rutina.mostrar')->with('success', 'Ejercicio sustituido.');
    }
}