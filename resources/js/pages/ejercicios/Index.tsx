import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { etiquetaComplejidad, etiquetaTamano } from '@/lib/etiquetas';
import { usePuedeEditar } from '@/hooks/use-puede-editar';

interface Ejercicio {
    id: number;
    nombre: string;
    grupo_muscular: string;
    patron_movimiento: { nombre: string };
    tipo_equipo: { nombre: string };
    musculo_principal: { nombre: string; tamano: string };
    complejidad: string;
    ejercicios_rutina_count: number;
}

interface Props {
    ejercicios: Ejercicio[];
    solo_fase1?: boolean;
}

export default function Index({ ejercicios, solo_fase1 }: Props) {
    const puedeEditar = usePuedeEditar('catalogo');

    const [filtro, setFiltro] = useState(solo_fase1 ? 'fase1' : 'todos');

    const [aEliminar, setAEliminar] = useState<Ejercicio | null>(null);
    const [errorEliminar, setErrorEliminar] = useState('');

    const confirmarEliminar = () => {
        if (!aEliminar) return;
        router.delete(`/admin/ejercicios/${aEliminar.id}`, {
            onSuccess: () => setAEliminar(null),
            onError: (errors) => setErrorEliminar(errors.eliminar ?? 'No se pudo eliminar el ejercicio.'),
        });
    };

    const handleFiltroChange = (value: string) => {
        setFiltro(value);
        router.get(
    '/admin/ejercicios',
    { solo_fase1: value === 'fase1' ? 1 : 0 },
    { preserveState: true, replace: true }
);
    };

    return (
        <>
            <Head title="Catálogo de ejercicios" />
            <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                    <h1 className="text-2xl font-bold text-forja-text">Catálogo de ejercicios</h1>
                    {puedeEditar && (
                        <Link
                            href="/admin/ejercicios/create"
                            className="bg-forja-primary text-white px-4 py-2 rounded hover:bg-forja-accent"
                        >
                            + Nuevo ejercicio
                        </Link>
                    )}
                </div>

                <div className="mb-4">
                    <select
                        value={filtro}
                        onChange={(e) => handleFiltroChange(e.target.value)}
                        className="border border-forja-muted bg-forja-card text-forja-text rounded p-2"
                    >
                        <option value="todos">Todos los ejercicios</option>
                        <option value="fase1">Solo aptos para Fase 1 (máquina guiada / peso corporal)</option>
                    </select>
                    <span className="ml-3 text-sm text-forja-muted">
                        Total: {ejercicios.length} {ejercicios.length === 1 ? 'ejercicio' : 'ejercicios'}
                    </span>
                </div>

                <table className="w-full border-collapse">
                    <thead>
                        <tr className="text-left border-b border-forja-muted text-forja-muted">
                            <th className="p-2 w-12">#</th>
                            <th className="p-2">Nombre</th>
                            <th className="p-2">Grupo muscular</th>
                            <th className="p-2">Músculo principal</th>
                            <th className="p-2">Tamaño</th>
                            <th className="p-2">Complejidad</th>
                            <th className="p-2"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {ejercicios.length === 0 ? (
                            <tr>
                                <td colSpan={7} className="p-4 text-center text-forja-muted">
                                    No hay ejercicios que coincidan con este filtro.
                                </td>
                            </tr>
                        ) : (
                            ejercicios.map((e, indice) => (
                                <tr key={e.id} className="border-b border-forja-muted/40">
                                    <td className="p-2 text-forja-muted">{indice + 1}</td>
                                    <td className="p-2 text-forja-text">{e.nombre}</td>
                                    <td className="p-2 text-forja-text">{e.grupo_muscular}</td>
                                    <td className="p-2 text-forja-text">{e.musculo_principal.nombre}</td>
                                    <td className="p-2 text-forja-text">{etiquetaTamano[e.musculo_principal.tamano] ?? e.musculo_principal.tamano}</td>
                                    <td className="p-2 text-forja-text">{etiquetaComplejidad[e.complejidad] ?? e.complejidad}</td>
                                    <td className="p-2">
                                        {puedeEditar && <div className="flex gap-2">
                                            <Link
                                                href={`/admin/ejercicios/${e.id}/edit`}
                                                className="text-xs bg-forja-primary/15 text-forja-primary border border-forja-primary/40 px-2 py-1 rounded hover:bg-forja-primary/25"
                                            >
                                                Editar
                                            </Link>
                                            <button
                                                onClick={() => {
                                                    setErrorEliminar('');
                                                    setAEliminar(e);
                                                }}
                                                className="text-xs bg-forja-danger/15 text-forja-danger border border-forja-danger/40 px-2 py-1 rounded hover:bg-forja-danger/25"
                                            >
                                                Eliminar
                                            </button>
                                        </div>}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>

                {aEliminar && (
                    <div className="fixed inset-0 bg-black/60 flex items-center justify-center">
                        <div className="bg-forja-card border border-forja-muted rounded-lg p-6 max-w-sm">
                            {aEliminar.ejercicios_rutina_count > 0 ? (
                                <>
                                    <h3 className="font-semibold mb-2 text-forja-text">No se puede eliminar</h3>
                                    <p className="text-sm text-forja-muted mb-4">
                                        "{aEliminar.nombre}" está asignado en {aEliminar.ejercicios_rutina_count} lugar(es) de rutinas de
                                        usuarios. Para no romper su historial, solo se pueden eliminar ejercicios que ninguna rutina use.
                                    </p>
                                    <button
                                        onClick={() => setAEliminar(null)}
                                        className="border border-forja-muted text-forja-text px-4 py-2 rounded text-sm hover:bg-forja-bg"
                                    >
                                        Entendido
                                    </button>
                                </>
                            ) : (
                                <>
                                    <h3 className="font-semibold mb-2 text-forja-text">¿Eliminar ejercicio?</h3>
                                    <p className="text-sm text-forja-muted mb-4">
                                        Se eliminará "{aEliminar.nombre}" del catálogo. Esta acción no se puede deshacer.
                                    </p>
                                    {errorEliminar && <p className="text-forja-danger text-sm mb-3">{errorEliminar}</p>}
                                    <div className="flex gap-2">
                                        <button
                                            onClick={confirmarEliminar}
                                            className="bg-forja-danger text-white px-4 py-2 rounded text-sm hover:opacity-90"
                                        >
                                            Sí, eliminar
                                        </button>
                                        <button
                                            onClick={() => setAEliminar(null)}
                                            className="border border-forja-muted text-forja-text px-4 py-2 rounded text-sm hover:bg-forja-bg"
                                        >
                                            Cancelar
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}