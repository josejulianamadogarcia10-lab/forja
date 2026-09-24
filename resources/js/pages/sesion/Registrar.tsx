import { Head, Link, router } from '@inertiajs/react';import { useState } from 'react';
import axios from 'axios';

const LB_A_KG = 0.45359237;
const KG_A_LB = 2.2046226218;

const redondearSugerencia = (valor: number, unidad: 'kg' | 'lb'): number => {
    const salto = unidad === 'kg' ? 0.5 : 1;
    return Math.round(valor / salto) * salto;
};

interface Ejercicio {
    nombre: string;
}

interface EjercicioRutina {
    id: number;
    series: number;
    reps_objetivo: number;
    peso_actual_kg: number | null;
    fase_progresion: 'reps' | 'peso';
    ejercicio: Ejercicio;
}

interface Dia {
    id: number;
    nombre: string;
    ejercicios: EjercicioRutina[];
}

interface Sesion {
    id: number;
}

interface Props {
    sesion: Sesion;
    dia: Dia;
    unidadPreferida: 'kg' | 'lb';
}

interface SerieInput {
    peso_kg: string;
    reps_reales: string;
    rpe: string;
    guardada: boolean;
}

// Clase compartida para todos los inputs numéricos: quita las flechas
// nativas del navegador y aplica la paleta FORJA.
const inputClase =
    'border border-forja-muted bg-forja-bg text-forja-text rounded p-1 text-sm w-full [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none';

export default function Registrar({ sesion, dia, unidadPreferida }: Props) {
    const [series, setSeries] = useState<Record<number, SerieInput[]>>(() => {
        const inicial: Record<number, SerieInput[]> = {};
        dia.ejercicios.forEach((er) => {
            const pesoMostrado = er.peso_actual_kg
                ? unidadPreferida === 'lb'
                    ? String(redondearSugerencia(er.peso_actual_kg * KG_A_LB, 'lb'))
                    : String(redondearSugerencia(er.peso_actual_kg, 'kg'))
                : '';
            inicial[er.id] = Array.from({ length: er.series }, () => ({
                peso_kg: pesoMostrado,
                reps_reales: '',
                rpe: '',
                guardada: false,
            }));
        });
        return inicial;
    });

    const [finalizando, setFinalizando] = useState(false);

    const actualizarCampo = (
        ejercicioRutinaId: number,
        indice: number,
        campo: keyof SerieInput,
        valor: string
    ) => {
        setSeries((prev) => {
            const copia = { ...prev };
            copia[ejercicioRutinaId] = [...copia[ejercicioRutinaId]];
            copia[ejercicioRutinaId][indice] = {
                ...copia[ejercicioRutinaId][indice],
                [campo]: valor,
            };
            return copia;
        });
    };

    const guardarSerie = async (ejercicioRutinaId: number, indice: number) => {
        const serie = series[ejercicioRutinaId][indice];

        if (!serie.peso_kg || !serie.reps_reales || !serie.rpe) {
            return;
        }

        const pesoIngresado = parseFloat(serie.peso_kg);
        const pesoKgCanonico = unidadPreferida === 'lb' ? pesoIngresado * LB_A_KG : pesoIngresado;

        await axios.post(`/sesion/${sesion.id}/serie`, {
            ejercicio_rutina_id: ejercicioRutinaId,
            numero_serie: indice + 1,
            peso_kg: pesoKgCanonico,
            reps_reales: parseInt(serie.reps_reales),
            rpe: parseInt(serie.rpe),
        });

        setSeries((prev) => {
            const copia = { ...prev };
            copia[ejercicioRutinaId] = [...copia[ejercicioRutinaId]];
            copia[ejercicioRutinaId][indice] = { ...serie, guardada: true };
            return copia;
        });
    };

    const finalizarSesion = () => {
        setFinalizando(true);
        router.post(`/sesion/${sesion.id}/finalizar`);
    };

    return (
        <>
            <Head title={`Registrar — ${dia.nombre}`} />
            <div className="p-6 max-w-3xl">
                <h1 className="text-2xl font-bold mb-1 text-forja-text">{dia.nombre}</h1>
                <p className="text-sm text-forja-muted mb-6">
                    Registrá cada serie. El sistema evalúa tu progreso al finalizar.
                </p>

                <div className="space-y-6">
                    {dia.ejercicios.map((er) => (
                        <div key={er.id} className="border border-forja-muted rounded-lg p-4 bg-forja-card">
                            <h3 className="font-semibold mb-1 text-forja-text">{er.ejercicio.nombre}</h3>
                            <p className="text-xs text-forja-muted mb-3">
                                Objetivo: {er.reps_objetivo} reps · fase: {er.fase_progresion}
                                {er.peso_actual_kg && ` · peso sugerido: ${er.peso_actual_kg} kg`}
                            </p>

                            <div className="grid grid-cols-5 gap-2 text-xs text-forja-muted mb-1 text-center">
                                <div>Serie</div>
                                <div>Peso ({unidadPreferida})</div>
                                <div>Reps sugeridas</div>
                                <div>Reps reales</div>
                                <div>RPE</div>
                            </div>

                            {series[er.id].map((serie, indice) => (
                                <div key={indice} className="grid grid-cols-5 gap-2 mb-2 items-center text-center">
                                    <div className="text-sm text-forja-text">{indice + 1}</div>
                                    <input
                                        type="number"
                                        value={serie.peso_kg}
                                        onChange={(e) =>
                                            actualizarCampo(er.id, indice, 'peso_kg', e.target.value)
                                        }
                                        onBlur={() => guardarSerie(er.id, indice)}
                                        className={inputClase}
                                    />
                                    <div className="text-sm text-forja-muted">
                                        {er.reps_objetivo}
                                    </div>
                                    <input
                                        type="number"
                                        value={serie.reps_reales}
                                        onChange={(e) =>
                                            actualizarCampo(er.id, indice, 'reps_reales', e.target.value)
                                        }
                                        onBlur={() => guardarSerie(er.id, indice)}
                                        className={inputClase}
                                    />
                                    <input
                                        type="number"
                                        min={1}
                                        max={10}
                                        value={serie.rpe}
                                        onChange={(e) =>
                                            actualizarCampo(er.id, indice, 'rpe', e.target.value)
                                        }
                                        onBlur={() => guardarSerie(er.id, indice)}
                                        className={inputClase}
                                    />
                                    {serie.guardada && (
                                        <span className="text-forja-success text-xs col-span-5">✓ guardada</span>
                                    )}
                                </div>
                            ))}
                        </div>
                    ))}
                </div>

               <div className="flex gap-2">
    <button
        onClick={finalizarSesion}
        disabled={finalizando}
        className="mt-6 bg-forja-primary text-white px-6 py-2 rounded hover:bg-forja-accent disabled:opacity-50"
    >
        Finalizar y guardar sesión
    </button>
    <Link
        href="/rutina"
        className="mt-6 border border-forja-muted text-forja-text px-6 py-2 rounded text-center hover:bg-forja-card"
    >
        Cancelar
    </Link>
</div>
            </div>
        </>
    );
}