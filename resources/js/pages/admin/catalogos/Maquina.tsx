import { Head, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

interface TipoEquipo {
    nombre: string;
}

interface MaquinaItem {
    id: number;
    nombre: string;
    tipo_equipo: TipoEquipo;
}

interface Props {
    maquinas: MaquinaItem[];
    tipoMaquinaExiste: boolean;
}

export default function Maquina({ maquinas, tipoMaquinaExiste }: Props) {
    const { data, setData, post, processing, errors, reset } = useForm({ nombre: '' });

    const crear: FormEventHandler = (e) => {
        e.preventDefault();
        post('/admin/maquinas', { onSuccess: () => reset() });
    };

    return (
        <>
            <Head title="Máquinas" />
            <div className="p-6 max-w-xl">
                <h1 className="text-2xl font-bold mb-1">Máquinas</h1>
                <p className="text-sm text-gray-500 mb-6">
                    Catálogo hijo de Equipo — solo aparece como opción cuando un ejercicio
                    tiene Equipo = Máquina.
                </p>

                {!tipoMaquinaExiste && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded p-3 mb-4 text-sm">
                        Todavía no existe el tipo de equipo "Máquina" — creálo primero en la
                        pantalla de Equipo, con ese nombre exacto.
                    </div>
                )}

                <table className="w-full text-sm mb-6">
                    <thead>
                        <tr className="text-left text-gray-500 border-b">
                            <th className="pb-2">Máquina</th>
                        </tr>
                    </thead>
                    <tbody>
                        {maquinas.map((m) => (
                            <tr key={m.id} className="border-b">
                                <td className="py-2">{m.nombre}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                <form onSubmit={crear} className="flex gap-2">
                    <input
                        type="text"
                        value={data.nombre}
                        onChange={(e) => setData('nombre', e.target.value)}
                        placeholder="Nueva máquina..."
                        disabled={!tipoMaquinaExiste}
                        className="border rounded p-2 flex-1"
                    />
                    <button
                        type="submit"
                        disabled={processing || !tipoMaquinaExiste}
                        className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
                    >
                        Agregar
                    </button>
                </form>
                {errors.nombre && <p className="text-red-600 text-sm mt-1">{errors.nombre}</p>}
            </div>
        </>
    );
}