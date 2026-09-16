<?php

namespace App\Http\Responses;

use Laravel\Fortify\Contracts\LoginResponse as LoginResponseContract;

class LoginResponse implements LoginResponseContract
{
    private const MODULO_A_RUTA = [
        'usuarios' => '/admin/usuarios',
        'catalogo' => '/admin/taxonomia',
        'parametros_auditoria' => '/admin/parametros',
        'roles' => '/admin/roles',
    ];

    public function toResponse($request)
    {
        $user = $request->user();

        if ($user->rol === 'administrador_global') {
            return redirect()->intended('/admin/usuarios');
        }

        if ($user->es_sub_administrador) {
            foreach (self::MODULO_A_RUTA as $modulo => $ruta) {
                if ($user->tienePermiso($modulo, 'ver')) {
                    return redirect()->intended($ruta);
                }
            }
            // Sub-administrador sin ningún permiso todavía asignado
            abort(403, 'Tu cuenta de sub-administrador todavía no tiene permisos asignados. Contactá a un administrador.');
        }

        return redirect()->intended(route('dashboard', absolute: false));
    }
}