import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

interface Persona {
    id: number;
    name: string;
    email: string;
}

interface Props {
    administradoresGlobales: Persona[];
    subAdministradores: Persona[];
}

export default function Index({ administradoresGlobales, subAdministradores }: Props) {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
    });

    const crear: FormEventHandler = (e) => {
        e.preventDefault();
        post('/admin/roles', { onSuccess: () => reset() });
    };

    return (
        <>
            <Head title="Roles y permisos" />
            <div className="p-6 max-w-2xl">
                <h1 className="text-2xl font-bold mb-1">Roles y permisos</h1>
                <p className="text-sm text-gray-500 mb-6">
                    Administradores globales con acceso completo, más sub-administradores con
                    permisos configurables por módulo.
                </p>

                <h2 className="font-semibold mb-2">Administradores globales</h2>
                <table className="w-full text-sm mb-6">
                    <thead>
                        <tr className="text-left text-gray-500 border-b">
                            <th className="pb-2">Nombre</th>
                            <th className="pb-2">Correo</th>
                        </tr>
                    </thead>
                    <tbody>
                        {administradoresGlobales.map((a) => (
                            <tr key={a.id} className="border-b">
                                <td className="py-2">{a.name}</td>
                                <td className="py-2">{a.email}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                <h2 className="font-semibold mb-2">Sub-administradores</h2>
                <table className="w-full text-sm mb-6">
                    <thead>
                        <tr className="text-left text-gray-500 border-b">
                            <th className="pb-2">Nombre</th>
                            <th className="pb-2">Correo</th>
                            <th className="pb-2"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {subAdministradores.length === 0 ? (
                            <tr>
                                <td colSpan={3} className="py-4 text-center text-gray-400">
                                    Todavía no hay sub-administradores.
                                </td>
                            </tr>
                        ) : (
                            subAdministradores.map((s) => (
                                <tr key={s.id} className="border-b">
                                    <td className="py-2">{s.name}</td>
                                    <td className="py-2">{s.email}</td>
                                    <td className="py-2">
                                        <Link href={`/admin/roles/${s.id}`} className="text-blue-600 text-xs">
                                            Editar permisos →
                                        </Link>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>

                <h2 className="font-semibold mb-2">+ Nuevo sub-administrador</h2>
                <form onSubmit={crear} className="space-y-2">
                    <input
                        type="text"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        placeholder="Nombre completo"
                        className="border rounded p-2 w-full"
                    />
                    {errors.name && <p className="text-red-600 text-xs">{errors.name}</p>}

                    <input
                        type="email"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        placeholder="Correo"
                        className="border rounded p-2 w-full"
                    />
                    {errors.email && <p className="text-red-600 text-xs">{errors.email}</p>}

                    <input
                        type="password"
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        placeholder="Contraseña"
                        className="border rounded p-2 w-full"
                    />
                    {errors.password && <p className="text-red-600 text-xs">{errors.password}</p>}

                    <button type="submit" disabled={processing} className="bg-blue-600 text-white px-4 py-2 rounded">
                        Crear sub-administrador
                    </button>
                </form>
            </div>
        </>
    );
}