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
            return; // no cambió nada, no hace falta confirmar ni guardar
        }

        if (musculo.ejercicios_count > 0) {
            // Tiene ejercicios asociados — pedir confirmación explícita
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
                <h1 className="text-2xl font-bold mb-1">Taxonomía de músculos</h1>
                <p className="text-sm text-gray-500 mb-6">
                    Fuente única de verdad para el campo "Músculo principal" y su tamaño.
                    Cambiar el tamaño afecta retroactivamente a todos los ejercicios que ya lo usan.
                </p>

                <table className="w-full text-sm mb-6">
                    <thead>
                        <tr className="text-left text-gray-500 border-b">
                            <th className="pb-2">Músculo</th>
                            <th className="pb-2">Tamaño</th>
                            <th className="pb-2">Ejercicios</th>
                            <th className="pb-2"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {musculos.map((m) => (
                            <tr key={m.id} className="border-b">
                                <td className="py-2">{m.nombre}</td>
                                <td className="py-2">
                                    {editando === m.id ? (
                                        <select
                                            value={tamanoPendiente}
                                            onChange={(e) => setTamanoPendiente(e.target.value)}
                                            className="border rounded p-1"
                                        >
                                            <option value="grande">Grande</option>
                                            <option value="mediano">Mediano</option>
                                            <option value="pequeno">Pequeño</option>
                                        </select>
                                    ) : (
                                        <span className="text-xs bg-gray-100 px-2 py-0.5 rounded">
                                            {etiquetaTamano[m.tamano]}
                                        </span>
                                    )}
                                </td>
                                <td className="py-2">{m.ejercicios_count}</td>
                                <td className="py-2">
                                    {editando === m.id ? (
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => intentarGuardar(m)}
                                                className="text-blue-600 text-xs"
                                            >
                                                Guardar
                                            </button>
                                            <button
                                                onClick={() => setEditando(null)}
                                                className="text-gray-400 text-xs"
                                            >
                                                Cancelar
                                            </button>
                                        </div>
                                    ) : (
                                        <button
                                            onClick={() => iniciarEdicion(m)}
                                            className="text-blue-600 text-xs"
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
                    <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
                        <div className="bg-white rounded-lg p-6 max-w-sm">
                            <h3 className="font-semibold mb-2">¿Confirmar el cambio?</h3>
                            <p className="text-sm text-gray-600 mb-4">
                                Esto afecta a <strong>{confirmando.ejercicios_count}</strong> ejercicio(s)
                                que ya usan "{confirmando.nombre}" como músculo principal — el nuevo
                                tamaño se aplica de inmediato a todos ellos.
                            </p>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => guardarCambio(confirmando)}
                                    className="bg-blue-600 text-white px-4 py-2 rounded text-sm"
                                >
                                    Sí, confirmar
                                </button>
                                <button
                                    onClick={() => {
                                        setConfirmando(null);
                                        setEditando(null);
                                    }}
                                    className="border border-gray-300 px-4 py-2 rounded text-sm"
                                >
                                    Cancelar
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                <h2 className="font-semibold mb-2">+ Nuevo músculo</h2>
                <form onSubmit={crearMusculo} className="flex gap-2">
                    <input
                        type="text"
                        value={formNuevo.data.nombre}
                        onChange={(e) => formNuevo.setData('nombre', e.target.value)}
                        placeholder="Nombre del músculo"
                        className="border rounded p-2 flex-1"
                    />
                    <select
                        value={formNuevo.data.tamano}
                        onChange={(e) => formNuevo.setData('tamano', e.target.value)}
                        className="border rounded p-2"
                    >
                        <option value="grande">Grande</option>
                        <option value="mediano">Mediano</option>
                        <option value="pequeno">Pequeño</option>
                    </select>
                    <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">
                        Agregar
                    </button>
                </form>
                {formNuevo.errors.nombre && (
                    <p className="text-red-600 text-sm mt-1">{formNuevo.errors.nombre}</p>
                )}
            </div>
        </>
    );
}