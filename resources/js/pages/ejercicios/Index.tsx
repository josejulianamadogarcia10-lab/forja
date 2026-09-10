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
                    <h1 className="text-2xl font-bold">Catálogo de ejercicios</h1>
                    <Link
                        href="/ejercicios/create"
                        className="bg-blue-600 text-white px-4 py-2 rounded"
                    >
                        + Nuevo ejercicio
                    </Link>
                </div>

                <div className="mb-4">
                    <select
                        value={filtro}
                        onChange={(e) => handleFiltroChange(e.target.value)}
                        className="border rounded p-2"
                    >
                        <option value="todos">Todos los ejercicios</option>
                        <option value="fase1">Solo aptos para Fase 1 (máquina guiada / peso corporal)</option>
                    </select>
                </div>

                <table className="w-full border-collapse">
                    <thead>
                        <tr className="text-left border-b">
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
                                <td colSpan={6} className="p-4 text-center text-gray-500">
                                    No hay ejercicios que coincidan con este filtro.
                                </td>
                            </tr>
                        ) : (
                            ejercicios.map((e) => (
                                <tr key={e.id} className="border-b">
                                    <td className="p-2">{e.nombre}</td>
                                    <td className="p-2">{e.grupo_muscular}</td>
                                    <td className="p-2">{e.musculo_principal.nombre}</td>
                                    <td className="p-2">{e.musculo_principal.tamano}</td>
                                    <td className="p-2">{e.complejidad}</td>
                                    <td className="p-2 flex gap-2">
                                        <Link href={`/ejercicios/${e.id}/edit`} className="text-blue-600">
                                            Editar
                                        </Link>
                                        <button onClick={() => handleDelete(e.id)} className="text-red-600">
                                            Eliminar
                                        </button>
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