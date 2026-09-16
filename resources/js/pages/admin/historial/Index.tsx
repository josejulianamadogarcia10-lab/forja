import { Head, router } from '@inertiajs/react';

interface Registro {
    id: number;
    fecha: string;
    usuario: string;
    accion: string;
    detalle: string;
    valor_anterior: string | null;
    valor_nuevo: string | null;
}

interface Props {
    historial: Registro[];
    tiposDeAccion: string[];
    filtroActual: string | null;
}

export default function Index({ historial, tiposDeAccion, filtroActual }: Props) {
    const filtrar = (accion: string) => {
        router.get('/admin/historial', accion ? { accion } : {}, { preserveState: true });
    };

    return (
        <>
            <Head title="Historial de cambios" />
            <div className="p-6 max-w-4xl">
                <div className="flex items-center justify-between mb-1">
                    <h1 className="text-2xl font-bold">Historial de cambios</h1>
                    <select
                        value={filtroActual ?? ''}
                        onChange={(e) => filtrar(e.target.value)}
                        className="border rounded p-2 text-sm"
                    >
                        <option value="">Todas las acciones</option>
                        {tiposDeAccion.map((t) => (
                            <option key={t} value={t}>
                                {t}
                            </option>
                        ))}
                    </select>
                </div>
                <p className="text-sm text-gray-500 mb-6">
                    Registro de toda acción administrativa sensible — catálogo, parámetros,
                    taxonomía, roles y permisos.
                </p>

                {historial.length === 0 ? (
                    <p className="text-sm text-gray-500">Sin cambios registrados todavía.</p>
                ) : (
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left text-gray-500 border-b">
                                <th className="pb-2">Fecha</th>
                                <th className="pb-2">Administrador</th>
                                <th className="pb-2">Acción</th>
                                <th className="pb-2">Detalle</th>
                            </tr>
                        </thead>
                        <tbody>
                            {historial.map((h) => (
                                <tr key={h.id} className="border-b align-top">
                                    <td className="py-2 text-xs text-gray-400 whitespace-nowrap">{h.fecha}</td>
                                    <td className="py-2">{h.usuario}</td>
                                    <td className="py-2">{h.accion}</td>
                                    <td className="py-2">
                                        <div>{h.detalle}</div>
                                        {(h.valor_anterior !== null || h.valor_nuevo !== null) && (
                                            <div className="text-xs text-gray-400 mt-1">
                                                {h.valor_anterior ?? '—'} → {h.valor_nuevo ?? '—'}
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </>
    );
}