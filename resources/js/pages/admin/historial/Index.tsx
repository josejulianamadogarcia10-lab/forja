import { Head, router } from '@inertiajs/react';

interface Registro {
    id: number;
    fecha: string;
    usuario: string;
    accion: string;
    detalle: string;
    valor_anterior: string | null;
    valor_nuevo: string | null;
    etiqueta_nuevo: string | null;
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
                    <h1 className="text-2xl font-bold text-forja-text">Historial de cambios</h1>
                    <select
                        value={filtroActual ?? ''}
                        onChange={(e) => filtrar(e.target.value)}
                        className="border border-forja-muted bg-forja-card text-forja-text rounded p-2 text-sm"
                    >
                        <option value="">Todas las acciones</option>
                        {tiposDeAccion.map((t) => (
                            <option key={t} value={t}>
                                {t}
                            </option>
                        ))}
                    </select>
                </div>
                <p className="text-sm text-forja-muted mb-6">
                    Registro de toda acción administrativa sensible — catálogo, parámetros,
                    taxonomía, usuarios, roles y permisos. Cada cambio muestra su valor antes y después.
                </p>

                {historial.length === 0 ? (
                    <p className="text-sm text-forja-muted">Sin cambios registrados todavía.</p>
                ) : (
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left text-forja-muted border-b border-forja-muted">
                                <th className="pb-2">Fecha</th>
                                <th className="pb-2">Administrador</th>
                                <th className="pb-2">Acción</th>
                                <th className="pb-2">Detalle</th>
                            </tr>
                        </thead>
                        <tbody>
                            {historial.map((h) => (
                                <tr key={h.id} className="border-b border-forja-muted/40 align-top">
                                    <td className="py-2 text-xs text-forja-muted whitespace-nowrap">{h.fecha}</td>
                                    <td className="py-2 text-forja-text">{h.usuario}</td>
                                    <td className="py-2 text-forja-text">{h.accion}</td>
                                    <td className="py-2">
                                        <div className="text-forja-text">{h.detalle}</div>
                                        {h.valor_anterior !== null && h.valor_nuevo !== null && (
                                            <div className="grid grid-cols-2 gap-3 mt-2 text-xs">
                                                <div className="border border-forja-muted rounded p-2 bg-forja-card">
                                                    <div className="uppercase text-forja-muted mb-1">Antes</div>
                                                    <div className="text-forja-text whitespace-pre-line">{h.valor_anterior}</div>
                                                </div>
                                                <div className="border border-forja-primary/40 rounded p-2 bg-forja-primary/10">
                                                    <div className="uppercase text-forja-muted mb-1">Después</div>
                                                    <div className="text-forja-text whitespace-pre-line">{h.valor_nuevo}</div>
                                                </div>
                                            </div>
                                        )}
                                        {h.valor_anterior === null && h.valor_nuevo !== null && (
                                            <div className="mt-2 text-xs border border-forja-muted rounded p-2 bg-forja-card">
                                                {h.etiqueta_nuevo && (
                                                    <div className="uppercase text-forja-muted mb-1">{h.etiqueta_nuevo}</div>
                                                )}
                                                <div className="text-forja-text whitespace-pre-line">{h.valor_nuevo}</div>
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