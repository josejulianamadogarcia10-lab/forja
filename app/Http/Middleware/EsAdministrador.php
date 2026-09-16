<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EsAdministrador
{
    // Mapea el primer segmento de la URL (después de /admin/) al módulo correspondiente.
    private const RUTA_A_MODULO = [
        'usuarios' => 'usuarios',
        'taxonomia' => 'catalogo',
        'patrones' => 'catalogo',
        'equipos' => 'catalogo',
        'maquinas' => 'catalogo',
        'ejercicios' => 'catalogo', // por si en el futuro se mueve acá
        'parametros' => 'parametros_auditoria',
        'auditoria' => 'parametros_auditoria',
        'roles' => 'roles',
    ];

    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (!$user) {
            abort(403, 'No tenés permiso para acceder a esta sección.');
        }

        if ($user->rol === 'administrador_global') {
            return $next($request); // acceso completo, sin más chequeos
        }

        if (!$user->es_sub_administrador) {
            abort(403, 'No tenés permiso para acceder a esta sección.');
        }

        $segmento = $request->segment(2); // ej: /admin/usuarios → "usuarios"
        $modulo = self::RUTA_A_MODULO[$segmento] ?? null;

        if (!$modulo || !$user->tienePermiso($modulo, 'ver')) {
            abort(403, 'No tenés permiso para acceder a esta sección.');
        }

        // Guardamos el módulo en el request, para que los controladores
        // puedan chequear el permiso de "editar" en acciones de escritura.
        $request->attributes->set('modulo_actual', $modulo);

        return $next($request);
    }
}