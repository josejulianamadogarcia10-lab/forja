import { Head, useForm, router } from '@inertiajs/react';
import { FormEventHandler } from 'react';

interface Patron {
    id: number;
    nombre: string;
    ejercicios_count: number;
}

interface Props {
    patrones: Patron[];
}

export default function PatronMovimiento({ patrones }: Props) {
    const { data, setData, post, processing, errors, reset } = useForm({ nombre: '' });

    const crear: FormEventHandler = (e) => {
        e.preventDefault();
        post('/admin/patrones', { onSuccess: () => reset() });
    };

  const eliminar = (id: number, nombre: string) => {
    if (confirm(`¿Eliminar "${nombre}"?`)) {
        router.delete(`/admin/patrones/${id}`);
    }
};

    return (
        <>
            <Head title="Patrones de movimiento" />
            <div className="p-6 max-w-xl">
                <h1 className="text-2xl font-bold mb-1">Patrones de movimiento</h1>
                <p className="text-sm text-gray-500 mb-6">
                    Sin restricciones de edición — no dispara ningún cálculo automático,
                    solo clasifica y filtra.
                </p>

                <table className="w-full text-sm mb-6">
                    <thead>
                        <tr className="text-left text-gray-500 border-b">
                            <th className="pb-2">Patrón</th>
                            <th className="pb-2">Ejercicios</th>
                            <th className="pb-2"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {patrones.map((p) => (
                            <tr key={p.id} className="border-b">
                                <td className="py-2">{p.nombre}</td>
                                <td className="py-2">{p.ejercicios_count}</td>
                                <td className="py-2">
                                    {p.ejercicios_count === 0 && (
                                        <button
                                            onClick={() => eliminar(p.id, p.nombre)}
                                            className="text-red-600 text-xs"
                                        >
                                            Eliminar
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                <form onSubmit={crear} className="flex gap-2">
                    <input
                        type="text"
                        value={data.nombre}
                        onChange={(e) => setData('nombre', e.target.value)}
                        placeholder="Nuevo patrón de movimiento..."
                        className="border rounded p-2 flex-1"
                    />
                    <button type="submit" disabled={processing} className="bg-blue-600 text-white px-4 py-2 rounded">
                        Agregar
                    </button>
                </form>
                {errors.nombre && <p className="text-red-600 text-sm mt-1">{errors.nombre}</p>}
            </div>
        </>
    );
}