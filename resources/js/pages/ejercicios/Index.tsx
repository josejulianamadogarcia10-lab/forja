import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

interface Ejercicio {
    id: number;
    nombre: string;
    grupo_muscular: string;
    patron_movimiento: { nombre: string };
    tipo_equipo: { nombre: string };
    musculo_principal: { nombre: string; tamano: string };
    complejidad: string;
}

interface Props {
    ejercicios: Ejercicio[];
    solo_fase1?: boolean;
}

export default function Index({ ejercicios, solo_fase1 }: Props) {
    const [filtro, setFiltro] = useState(solo_fase1 ? 'fase1' : 'todos');

    const handleDelete = (id: number) => {
        if (confirm('¿Eliminar este ejercicio?')) {
            router.delete(`/ejercicios/${id}`);
        }
    };

    const handleFiltroChange = (value: string) => {
        setFiltro(value);
        router.get(
            '/ejercicios',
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
                    <Link
                        href="/ejercicios/create"
                        className="bg-forja-primary text-white px-4 py-2 rounded hover:bg-forja-accent"
                    >
                        + Nuevo ejercicio
                    </Link>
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
                </div>

                <table className="w-full border-collapse">
                    <thead>
                        <tr className="text-left border-b border-forja-muted text-forja-muted">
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
                                <td colSpan={6} className="p-4 text-center text-forja-muted">
                                    No hay ejercicios que coincidan con este filtro.
                                </td>
                            </tr>
                        ) : (
                            ejercicios.map((e) => (
                                <tr key={e.id} className="border-b border-forja-muted/40">
                                    <td className="p-2 text-forja-text">{e.nombre}</td>
                                    <td className="p-2 text-forja-text">{e.grupo_muscular}</td>
                                    <td className="p-2 text-forja-text">{e.musculo_principal.nombre}</td>
                                    <td className="p-2 text-forja-text">{e.musculo_principal.tamano}</td>
                                    <td className="p-2 text-forja-text">{e.complejidad}</td>
                                    <td className="p-2">
                                        <div className="flex gap-2">
                                            <Link
                                                href={`/ejercicios/${e.id}/edit`}
                                                className="text-xs bg-forja-primary/15 text-forja-primary border border-forja-primary/40 px-2 py-1 rounded hover:bg-forja-primary/25"
                                            >
                                                Editar
                                            </Link>
                                            <button
                                                onClick={() => handleDelete(e.id)}
                                                className="text-xs bg-forja-danger/15 text-forja-danger border border-forja-danger/40 px-2 py-1 rounded hover:bg-forja-danger/25"
                                            >
                                                Eliminar
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </>
    );
}