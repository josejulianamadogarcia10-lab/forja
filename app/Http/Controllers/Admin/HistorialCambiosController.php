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
                [$anterior, $nuevo, $etiquetaNuevo] = $this->normalizar($h);

                return [
                    'id' => $h->id,
                    'fecha' => $h->created_at->format('d/m/Y H:i'),
                    'usuario' => $h->user->name ?? 'Sistema',
                    'accion' => $h->accion,
                    'detalle' => $h->detalle,
                    'valor_anterior' => $anterior,
                    'valor_nuevo' => $nuevo,
                    'etiqueta_nuevo' => $etiquetaNuevo,
                ];
            });

        $tiposDeAccion = HistorialCambio::select('accion')->distinct()->pluck('accion');

        return Inertia::render('admin/historial/Index', [
            'historial' => $historial,
            'tiposDeAccion' => $tiposDeAccion,
            'filtroActual' => $tipoFiltro,
        ]);
    }

    /**
     * Los registros antiguos de permisos guardaban una línea técnica
     * ("catalogo: ver=1, editar= | ..."). Se traducen a texto legible.
     */
    private function normalizar(HistorialCambio $h): array
    {
        $nuevo = $h->valor_nuevo;

        if ($h->accion === 'Actualizó permisos de sub-administrador' && $nuevo && str_contains($nuevo, 'ver=')) {
            $nombres = [
                'dashboard' => 'Dashboard',
                'usuarios' => 'Gestión de usuarios',
                'catalogo' => 'Catálogo de ejercicios',
                'parametros_auditoria' => 'Parámetros / Auditoría',
                'roles' => 'Roles y permisos',
            ];

            $lineas = collect(explode(' | ', $nuevo))->map(function ($parte) use ($nombres) {
                if (!preg_match('/^(\w+): ver=(\S*), editar=(\S*)$/', trim($parte), $m)) {
                    return $parte;
                }
                $nivel = $m[3] !== '' && $m[3] !== '0' ? 'ver y editar' : ($m[2] !== '' && $m[2] !== '0' ? 'solo ver' : 'sin acceso');

                return ($nombres[$m[1]] ?? $m[1]).': '.$nivel;
            });

            return [null, $lineas->implode("\n"), 'Permisos resultantes'];
        }

        return [$h->valor_anterior, $nuevo, null];
    }
}
