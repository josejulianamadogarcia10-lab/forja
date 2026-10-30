<?php

namespace App\Http\Controllers;

use App\Models\Recomendacion;
use App\Services\ProgresionService;
use Illuminate\Http\Request;

class RecomendacionController extends Controller
{
    public function __construct(private ProgresionService $progresion) {}

    public function aplicar(Request $request, Recomendacion $recomendacion)
    {
        abort_unless((int) $recomendacion->ejercicioRutina->diaRutina->rutina->user_id === (int) $request->user()->id, 403);
        if ($recomendacion->estado !== 'pendiente') {
            return back()->withErrors(['recomendacion' => 'Esta recomendación ya fue resuelta.']);
        }

        if ($recomendacion->regla !== 'sobrecarga') {
            return back(); // las otras 3 ya se aplicaron solas, no hay nada que hacer acá
        }

        $recomendacion->update([
            'estado' => 'aplicada',
            'aplicada_hasta_bloque' => $recomendacion->ejercicioRutina->diaRutina->rutina->bloque_actual + 1,
        ]);

        $this->progresion->aplicarDescarga($recomendacion->ejercicioRutina);

        return back()->with('success', 'Descarga aplicada.');
    }

    public function posponer(Request $request, Recomendacion $recomendacion)
    {
        abort_unless((int) $recomendacion->ejercicioRutina->diaRutina->rutina->user_id === (int) $request->user()->id, 403);
        if ($recomendacion->estado !== 'pendiente') {
            return back()->withErrors(['recomendacion' => 'Esta recomendación ya fue resuelta.']);
        }

        $recomendacion->update(['estado' => 'pospuesta']);

        return back()->with('success', 'Recomendación pospuesta.');
    }
}