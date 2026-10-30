import { Head, router, usePage } from '@inertiajs/react';
import { FormEventHandler, useState } from 'react';
import { ConfirmarAccion } from '@/components/confirmar-accion';
import { usePuedeEditar } from '@/hooks/use-puede-editar';

interface TipoOpcion {
    id: number;
    nombre: string;
}

interface MaquinaItem {
    id: number;
    nombre: string;
    tipo_equipo_id: number;
    tipo_equipo: TipoOpcion | null;
}

interface Props {
    maquinas: MaquinaItem[];
    tiposEquipo: TipoOpcion[];
}

const campoClase = 'border border-forja-muted bg-forja-card text-forja-text rounded p-1';

export default function Maquina({ maquinas, tiposEquipo }: Props) {
    const puedeEditar = usePuedeEditar('catalogo');
    const errores = usePage<{ errors: Record<string, string> }>().props.errors;
    const [nueva, setNueva] = useState({ nombre: '', tipo_equipo_id: '' });
    const [editando, setEditando] = useState<number | null>(null);
    const [form, setForm] = useState({ nombre: '', tipo_equipo_id: '' });

    const crear: FormEventHandler = (e) => {
        e.preventDefault();
        router.post('/admin/maquinas', nueva, { onSuccess: () => setNueva({ nombre: '', tipo_equipo_id: '' }) });
    };

    const guardar = (id: number) => {
        router.put(`/admin/maquinas/${id}`, form, { onSuccess: () => setEditando(null) });
    };

    const [aEliminar, setAEliminar] = useState<MaquinaItem | null>(null);

    const eliminar = () => {
        if (aEliminar) {
            router.delete(`/admin/maquinas/${aEliminar.id}`, { onFinish: () => setAEliminar(null) });
        }
    };

    return (
        <>
            <Head title="Máquinas" />
            <div className="p-6 max-w-2xl">
                <h1 className="text-2xl font-bold mb-1 text-forja-text">Máquinas</h1>
                <p className="text-sm text-forja-muted mb-6">
                    Catálogo hijo de Equipo: cada máquina pertenece a un tipo de equipo.
                </p>

                {maquinas.length === 0 ? (
                    <p className="text-sm text-forja-muted mb-6">Todavía no hay máquinas registradas.</p>
                ) : (
                    <table className="w-full text-sm mb-2">
                        <thead>
                            <tr className="text-left text-forja-muted border-b border-forja-muted">
                                <th className="pb-2">Máquina</th>
                                <th className="pb-2">Tipo de equipo</th>
                                <th className="pb-2"></th>
                            </tr>
                        </thead>
                        <tbody>
                            {maquinas.map((m) => (
                                <tr key={m.id} className="border-b border-forja-muted/40">
                                    <td className="py-2 text-forja-text">
                                        {editando === m.id ? (
                                            <input
                                                type="text"
                                                value={form.nombre}
                                                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                                                className={`${campoClase} w-full`}
                                            />
                                        ) : (
                                            m.nombre
                                        )}
                                    </td>
                                    <td className="py-2 text-forja-text">
                                        {editando === m.id ? (
                                            <select value={form.tipo_equipo_id} onChange={(e) => setForm({ ...form, tipo_equipo_id: e.target.value })} className={campoClase}>
                                                {tiposEquipo.map((t) => (
                                                    <option key={t.id} value={t.id}>{t.nombre}</option>
                                                ))}
                                            </select>
                                        ) : (
                                            m.tipo_equipo?.nombre ?? '—'
                                        )}
                                    </td>
                                    <td className="py-2">
                                        {puedeEditar && (
                                            <div className="flex gap-3 justify-end">
                                                {editando === m.id ? (
                                                    <>
                                                        <button onClick={() => guardar(m.id)} className="text-forja-primary text-xs hover:text-forja-accent">
                                                            Guardar
                                                        </button>
                                                        <button onClick={() => setEditando(null)} className="text-forja-muted text-xs hover:text-forja-text">
                                                            Cancelar
                                                        </button>
                                                    </>
                                                ) : (
                                                    <>
                                                        <button
                                                            onClick={() => {
                                                                setEditando(m.id);
                                                                setForm({ nombre: m.nombre, tipo_equipo_id: String(m.tipo_equipo_id) });
                                                            }}
                                                            className="text-forja-primary text-xs hover:text-forja-accent"
                                                        >
                                                            Editar
                                                        </button>
                                                        <button onClick={() => setAEliminar(m)} className="text-forja-danger text-xs hover:opacity-80">
                                                            Eliminar
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
                {(errores.nombre || errores.tipo_equipo_id) && (
                    <p className="text-forja-danger text-sm mb-4">{errores.nombre ?? errores.tipo_equipo_id}</p>
                )}

                {aEliminar && (
                    <ConfirmarAccion
                        titulo="¿Eliminar máquina?"
                        mensaje={`Se eliminará "${aEliminar.nombre}" del catálogo.`}
                        textoConfirmar="Sí, eliminar"
                        peligro
                        onConfirmar={eliminar}
                        onCancelar={() => setAEliminar(null)}
                    />
                )}

                {puedeEditar && (
                    <form onSubmit={crear} className="flex gap-2 mt-4">
                        <input
                            type="text"
                            value={nueva.nombre}
                            onChange={(e) => setNueva({ ...nueva, nombre: e.target.value })}
                            placeholder="Nueva máquina..."
                            className="border border-forja-muted bg-forja-card text-forja-text rounded p-2 flex-1 placeholder:text-forja-muted"
                        />
                        <select
                            value={nueva.tipo_equipo_id}
                            onChange={(e) => setNueva({ ...nueva, tipo_equipo_id: e.target.value })}
                            className="border border-forja-muted bg-forja-card text-forja-text rounded p-2"
                        >
                            <option value="">Tipo de equipo...</option>
                            {tiposEquipo.map((t) => (
                                <option key={t.id} value={t.id}>{t.nombre}</option>
                            ))}
                        </select>
                        <button type="submit" className="bg-forja-primary text-white px-4 py-2 rounded hover:bg-forja-accent">
                            Agregar
                        </button>
                    </form>
                )}
            </div>
        </>
    );
}
