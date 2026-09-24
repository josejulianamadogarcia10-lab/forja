import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

interface Ejercicio {
    id: number;
    nombre: string;
    grupo_muscular: string;
}

interface EjercicioRutina {
    id: number;
    series: number;
    reps_objetivo: number;
    peso_actual_kg: number | null;
    fase_progresion: 'reps' | 'peso';
    ejercicio: Ejercicio;
}

interface Props {
    ejercicioRutina: EjercicioRutina;
    alternativas: Ejercicio[];
}

export default function Sustituir({ ejercicioRutina, alternativas }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        nuevo_ejercicio_id: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(`/ejercicios-rutina/${ejercicioRutina.id}/sustituir`);
    };

    return (
        <>
            <Head title="Sustituir ejercicio" />
            <div className="p-6 max-w-xl">
                <h1 className="text-2xl font-bold mb-1 text-forja-text">Sustituir ejercicio</h1>
                <p className="text-sm text-forja-muted mb-6">
                    Reemplazando: <strong className="text-forja-text">{ejercicioRutina.ejercicio.nombre}</strong> ({ejercicioRutina.ejercicio.grupo_muscular})
                </p>

                <div className="bg-forja-accent/10 border border-forja-accent rounded p-3 mb-6 text-sm text-forja-text">
                    El nuevo ejercicio hereda tu progresión con un descuento conservador —
                    {ejercicioRutina.fase_progresion === 'reps'
                        ? ' mismo peso, con 1-2 reps menos hasta que te adaptes.'
                        : ' mismas reps, con 10% menos de peso hasta que te adaptes.'}
                </div>

                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <label className="block mb-2 font-medium text-forja-text">Elegí una alternativa</label>
                        {alternativas.length === 0 ? (
                            <p className="text-sm text-forja-muted">
                                No hay otros ejercicios de "{ejercicioRutina.ejercicio.grupo_muscular}" en el catálogo todavía.
                            </p>
                        ) : (
                            <div className="space-y-2">
                                {alternativas.map((alt) => (
                                    <label
                                        key={alt.id}
                                        className={`block border rounded p-3 cursor-pointer text-forja-text ${
                                            data.nuevo_ejercicio_id === String(alt.id)
                                                ? 'border-forja-primary bg-forja-primary/15'
                                                : 'border-forja-muted bg-forja-card hover:bg-forja-bg'
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="nuevo_ejercicio_id"
                                            value={alt.id}
                                            checked={data.nuevo_ejercicio_id === String(alt.id)}
                                            onChange={(e) => setData('nuevo_ejercicio_id', e.target.value)}
                                            className="mr-2 accent-forja-primary"
                                        />
                                        {alt.nombre}
                                    </label>
                                ))}
                            </div>
                        )}
                        {errors.nuevo_ejercicio_id && (
                            <p className="text-forja-danger text-sm mt-1">{errors.nuevo_ejercicio_id}</p>
                        )}
                    </div>

                    <div className="flex gap-2">
                        <button
                            type="submit"
                            disabled={processing || alternativas.length === 0}
                            className="bg-forja-primary text-white px-6 py-2 rounded hover:bg-forja-accent disabled:opacity-50"
                        >
                            Confirmar sustitución
                        </button>
                        <Link
                            href="/rutina"
                            className="border border-forja-muted text-forja-text px-6 py-2 rounded text-center hover:bg-forja-card"
                        >
                            Cancelar
                        </Link>
                    </div>
                </form>
            </div>
        </>
    );
}