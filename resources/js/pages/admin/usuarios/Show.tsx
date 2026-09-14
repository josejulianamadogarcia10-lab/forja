import { Head, Link, router, usePage } from '@inertiajs/react';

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
    const esMiPropiaCuenta = auth.user.id === usuario.id;

    const suspender = () => {
        if (confirm(`¿Suspender la cuenta de ${usuario.name}?`)) {
            router.post(`/admin/usuarios/${usuario.id}/suspender`);
        }
    };

    const habilitar = () => {
        router.post(`/admin/usuarios/${usuario.id}/habilitar`);
    };

    return (
        <>
            <Head title={usuario.name} />
            <div className="p-6 max-w-2xl">
                <Link href="/admin/usuarios" className="text-blue-600 text-sm">
                    ← Volver
                </Link>

                <h1 className="text-2xl font-bold mt-2 mb-1">{usuario.name}</h1>
                <p className="text-sm text-gray-500 mb-1">{usuario.email}</p>
                {usuario.suspendido && (
                    <span className="inline-block text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded mb-4">
                        Cuenta suspendida
                    </span>
                )}

                <div className="grid grid-cols-3 gap-4 mb-6 mt-4">
                    <div className="border rounded-lg p-4">
                        <div className="text-xs text-gray-500 uppercase">Objetivo</div>
                        <div className="font-medium mt-1">{usuario.objetivo ?? '—'}</div>
                    </div>
                    <div className="border rounded-lg p-4">
                        <div className="text-xs text-gray-500 uppercase">Nivel</div>
                        <div className="font-medium mt-1">{usuario.nivel ?? '—'}</div>
                    </div>
                    <div className="border rounded-lg p-4">
                        <div className="text-xs text-gray-500 uppercase">Cumplimiento</div>
                        <div className="font-medium mt-1">
                            {usuario.cumplimiento_promedio !== null ? `${usuario.cumplimiento_promedio}%` : '—'}
                        </div>
                    </div>
                </div>

                <h2 className="font-semibold mb-2">Alertas activas</h2>
                {alertasActivas.length === 0 ? (
                    <p className="text-sm text-gray-500 mb-6">Sin alertas activas.</p>
                ) : (
                    <table className="w-full text-sm mb-6">
                        <thead>
                            <tr className="text-left text-gray-500 border-b">
                                <th className="pb-2">Regla</th>
                                <th className="pb-2">Ejercicio</th>
                                <th className="pb-2">Estado</th>
                            </tr>
                        </thead>
                        <tbody>
                            {alertasActivas.map((a, i) => (
                                <tr key={i} className="border-b">
                                    <td className="py-2">{a.regla}</td>
                                    <td className="py-2">{a.ejercicio}</td>
                                    <td className="py-2">{a.estado}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}

                <p className="text-xs text-gray-400 mb-4">
                    Metadata del motor de reglas, no datos crudos de entrenamiento — no incluye series, pesos ni RPE.
                </p>

                {!esMiPropiaCuenta && (
                    usuario.suspendido ? (
                        <button
                            onClick={habilitar}
                            className="border border-green-300 text-green-600 px-4 py-2 rounded text-sm"
                        >
                            Habilitar cuenta
                        </button>
                    ) : (
                        <button
                            onClick={suspender}
                            className="border border-red-300 text-red-600 px-4 py-2 rounded text-sm"
                        >
                            Suspender cuenta
                        </button>
                    )
                )}
            </div>
        </>
    );
}