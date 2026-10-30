<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class PuedeEditar
{
    private const RUTA_A_MODULO = [
        'usuarios' => 'usuarios',
        'taxonomia' => 'catalogo',
        'patrones' => 'catalogo',
        'equipos' => 'catalogo',
        'maquinas' => 'catalogo',
        'parametros' => 'parametros_auditoria',
        'auditoria' => 'parametros_auditoria',
        'roles' => 'roles',
        'ejercicios' => 'catalogo',
    ];

    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user->rol === 'administrador_global') {
            return $next($request); // acceso completo, sin restricción
        }

        $segmento = $request->segment(2);
        $modulo = self::RUTA_A_MODULO[$segmento] ?? null;

        if (!$modulo || !$user->tienePermiso($modulo, 'editar')) {
            abort(403, 'No tenés permiso para modificar esta sección.');
        }

        return $next($request);
    }
}