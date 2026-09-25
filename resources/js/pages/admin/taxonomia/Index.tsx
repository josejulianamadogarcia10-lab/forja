import { Head, useForm } from '@inertiajs/react';
import { FormEventHandler, useState } from 'react';

interface Musculo {
    id: number;
    nombre: string;
    tamano: 'grande' | 'mediano' | 'pequeno';
    ejercicios_count: number;
}

interface Props {
    musculos: Musculo[];
}

const etiquetaTamano: Record<string, string> = {
    grande: 'Grande',
    mediano: 'Mediano',
    pequeno: 'Pequeño',
};

export default function Index({ musculos }: Props) {
    const [editando, setEditando] = useState<number | null>(null);
    const [tamanoPendiente, setTamanoPendiente] = useState<string>('');
    const [confirmando, setConfirmando] = useState<Musculo | null>(null);

    const formNuevo = useForm({
        nombre: '',
        tamano: 'mediano',
    });

    const crearMusculo: FormEventHandler = (e) => {
        e.preventDefault();
        formNuevo.post('/admin/taxonomia', {
            onSuccess: () => formNuevo.reset(),
        });
    };

    const iniciarEdicion = (musculo: Musculo) => {
        setEditando(musculo.id);
        setTamanoPendiente(musculo.tamano);
    };

    const intentarGuardar = (musculo: Musculo) => {
        if (tamanoPendiente === musculo.tamano) {
            setEditando(null);
            return;
        }

        if (musculo.ejercicios_count > 0) {
            setConfirmando(musculo);
        } else {
            guardarCambio(musculo);
        }
    };

    const guardarCambio = (musculo: Musculo) => {
        formNuevo.transform(() => ({ tamano: tamanoPendiente }));
        formNuevo.put(`/admin/taxonomia/${musculo.id}`, {
            onSuccess: () => {
                setEditando(null);
                setConfirmando(null);
                formNuevo.transform((data) => data);
            },
        });
    };

    return (
        <>
            <Head title="Taxonomía de músculos" />
            <div className="p-6 max-w-2xl">
                <h1 className="text-2xl font-bold mb-1 text-forja-text">Taxonomía de músculos</h1>
                <p className="text-sm text-forja-muted mb-6">
                    Fuente única de verdad para el campo "Músculo principal" y su tamaño.
                    Cambiar el tamaño afecta retroactivamente a todos los ejercicios que ya lo usan.
                </p>

                <table className="w-full text-sm mb-6">
                    <thead>
                        <tr className="text-left text-forja-muted border-b border-forja-muted">
                            <th className="pb-2">Músculo</th>
                            <th className="pb-2">Tamaño</th>
                            <th className="pb-2">Ejercicios</th>
                            <th className="pb-2"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {musculos.map((m) => (
                            <tr key={m.id} className="border-b border-forja-muted/40">
                                <td className="py-2 text-forja-text">{m.nombre}</td>
                                <td className="py-2">
                                    {editando === m.id ? (
                                        <select
                                            value={tamanoPendiente}
                                            onChange={(e) => setTamanoPendiente(e.target.value)}
                                            className="border border-forja-muted bg-forja-card text-forja-text rounded p-1"
                                        >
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
                                <td className="py-2 text-forja-text">{m.ejercicios_count}</td>
                                <td className="py-2">
                                    {editando === m.id ? (
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => intentarGuardar(m)}
                                                className="text-forja-primary text-xs hover:text-forja-accent"
                                            >
                                                Guardar
                                            </button>
                                            <button
                                                onClick={() => setEditando(null)}
                                                className="text-forja-muted text-xs hover:text-forja-text"
                                            >
                                                Cancelar
                                            </button>
                                        </div>
                                    ) : (
                                        <button
                                            onClick={() => iniciarEdicion(m)}
                                            className="text-forja-primary text-xs hover:text-forja-accent"
                                        >
                                            Editar →
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {confirmando && (
                    <div className="fixed inset-0 bg-black/60 flex items-center justify-center">
                        <div className="bg-forja-card border border-forja-muted rounded-lg p-6 max-w-sm">
                            <h3 className="font-semibold mb-2 text-forja-text">¿Confirmar el cambio?</h3>
                            <p className="text-sm text-forja-muted mb-4">
                                Esto afecta a <strong className="text-forja-text">{confirmando.ejercicios_count}</strong> ejercicio(s)
                                que ya usan "{confirmando.nombre}" como músculo principal — el nuevo
                                tamaño se aplica de inmediato a todos ellos.
                            </p>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => guardarCambio(confirmando)}
                                    className="bg-forja-primary text-white px-4 py-2 rounded text-sm hover:bg-forja-accent"
                                >
                                    Sí, confirmar
                                </button>
                                <button
                                    onClick={() => {
                                        setConfirmando(null);
                                        setEditando(null);
                                    }}
                                    className="border border-forja-muted text-forja-text px-4 py-2 rounded text-sm hover:bg-forja-bg"
                                >
                                    Cancelar
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                <h2 className="font-semibold mb-2 text-forja-text">+ Nuevo músculo</h2>
                <form onSubmit={crearMusculo} className="flex gap-2">
                    <input
                        type="text"
                        value={formNuevo.data.nombre}
                        onChange={(e) => formNuevo.setData('nombre', e.target.value)}
                        placeholder="Nombre del músculo"
                        className="border border-forja-muted bg-forja-card text-forja-text rounded p-2 flex-1 placeholder:text-forja-muted"
                    />
                    <select
                        value={formNuevo.data.tamano}
                        onChange={(e) => formNuevo.setData('tamano', e.target.value)}
                        className="border border-forja-muted bg-forja-card text-forja-text rounded p-2"
                    >
                        <option value="grande">Grande</option>
                        <option value="mediano">Mediano</option>
                        <option value="pequeno">Pequeño</option>
                    </select>
                    <button
                        type="submit"
                        className="bg-forja-primary text-white px-4 py-2 rounded hover:bg-forja-accent"
                    >
                        Agregar
                    </button>
                </form>
                {formNuevo.errors.nombre && (
                    <p className="text-forja-danger text-sm mt-1">{formNuevo.errors.nombre}</p>
                )}
            </div>
        </>
    );
}