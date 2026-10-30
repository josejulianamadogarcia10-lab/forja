import { Head, router, usePage } from '@inertiajs/react';
import { FormEventHandler, useState } from 'react';
import { ConfirmarAccion } from '@/components/confirmar-accion';
import { usePuedeEditar } from '@/hooks/use-puede-editar';

interface Tipo {
    id: number;
    nombre: string;
    complejidad: string;
    ejercicios_count: number;
    maquinas_count: number;
}

interface Props {
    tipos: Tipo[];
}

const etiquetaComplejidad: Record<string, string> = {
    libre: 'Libre',
    maquina_guiada: 'Máquina guiada',
    peso_corporal: 'Peso corporal',
};

const selectClase = 'border border-forja-muted bg-forja-card text-forja-text rounded p-1';

export default function TipoEquipo({ tipos }: Props) {
    const puedeEditar = usePuedeEditar('catalogo');
    const errores = usePage<{ errors: Record<string, string> }>().props.errors;
    const [nuevo, setNuevo] = useState({ nombre: '', complejidad: 'libre' });
    const [editando, setEditando] = useState<number | null>(null);
    const [form, setForm] = useState({ nombre: '', complejidad: 'libre' });

    const crear: FormEventHandler = (e) => {
        e.preventDefault();
        router.post('/admin/equipos', nuevo, { onSuccess: () => setNuevo({ nombre: '', complejidad: 'libre' }) });
    };

    const [aEliminar, setAEliminar] = useState<Tipo | null>(null);
    const [confirmando, setConfirmando] = useState<Tipo | null>(null);

    const enviarCambio = (t: Tipo) => {
        router.put(`/admin/equipos/${t.id}`, form, {
            onSuccess: () => setEditando(null),
            onFinish: () => setConfirmando(null),
        });
    };

    const guardar = (t: Tipo) => {
        if (t.ejercicios_count > 0 && form.complejidad !== t.complejidad) {
            setConfirmando(t);
        } else {
            enviarCambio(t);
        }
    };

    const eliminar = () => {
        if (aEliminar) {
            router.delete(`/admin/equipos/${aEliminar.id}`, { onFinish: () => setAEliminar(null) });
        }
    };

    return (
        <>
            <Head title="Equipo" />
            <div className="p-6 max-w-2xl">
                <h1 className="text-2xl font-bold mb-1 text-forja-text">Equipo</h1>
                <p className="text-sm text-forja-muted mb-6">
                    Determina automáticamente la Complejidad de cada ejercicio que lo use.
                    La fase de adaptación solo usa equipo de complejidad "Máquina guiada" o "Peso corporal".
                </p>

                <table className="w-full text-sm mb-2">
                    <thead>
                        <tr className="text-left text-forja-muted border-b border-forja-muted">
                            <th className="pb-2">Equipo</th>
                            <th className="pb-2">Complejidad derivada</th>
                            <th className="pb-2">Ejercicios</th>
                            <th className="pb-2">Máquinas</th>
                            <th className="pb-2"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {tipos.map((t) => (
                            <tr key={t.id} className="border-b border-forja-muted/40">
                                <td className="py-2 text-forja-text">
                                    {editando === t.id ? (
                                        <input
                                            type="text"
                                            value={form.nombre}
                                            onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                                            className={`${selectClase} w-full`}
                                        />
                                    ) : (
                                        t.nombre
                                    )}
                                </td>
                                <td className="py-2 text-forja-text">
                                    {editando === t.id ? (
                                        <select value={form.complejidad} onChange={(e) => setForm({ ...form, complejidad: e.target.value })} className={selectClase}>
                                            <option value="libre">Libre</option>
                                            <option value="maquina_guiada">Máquina guiada</option>
                                            <option value="peso_corporal">Peso corporal</option>
                                        </select>
                                    ) : (
                                        etiquetaComplejidad[t.complejidad]
                                    )}
                                </td>
                                <td className="py-2 text-forja-text">{t.ejercicios_count}</td>
                                <td className="py-2 text-forja-text">{t.maquinas_count}</td>
                                <td className="py-2">
                                    {puedeEditar && (
                                        <div className="flex gap-3 justify-end">
                                            {editando === t.id ? (
                                                <>
                                                    <button onClick={() => guardar(t)} className="text-forja-primary text-xs hover:text-forja-accent">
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
                                                            setEditando(t.id);
                                                            setForm({ nombre: t.nombre, complejidad: t.complejidad });
                                                        }}
                                                        className="text-forja-primary text-xs hover:text-forja-accent"
                                                    >
                                                        Editar
                                                    </button>
                                                    <button onClick={() => setAEliminar(t)} className="text-forja-danger text-xs hover:opacity-80">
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
                {(errores.nombre || errores.complejidad || errores.catalogo) && (
                    <p className="text-forja-danger text-sm mb-4">{errores.nombre ?? errores.complejidad ?? errores.catalogo}</p>
                )}

                {confirmando && (
                    <ConfirmarAccion
                        titulo="¿Confirmar el cambio?"
                        mensaje={`Cambiar la complejidad afecta a ${confirmando.ejercicios_count} ejercicio(s) que usan "${confirmando.nombre}": su complejidad se actualiza de inmediato.`}
                        onConfirmar={() => enviarCambio(confirmando)}
                        onCancelar={() => setConfirmando(null)}
                    />
                )}

                {aEliminar && (
                    <ConfirmarAccion
                        titulo={aEliminar.ejercicios_count + aEliminar.maquinas_count > 0 ? 'No se puede eliminar' : '¿Eliminar equipo?'}
                        mensaje={
                            aEliminar.ejercicios_count + aEliminar.maquinas_count > 0
                                ? `"${aEliminar.nombre}" lo usan ${aEliminar.ejercicios_count} ejercicio(s) y ${aEliminar.maquinas_count} máquina(s). Reasígnalos primero para poder eliminarlo.`
                                : `Se eliminará "${aEliminar.nombre}" del catálogo.`
                        }
                        bloqueado={aEliminar.ejercicios_count + aEliminar.maquinas_count > 0}
                        textoConfirmar="Sí, eliminar"
                        peligro
                        onConfirmar={eliminar}
                        onCancelar={() => setAEliminar(null)}
                    />
                )}

                {puedeEditar && (
                    <form onSubmit={crear} className="space-y-2 mt-4 max-w-md">
                        <input
                            type="text"
                            value={nuevo.nombre}
                            onChange={(e) => setNuevo({ ...nuevo, nombre: e.target.value })}
                            placeholder="Nuevo tipo de equipo..."
                            className="border border-forja-muted bg-forja-card text-forja-text rounded p-2 w-full placeholder:text-forja-muted"
                        />
                        <select
                            value={nuevo.complejidad}
                            onChange={(e) => setNuevo({ ...nuevo, complejidad: e.target.value })}
                            className="border border-forja-muted bg-forja-card text-forja-text rounded p-2 w-full"
                        >
                            <option value="libre">Libre</option>
                            <option value="maquina_guiada">Máquina guiada</option>
                            <option value="peso_corporal">Peso corporal</option>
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
