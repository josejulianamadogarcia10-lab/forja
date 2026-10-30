import { Head, Link, useForm, usePage } from '@inertiajs/react';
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
    // Solo el administrador global crea sub-administradores y cambia permisos.
    const { auth } = usePage<{ auth: { user: { rol: string } } }>().props;
    const puedeEditar = auth.user.rol === 'administrador_global';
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
                <h1 className="text-2xl font-bold mb-1 text-forja-text">Roles y permisos</h1>
                <p className="text-sm text-forja-muted mb-6">
                    Administradores globales con acceso completo, más sub-administradores con
                    permisos configurables por módulo.
                </p>

                <h2 className="font-semibold mb-2 text-forja-text">Administradores globales</h2>
                <table className="w-full text-sm mb-6">
                    <thead>
                        <tr className="text-left text-forja-muted border-b border-forja-muted">
                            <th className="pb-2">Nombre</th>
                            <th className="pb-2">Correo</th>
                        </tr>
                    </thead>
                    <tbody>
                        {administradoresGlobales.map((a) => (
                            <tr key={a.id} className="border-b border-forja-muted/40">
                                <td className="py-2 text-forja-text">{a.name}</td>
                                <td className="py-2 text-forja-text">{a.email}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                <h2 className="font-semibold mb-2 text-forja-text">Sub-administradores</h2>
                <table className="w-full text-sm mb-6">
                    <thead>
                        <tr className="text-left text-forja-muted border-b border-forja-muted">
                            <th className="pb-2">Nombre</th>
                            <th className="pb-2">Correo</th>
                            <th className="pb-2"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {subAdministradores.length === 0 ? (
                            <tr>
                                <td colSpan={3} className="py-4 text-center text-forja-muted">
                                    Todavía no hay sub-administradores.
                                </td>
                            </tr>
                        ) : (
                            subAdministradores.map((s) => (
                                <tr key={s.id} className="border-b border-forja-muted/40">
                                    <td className="py-2 text-forja-text">{s.name}</td>
                                    <td className="py-2 text-forja-text">{s.email}</td>
                                    <td className="py-2">
                                        <Link
                                            href={`/admin/roles/${s.id}`}
                                            className="inline-block text-xs bg-forja-primary/15 text-forja-primary border border-forja-primary/40 px-2 py-1 rounded hover:bg-forja-primary/25"
                                        >
                                            Editar permisos →
                                        </Link>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>

                {puedeEditar && <div className="border border-forja-muted rounded-lg p-4 bg-forja-card">
                    <h2 className="font-semibold mb-1 text-forja-text">Crear un nuevo sub-administrador</h2>
                    <p className="text-xs text-forja-muted mb-4">
                        Esto crea una cuenta administrativa nueva, distinta de una cuenta de usuario
                        que entrena. Al crearla, todos sus permisos arrancan deshabilitados. Vas a
                        poder habilitarlos módulo por módulo desde "Editar permisos" una vez creada.
                    </p>

                    <form onSubmit={crear} className="space-y-2">
                        <input
                            type="text"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            placeholder="Nombre completo"
                            className="border border-forja-muted bg-forja-bg text-forja-text rounded p-2 w-full placeholder:text-forja-muted"
                        />
                        {errors.name && <p className="text-forja-danger text-xs">{errors.name}</p>}

                        <input
                            type="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            placeholder="Correo"
                            className="border border-forja-muted bg-forja-bg text-forja-text rounded p-2 w-full placeholder:text-forja-muted"
                        />
                        {errors.email && <p className="text-forja-danger text-xs">{errors.email}</p>}

                        <input
                            type="password"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            placeholder="Contraseña"
                            className="border border-forja-muted bg-forja-bg text-forja-text rounded p-2 w-full placeholder:text-forja-muted"
                        />
                        {errors.password && <p className="text-forja-danger text-xs">{errors.password}</p>}

                        <button
                            type="submit"
                            disabled={processing}
                            className="bg-forja-primary text-white px-4 py-2 rounded hover:bg-forja-accent disabled:opacity-50"
                        >
                            Crear sub-administrador
                        </button>
                    </form>
                </div>}
            </div>
        </>
    );
}