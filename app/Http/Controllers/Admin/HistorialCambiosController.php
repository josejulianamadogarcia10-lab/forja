<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\HistorialCambio;
use Illuminate\Http\Request;
use Inertia\Inertia;

class HistorialCambiosController extends Controller
{
    public function index(Request $request)
    {
        $tipoFiltro = $request->input('accion');

        $historial = HistorialCambio::with('user')
            ->when($tipoFiltro, function ($q) use ($tipoFiltro) {
                $q->where('accion', $tipoFiltro);
            })
            ->orderByDesc('created_at')
            ->get()
            ->map(function ($h) {
                return [
                    'id' => $h->id,
                    'fecha' => $h->created_at->format('d/m/Y H:i'),
                    'usuario' => $h->user->name ?? 'Sistema',
                    'accion' => $h->accion,
                    'detalle' => $h->detalle,
                    'valor_anterior' => $h->valor_anterior,
                    'valor_nuevo' => $h->valor_nuevo,
                ];
            });

        $tiposDeAccion = HistorialCambio::select('accion')->distinct()->pluck('accion');

        return Inertia::render('admin/historial/Index', [
            'historial' => $historial,
            'tiposDeAccion' => $tiposDeAccion,
            'filtroActual' => $tipoFiltro,
        ]);
    }
}