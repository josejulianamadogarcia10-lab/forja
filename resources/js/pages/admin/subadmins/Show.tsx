import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

interface Permiso {
    modulo: string;
    ver: boolean;
    editar: boolean;
}

interface SubAdmin {
    id: number;
    name: string;
    email: string;
}

interface Props {
    subAdmin: SubAdmin;
    permisos: Permiso[];
    modulos: string[];
}

const nombreModulo: Record<string, string> = {
    dashboard: 'Dashboard',
    usuarios: 'Gestión de usuarios',
    catalogo: 'Catálogo de ejercicios',
    parametros_auditoria: 'Parámetros / Auditoría',
    roles: 'Roles y permisos',
};

export default function Show({ subAdmin, permisos, modulos }: Props) {
    // Solo el administrador global crea sub-administradores y cambia permisos.
    const { auth } = usePage<{ auth: { user: { rol: string } } }>().props;
    const puedeEditar = auth.user.rol === 'administrador_global';
    const [estado, setEstado] = useState<Record<string, { ver: boolean; editar: boolean }>>(
        Object.fromEntries(
            modulos.map((m) => {
                const p = permisos.find((p) => p.modulo === m);
                return [m, { ver: p?.ver ?? false, editar: p?.editar ?? false }];
            })
        )
    );
    const [mensaje, setMensaje] = useState('');
    const [guardando, setGuardando] = useState(false);

    const toggle = (modulo: string, tipo: 'ver' | 'editar', valor: boolean) => {
        setEstado((prev) => {
            const actualizado = { ...prev[modulo], [tipo]: valor };
            // Editar implica ver: marcar Editar marca Ver, y quitar Ver quita también Editar.
            if (tipo === 'editar' && valor) {
                actualizado.ver = true;
            }
            if (tipo === 'ver' && !valor) {
                actualizado.editar = false;
            }
            return { ...prev, [modulo]: actualizado };
        });
    };

    const guardar = () => {
        setGuardando(true);
        setMensaje('');

        const payload = modulos.map((m) => ({
            modulo: m,
            ver: estado[m].ver,
            editar: estado[m].editar,
        }));

        router.post(
            `/admin/roles/${subAdmin.id}/permisos`,
            { permisos: payload },
            {
                preserveScroll: true,
                onSuccess: () => setMensaje('✓ Permisos actualizados'),
                onFinish: () => setGuardando(false),
            }
        );
    };

    return (
        <>
            <Head title={subAdmin.name} />
            <div className="p-6 max-w-2xl">
                <Link
                    href="/admin/roles"
                    className="inline-block text-sm bg-forja-card border border-forja-muted text-forja-text px-3 py-1.5 rounded hover:bg-forja-bg"
                >
                    ← Volver
                </Link>

                <h1 className="text-2xl font-bold mt-4 mb-1 text-forja-text">{subAdmin.name}</h1>
                <p className="text-sm text-forja-muted mb-6">{subAdmin.email}</p>

                <fieldset disabled={!puedeEditar} className="contents">
                <table className="w-full text-sm mb-4">
                    <thead>
                        <tr className="text-left text-forja-muted border-b border-forja-muted">
                            <th className="pb-2">Módulo</th>
                            <th className="pb-2 text-center">Ver</th>
                            <th className="pb-2 text-center">Editar</th>
                        </tr>
                    </thead>
                    <tbody>
                        {modulos.map((m) => (
                            <tr key={m} className="border-b border-forja-muted/40">
                                <td className="py-2 text-forja-text">{nombreModulo[m]}</td>
                                <td className="py-2 text-center">
                                    <input
                                        type="checkbox"
                                        checked={estado[m].ver}
                                        onChange={(e) => toggle(m, 'ver', e.target.checked)}
                                        disabled={estado[m].editar}
                                        title={estado[m].editar ? 'Editar incluye Ver' : undefined}
                                        className="accent-forja-primary w-4 h-4 disabled:opacity-60"
                                    />
                                </td>
                                <td className="py-2 text-center">
                                    <input
                                        type="checkbox"
                                        checked={estado[m].editar}
                                        onChange={(e) => toggle(m, 'editar', e.target.checked)}
                                        disabled={m === 'dashboard'}
                                        title={m === 'dashboard' ? 'El dashboard es de solo lectura' : undefined}
                                        className="accent-forja-primary w-4 h-4 disabled:opacity-30"
                                    />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                </fieldset>

                <p className="text-xs text-forja-muted mb-4">
                    Editar incluye Ver: quien puede modificar un módulo también puede abrirlo.
                    Sin Ver, el módulo no aparece en el menú del sub-administrador.
                </p>

                {mensaje && <p className="text-forja-success text-sm mb-3">{mensaje}</p>}

                {puedeEditar && <button
                    onClick={guardar}
                    disabled={guardando}
                    className="bg-forja-primary text-white px-4 py-2 rounded text-sm hover:bg-forja-accent disabled:opacity-50"
                >
                    {guardando ? 'Guardando...' : 'Guardar permisos'}
                </button>}
            </div>
        </>
    );
}