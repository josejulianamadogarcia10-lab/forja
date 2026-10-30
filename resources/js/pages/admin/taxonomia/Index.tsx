import { Head, router, usePage } from '@inertiajs/react';
import { FormEventHandler, useState } from 'react';
import { ConfirmarAccion } from '@/components/confirmar-accion';
import { usePuedeEditar } from '@/hooks/use-puede-editar';

interface Musculo {
    id: number;
    nombre: string;
    tamano: 'grande' | 'mediano' | 'pequeno';
    grupo_muscular: string | null;
    ejercicios_count: number;
}

interface Props {
    musculos: Musculo[];
    gruposMusculares: string[];
}

const etiquetaTamano: Record<string, string> = {
    grande: 'Grande',
    mediano: 'Mediano',
    pequeno: 'Pequeño',
};

const campoClase = 'border border-forja-muted bg-forja-card text-forja-text rounded p-1';

export default function Index({ musculos, gruposMusculares }: Props) {
    const puedeEditar = usePuedeEditar('catalogo');
    const errores = usePage<{ errors: Record<string, string> }>().props.errors;
    const [editando, setEditando] = useState<number | null>(null);
    const [form, setForm] = useState({ nombre: '', tamano: 'mediano' as string, grupo_muscular: '' });
    const [confirmando, setConfirmando] = useState<Musculo | null>(null);
    const [nuevo, setNuevo] = useState({ nombre: '', tamano: 'mediano', grupo_muscular: '' });

    const crearMusculo: FormEventHandler = (e) => {
        e.preventDefault();
        router.post('/admin/taxonomia', nuevo, { onSuccess: () => setNuevo({ nombre: '', tamano: 'mediano', grupo_muscular: '' }) });
    };

    const iniciarEdicion = (m: Musculo) => {
        setEditando(m.id);
        setForm({ nombre: m.nombre, tamano: m.tamano, grupo_muscular: m.grupo_muscular ?? '' });
    };

    const guardarCambio = (m: Musculo) => {
        router.put(`/admin/taxonomia/${m.id}`, form, {
            onSuccess: () => {
                setEditando(null);
                setConfirmando(null);
            },
            onError: () => setConfirmando(null),
        });
    };

    const intentarGuardar = (m: Musculo) => {
        // Cambiar el tamaño o el grupo afecta de inmediato a los ejercicios que ya usan el músculo.
        const cambioImportante = form.tamano !== m.tamano || form.grupo_muscular !== (m.grupo_muscular ?? '');
        if (cambioImportante && m.ejercicios_count > 0) {
            setConfirmando(m);
        } else {
            guardarCambio(m);
        }
    };

    const [aEliminar, setAEliminar] = useState<Musculo | null>(null);

    const eliminar = () => {
        if (aEliminar) {
            router.delete(`/admin/taxonomia/${aEliminar.id}`, { onFinish: () => setAEliminar(null) });
        }
    };

    return (
        <>
            <Head title="Taxonomía de músculos" />
            <div className="p-6 max-w-3xl">
                <h1 className="text-2xl font-bold mb-1 text-forja-text">Taxonomía de músculos</h1>
                <p className="text-sm text-forja-muted mb-6">
                    Fuente única de verdad para el campo "Músculo principal" y su tamaño.
                    Cada músculo pertenece a un grupo muscular (Pecho, Hombro, Espalda, Brazo o Pierna): los ejercicios toman de aquí su tamaño y su grupo. Cambiar el tamaño o el grupo afecta retroactivamente a todos los ejercicios que ya lo usan.
                </p>

                <table className="w-full text-sm mb-2">
                    <thead>
                        <tr className="text-left text-forja-muted border-b border-forja-muted">
                            <th className="pb-2">Músculo</th>
                            <th className="pb-2">Tamaño</th>
                            <th className="pb-2">Grupo</th>
                            <th className="pb-2">Ejercicios</th>
                            <th className="pb-2"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {musculos.map((m) => (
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
                                <td className="py-2">
                                    {editando === m.id ? (
                                        <select value={form.tamano} onChange={(e) => setForm({ ...form, tamano: e.target.value })} className={campoClase}>
                                            <option value="grande">Grande</option>
                                            <option value="mediano">Mediano</option>
                                            <option value="pequeno">Pequeño</option>
                                        </select>
                                    ) : (
                                        <span className="text-xs bg-forja-bg border border-forja-muted text-forja-muted px-2 py-0.5 rounded">
                                            {etiquetaTamano[m.tamano]}
                                        </span>
                                    )}
                                </td>
                                <td className="py-2 text-forja-text">
                                    {editando === m.id ? (
                                        <select value={form.grupo_muscular} onChange={(e) => setForm({ ...form, grupo_muscular: e.target.value })} className={campoClase}>
                                            <option value="">Seleccionar...</option>
                                            {gruposMusculares.map((g) => (
                                                <option key={g} value={g}>{g}</option>
                                            ))}
                                        </select>
                                    ) : m.grupo_muscular ? (
                                        m.grupo_muscular
                                    ) : (
                                        <span className="text-xs text-forja-warning">Sin asignar</span>
                                    )}
                                </td>
                                <td className="py-2 text-forja-text">{m.ejercicios_count}</td>
                                <td className="py-2">
                                    {puedeEditar && (
                                        <div className="flex gap-3 justify-end">
                                            {editando === m.id ? (
                                                <>
                                                    <button onClick={() => intentarGuardar(m)} className="text-forja-primary text-xs hover:text-forja-accent">
                                                        Guardar
                                                    </button>
                                                    <button onClick={() => setEditando(null)} className="text-forja-muted text-xs hover:text-forja-text">
                                                        Cancelar
                                                    </button>
                                                </>
                                            ) : (
                                                <>
                                                    <button onClick={() => iniciarEdicion(m)} className="text-forja-primary text-xs hover:text-forja-accent">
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
                {(errores.nombre || errores.tamano || errores.grupo_muscular || errores.catalogo) && (
                    <p className="text-forja-danger text-sm mb-4">{errores.nombre ?? errores.tamano ?? errores.grupo_muscular ?? errores.catalogo}</p>
                )}

                {confirmando && (
                    <div className="fixed inset-0 bg-black/60 flex items-center justify-center">
                        <div className="bg-forja-card border border-forja-muted rounded-lg p-6 max-w-sm">
                            <h3 className="font-semibold mb-2 text-forja-text">¿Confirmar el cambio?</h3>
                            <p className="text-sm text-forja-muted mb-4">
                                Esto afecta a <strong className="text-forja-text">{confirmando.ejercicios_count}</strong> ejercicio(s)
                                que ya usan "{confirmando.nombre}" como músculo principal — el nuevo
                                cambio se aplica de inmediato a todos ellos.
                            </p>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => guardarCambio(confirmando)}
                                    className="bg-forja-primary text-white px-4 py-2 rounded text-sm hover:bg-forja-accent"
                                >
                                    Sí, confirmar
                                </button>
                                <button
                                    onClick={() => setConfirmando(null)}
                                    className="border border-forja-muted text-forja-text px-4 py-2 rounded text-sm hover:bg-forja-bg"
                                >
                                    Cancelar
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {aEliminar && (
                    <ConfirmarAccion
                        titulo={aEliminar.ejercicios_count > 0 ? 'No se puede eliminar' : '¿Eliminar músculo?'}
                        mensaje={
                            aEliminar.ejercicios_count > 0
                                ? `"${aEliminar.nombre}" es el músculo principal de ${aEliminar.ejercicios_count} ejercicio(s). Cambia primero el músculo de esos ejercicios para poder eliminarlo.`
                                : `Se eliminará "${aEliminar.nombre}" de la taxonomía.`
                        }
                        bloqueado={aEliminar.ejercicios_count > 0}
                        textoConfirmar="Sí, eliminar"
                        peligro
                        onConfirmar={eliminar}
                        onCancelar={() => setAEliminar(null)}
                    />
                )}

                {puedeEditar && (
                    <>
                        <h2 className="font-semibold mb-2 mt-4 text-forja-text">+ Nuevo músculo</h2>
                        <form onSubmit={crearMusculo} className="flex gap-2">
                            <input
                                type="text"
                                value={nuevo.nombre}
                                onChange={(e) => setNuevo({ ...nuevo, nombre: e.target.value })}
                                placeholder="Nombre del músculo"
                                className="border border-forja-muted bg-forja-card text-forja-text rounded p-2 flex-1 placeholder:text-forja-muted"
                            />
                            <select
                                value={nuevo.tamano}
                                onChange={(e) => setNuevo({ ...nuevo, tamano: e.target.value })}
                                className="border border-forja-muted bg-forja-card text-forja-text rounded p-2"
                            >
                                <option value="grande">Grande</option>
                                <option value="mediano">Mediano</option>
                                <option value="pequeno">Pequeño</option>
                            </select>
                            <select
                                value={nuevo.grupo_muscular}
                                onChange={(e) => setNuevo({ ...nuevo, grupo_muscular: e.target.value })}
                                className="border border-forja-muted bg-forja-card text-forja-text rounded p-2"
                            >
                                <option value="">Grupo...</option>
                                {gruposMusculares.map((g) => (
                                    <option key={g} value={g}>{g}</option>
                                ))}
                            </select>
                            <button type="submit" className="bg-forja-primary text-white px-4 py-2 rounded hover:bg-forja-accent">
                                Agregar
                            </button>
                        </form>
                    </>
                )}
            </div>
        </>
    );
}
