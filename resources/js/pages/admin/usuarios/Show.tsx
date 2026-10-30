import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { ConfirmarAccion } from '@/components/confirmar-accion';
import { usePuedeEditar } from '@/hooks/use-puede-editar';

interface Alerta {
    regla: string;
    ejercicio: string;
    estado: string;
}

interface Usuario {
    id: number;
    name: string;
    email: string;
    objetivo: string | null;
    nivel: string | null;
    cumplimiento_promedio: number | null;
    suspendido: boolean;
}

interface Props {
    usuario: Usuario;
    alertasActivas: Alerta[];
}

export default function Show({ usuario, alertasActivas }: Props) {
    const { auth } = usePage<{ auth: { user: { id: number } } }>().props;
    const puedeEditar = usePuedeEditar('usuarios');
    const esMiPropiaCuenta = auth.user.id === usuario.id;

    const [confirmandoSuspension, setConfirmandoSuspension] = useState(false);

    const suspender = () => {
        router.post(`/admin/usuarios/${usuario.id}/suspender`, {}, { onFinish: () => setConfirmandoSuspension(false) });
    };

    const habilitar = () => {
        router.post(`/admin/usuarios/${usuario.id}/habilitar`);
    };

    return (
        <>
            <Head title={usuario.name} />
            <div className="p-6 max-w-2xl">
                <Link
                    href="/admin/usuarios"
                    className="inline-block text-sm bg-forja-card border border-forja-muted text-forja-text px-3 py-1.5 rounded hover:bg-forja-bg"
                >
                    ← Volver
                </Link>

                <h1 className="text-2xl font-bold mt-4 mb-1 text-forja-text">{usuario.name}</h1>
                <p className="text-sm text-forja-muted mb-1">{usuario.email}</p>
              {Boolean(usuario.suspendido) && (
                    <span className="inline-block text-xs bg-forja-danger/15 text-forja-danger border border-forja-danger/40 px-2 py-0.5 rounded mb-4">
                        Cuenta suspendida
                    </span>
                )}

                <div className="grid grid-cols-3 gap-4 mb-6 mt-4">
                    <div className="border border-forja-muted rounded-lg p-4 bg-forja-card">
                        <div className="text-xs text-forja-muted uppercase">Objetivo</div>
                        <div className="font-medium mt-1 text-forja-text">{usuario.objetivo ?? '—'}</div>
                    </div>
                    <div className="border border-forja-muted rounded-lg p-4 bg-forja-card">
                        <div className="text-xs text-forja-muted uppercase">Nivel</div>
                        <div className="font-medium mt-1 text-forja-text">{usuario.nivel ?? '—'}</div>
                    </div>
                    <div className="border border-forja-muted rounded-lg p-4 bg-forja-card">
                        <div className="text-xs text-forja-muted uppercase">Cumplimiento</div>
                        <div className="font-medium mt-1 text-forja-text">
                            {usuario.cumplimiento_promedio !== null ? `${usuario.cumplimiento_promedio}%` : '—'}
                        </div>
                    </div>
                </div>

                <h2 className="font-semibold mb-2 text-forja-text">Alertas activas</h2>
                {alertasActivas.length === 0 ? (
                    <p className="text-sm text-forja-muted mb-6">Sin alertas activas.</p>
                ) : (
                    <table className="w-full text-sm mb-6">
                        <thead>
                            <tr className="text-left text-forja-muted border-b border-forja-muted">
                                <th className="pb-2">Regla</th>
                                <th className="pb-2">Ejercicio</th>
                                <th className="pb-2">Estado</th>
                            </tr>
                        </thead>
                        <tbody>
                            {alertasActivas.map((a, i) => (
                                <tr key={i} className="border-b border-forja-muted/40">
                                    <td className="py-2 text-forja-text">{a.regla}</td>
                                    <td className="py-2 text-forja-text">{a.ejercicio}</td>
                                    <td className="py-2 text-forja-text">{a.estado}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}

            
                {puedeEditar && !esMiPropiaCuenta && (
                    usuario.suspendido ? (
                        <button
                            onClick={habilitar}
                            className="bg-forja-success/15 border border-forja-success text-forja-success px-4 py-2 rounded text-sm hover:bg-forja-success/25"
                        >
                            Habilitar cuenta
                        </button>
                    ) : (
                        <button
                            onClick={() => setConfirmandoSuspension(true)}
                            className="bg-forja-danger/15 border border-forja-danger text-forja-danger px-4 py-2 rounded text-sm hover:bg-forja-danger/25"
                        >
                            Suspender cuenta
                        </button>
                    )
                )}

                {confirmandoSuspension && (
                    <ConfirmarAccion
                        titulo="¿Suspender cuenta?"
                        mensaje={`${usuario.name} no podrá iniciar sesión y perderá su sesión abierta. Sus datos no se eliminan y puedes habilitar la cuenta cuando quieras.`}
                        textoConfirmar="Sí, suspender"
                        peligro
                        onConfirmar={suspender}
                        onCancelar={() => setConfirmandoSuspension(false)}
                    />
                )}
            </div>
        </>
    );
}