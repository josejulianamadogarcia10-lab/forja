import { usePage } from '@inertiajs/react';

type Permisos = Record<string, { ver: boolean; editar: boolean }> | null | undefined;

/**
 * Indica si el usuario autenticado puede modificar un módulo administrativo.
 * El administrador global siempre puede; el sub-administrador depende de su
 * permiso "editar" para ese módulo. El servidor valida lo mismo (403).
 */
export function usePuedeEditar(modulo: string): boolean {
    const { auth } = usePage<{
        auth: { user: { rol: string; permisos_indexados?: Permisos } };
    }>().props;

    if (auth.user.rol === 'administrador_global') {
        return true;
    }

    return Boolean(auth.user.permisos_indexados?.[modulo]?.editar);
}
