import { Head, Link, router } from '@inertiajs/react';
import { FormEventHandler, useState } from 'react';

interface Usuario {
    id: number;
    name: string;
    email: string;
    rol: string;
    objetivo: string | null;
    nivel: string | null;
    cumplimiento_promedio: number | null;
}

interface Props {
    usuarios: Usuario[];
    busqueda: string | null;
}

export default function Index({ usuarios, busqueda }: Props) {
    const [texto, setTexto] = useState(busqueda ?? '');

    const buscar: FormEventHandler = (e) => {
        e.preventDefault();
        router.get('/admin/usuarios', { busqueda: texto }, { preserveState: true });
    };

    return (
        <>
            <Head title="Gestión de usuarios" />
            <div className="p-6 max-w-5xl">
                <h1 className="text-2xl font-bold mb-1">Gestión de usuarios</h1>
                <p className="text-sm text-gray-500 mb-6">
                    Vista agregada — cumplimiento y estado, no el detalle de cada serie registrada.
                </p>

                <form onSubmit={buscar} className="mb-4 flex gap-2">
                    <input
                        type="text"
                        value={texto}
                        onChange={(e) => setTexto(e.target.value)}
                        placeholder="Buscar por nombre o correo..."
                        className="border rounded p-2 flex-1"
                    />
                    <button type="submit" className="border border-gray-300 px-4 py-2 rounded">
                        Filtrar
                    </button>
                </form>

                <table className="w-full text-sm">
                    <thead>
                        <tr className="text-left text-gray-500 border-b">
                            <th className="pb-2">Usuario</th>
                            <th className="pb-2">Objetivo</th>
                            <th className="pb-2">Nivel</th>
                            <th className="pb-2">Cumplimiento</th>
                            <th className="pb-2">Rol</th>
                            <th className="pb-2"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {usuarios.map((u) => (
                            <tr key={u.id} className="border-b">
                                <td className="py-2">
                                    <div>{u.name}</div>
                                    <div className="text-xs text-gray-400">{u.email}</div>
                                </td>
                                <td className="py-2">{u.objetivo ?? '—'}</td>
                                <td className="py-2">{u.nivel ?? '—'}</td>
                                <td className="py-2">
                                    {u.cumplimiento_promedio !== null ? `${u.cumplimiento_promedio}%` : '—'}
                                </td>
                                <td className="py-2">
                                    <span className="text-xs bg-gray-100 px-2 py-0.5 rounded">{u.rol}</span>
                                </td>
                                <td className="py-2">
                                    <Link href={`/admin/usuarios/${u.id}`} className="text-blue-600 text-xs">
                                        Ver →
                                    </Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    );
}