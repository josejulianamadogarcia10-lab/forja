import { Head, router, usePage } from '@inertiajs/react';
import { FormEventHandler, useState } from 'react';
import { ConfirmarAccion } from '@/components/confirmar-accion';
import { usePuedeEditar } from '@/hooks/use-puede-editar';

interface Patron {
    id: number;
    nombre: string;
    ejercicios_count: number;
}

interface Props {
    patrones: Patron[];
}

export default function PatronMovimiento({ patrones }: Props) {
    const puedeEditar = usePuedeEditar('catalogo');
    const errores = usePage<{ errors: Record<string, string> }>().props.errors;
    const [nuevo, setNuevo] = useState('');
    const [editando, setEditando] = useState<number | null>(null);
    const [texto, setTexto] = useState('');

    const crear: FormEventHandler = (e) => {
        e.preventDefault();
        router.post('/admin/patrones', { nombre: nuevo }, { onSuccess: () => setNuevo('') });
    };

    const guardar = (id: number) => {
        router.put(`/admin/patrones/${id}`, { nombre: texto }, { onSuccess: () => setEditando(null) });
    };

    const [aEliminar, setAEliminar] = useState<Patron | null>(null);

    const eliminar = () => {
        if (aEliminar) {
            router.delete(`/admin/patrones/${aEliminar.id}`, { onFinish: () => setAEliminar(null) });
        }
    };

    return (
        <>
            <Head title="Patrones de movimiento" />
            <div className="p-6 max-w-xl">
                <h1 className="text-2xl font-bold mb-1 text-forja-text">Patrones de movimiento</h1>
                <p className="text-sm text-forja-muted mb-6">
                    Clasifican los ejercicios y definen cuáles se eligen en la fase de adaptación
                    (un ejercicio por patrón). Renombrar un patrón no afecta a ningún cálculo.
                </p>

                <table className="w-full text-sm mb-2">
                    <thead>
                        <tr className="text-left text-forja-muted border-b border-forja-muted">
                            <th className="pb-2">Patrón</th>
                            <th className="pb-2">Ejercicios</th>
                            <th className="pb-2"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {patrones.map((p) => (
                            <tr key={p.id} className="border-b border-forja-muted/40">
                                <td className="py-2 text-forja-text">
                                    {editando === p.id ? (
                                        <input
                                            type="text"
                                            value={texto}
                                            onChange={(e) => setTexto(e.target.value)}
                                            className="border border-forja-muted bg-forja-card text-forja-text rounded p-1 w-full"
                                        />
                                    ) : (
                                        p.nombre
                                    )}
                                </td>
                                <td className="py-2 text-forja-text">{p.ejercicios_count}</td>
                                <td className="py-2">
                                    {puedeEditar && (
                                        <div className="flex gap-3 justify-end">
                                            {editando === p.id ? (
                                                <>
                                                    <button onClick={() => guardar(p.id)} className="text-forja-primary text-xs hover:text-forja-accent">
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
                                                            setEditando(p.id);
                                                            setTexto(p.nombre);
                                                        }}
                                                        className="text-forja-primary text-xs hover:text-forja-accent"
                                                    >
                                                        Editar
                                                    </button>
                                                    <button onClick={() => setAEliminar(p)} className="text-forja-danger text-xs hover:opacity-80">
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
                {(errores.nombre || errores.catalogo) && (
                    <p className="text-forja-danger text-sm mb-4">{errores.nombre ?? errores.catalogo}</p>
                )}

                {aEliminar && (
                    <ConfirmarAccion
                        titulo={aEliminar.ejercicios_count > 0 ? 'No se puede eliminar' : '¿Eliminar patrón?'}
                        mensaje={
                            aEliminar.ejercicios_count > 0
                                ? `"${aEliminar.nombre}" lo usan ${aEliminar.ejercicios_count} ejercicio(s). Cambia primero el patrón de esos ejercicios para poder eliminarlo.`
                                : `Se eliminará "${aEliminar.nombre}" del catálogo.`
                        }
                        bloqueado={aEliminar.ejercicios_count > 0}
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
                            value={nuevo}
                            onChange={(e) => setNuevo(e.target.value)}
                            placeholder="Nuevo patrón de movimiento..."
                            className="border border-forja-muted bg-forja-card text-forja-text rounded p-2 flex-1 placeholder:text-forja-muted"
                        />
                        <button type="submit" className="bg-forja-primary text-white px-4 py-2 rounded hover:bg-forja-accent">
                            Agregar
                        </button>
                    </form>
                )}
            </div>
        </>
    );
}
