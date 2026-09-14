import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';


interface Ejercicio {
    nombre: string;
}

interface EjercicioRutina {
    id: number;
    ejercicio: Ejercicio;
}

interface DiaRutina {
    id: number;
    nombre: string;
    orden: number;
}

interface Props {
    ejercicioRutina: EjercicioRutina;
    otrosDias: DiaRutina[];
}

export default function Reubicar({ ejercicioRutina, otrosDias }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        nuevo_dia_rutina_id: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(`/ejercicios-rutina/${ejercicioRutina.id}/reubicar`);
    };

    return (
        <>
            <Head title="Mover ejercicio" />
            <div className="p-6 max-w-xl">
                <h1 className="text-2xl font-bold mb-1">Mover ejercicio a otro día</h1>
                <p className="text-sm text-gray-500 mb-6">
                    <strong>{ejercicioRutina.ejercicio.nombre}</strong> — tu progresión, peso y racha se conservan intactos.
                </p>

                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <label className="block mb-2 font-medium">Elegí el nuevo día</label>
                        {otrosDias.length === 0 ? (
                            <p className="text-sm text-gray-500">No hay otros días en esta rutina.</p>
                        ) : (
                            <div className="space-y-2">
                                {otrosDias.map((dia) => (
                                    <label
                                        key={dia.id}
                                        className={`block border rounded p-3 cursor-pointer ${
                                            data.nuevo_dia_rutina_id === String(dia.id)
                                                ? 'border-blue-600 bg-blue-50'
                                                : ''
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="nuevo_dia_rutina_id"
                                            value={dia.id}
                                            checked={data.nuevo_dia_rutina_id === String(dia.id)}
                                            onChange={(e) => setData('nuevo_dia_rutina_id', e.target.value)}
                                            className="mr-2"
                                        />
                                        {dia.nombre}
                                    </label>
                                ))}
                            </div>
                        )}
                        {errors.nuevo_dia_rutina_id && (
                            <p className="text-red-600 text-sm mt-1">{errors.nuevo_dia_rutina_id}</p>
                        )}
                    </div>

                  <div className="flex gap-2">
    <button
        type="submit"
        disabled={processing || otrosDias.length === 0}
        className="bg-blue-600 text-white px-6 py-2 rounded"
    >
        Confirmar movimiento
    </button>
    <Link
        href="/rutina"
        className="border border-gray-300 px-6 py-2 rounded text-center"
    >
        Cancelar
    </Link>
</div>
                </form>
            </div>
        </>
    );
}