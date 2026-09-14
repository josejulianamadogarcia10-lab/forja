import { Head } from '@inertiajs/react';
import { useState } from 'react';

interface Ejercicio {
    nombre: string;
}

interface EjercicioRutina {
    ejercicio: Ejercicio;
}

interface Serie {
    id: number;
    numero_serie: number;
    peso_kg: number | null;
    reps_sugeridas: number;
    reps_reales: number | null;
    rpe: number | null;
    completada: boolean;
    ejercicio_rutina: EjercicioRutina;
}

interface DiaRutina {
    nombre: string;
}

interface Sesion {
    id: number;
    dia_rutina: DiaRutina;
    cumplimiento: number | null;
    finalizada_at: string;
    series: Serie[];
}

interface Props {
    sesiones: Sesion[];
}

export default function Index({ sesiones }: Props) {
    const [expandida, setExpandida] = useState<number | null>(null);

    const formatearFecha = (fecha: string) => {
        return new Date(fecha).toLocaleDateString('es-GT', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    // Agrupa las series de una sesión por ejercicio, para mostrarlas juntas
    const agruparPorEjercicio = (series: Serie[]) => {
        const grupos: Record<string, Serie[]> = {};
        series.forEach((serie) => {
            const nombre = serie.ejercicio_rutina.ejercicio.nombre;
            if (!grupos[nombre]) grupos[nombre] = [];
            grupos[nombre].push(serie);
        });
        return grupos;
    };

    return (
        <>
            <Head title="Historial de entrenamiento" />
            <div className="p-6 max-w-4xl">
                <h1 className="text-2xl font-bold mb-6">Historial de entrenamiento</h1>

                {sesiones.length === 0 ? (
                    <p className="text-gray-500">Todavía no finalizaste ninguna sesión.</p>
                ) : (
                    <div className="space-y-3">
                        {sesiones.map((sesion) => {
                            const estaExpandida = expandida === sesion.id;
                            const grupos = agruparPorEjercicio(sesion.series);

                            return (
                                <div key={sesion.id} className="border rounded-lg overflow-hidden">
                                    <button
                                        onClick={() => setExpandida(estaExpandida ? null : sesion.id)}
                                        className="w-full text-left p-4 flex items-center justify-between hover:bg-gray-50"
                                    >
                                        <div>
                                            <div className="font-medium">{sesion.dia_rutina.nombre}</div>
                                            <div className="text-xs text-gray-500">
                                                {formatearFecha(sesion.finalizada_at)}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-sm bg-gray-100 px-2 py-1 rounded">
                                                {sesion.cumplimiento ?? 0}% cumplimiento
                                            </span>
                                            <span>{estaExpandida ? '▲' : '▼'}</span>
                                        </div>
                                    </button>

                                    {estaExpandida && (
                                        <div className="border-t p-4 space-y-3">
                                            {Object.entries(grupos).map(([nombreEjercicio, series]) => (
                                                <div key={nombreEjercicio}>
                                                    <div className="font-medium text-sm mb-1">{nombreEjercicio}</div>
                                                    <table className="w-full text-xs">
                                                        <thead>
                                                            <tr className="text-gray-500 text-left">
                                                                <th className="pb-1">Serie</th>
                                                                <th className="pb-1">Peso</th>
                                                                <th className="pb-1">Reps sugeridas</th>
                                                                <th className="pb-1">Reps reales</th>
                                                                <th className="pb-1">RPE</th>
                                                                <th className="pb-1">Estado</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {series.map((serie) => (
                                                                <tr key={serie.id} className="border-t">
                                                                    <td className="py-1">{serie.numero_serie}</td>
                                                                    <td className="py-1">
                                                                        {serie.peso_kg ? `${serie.peso_kg} kg` : '—'}
                                                                    </td>
                                                                    <td className="py-1">{serie.reps_sugeridas}</td>
                                                                    <td className="py-1">{serie.reps_reales ?? '—'}</td>
                                                                    <td className="py-1">{serie.rpe ?? '—'}</td>
                                                                    <td className="py-1">
                                                                        {serie.completada ? (
                                                                            <span className="text-green-600">✓ Completada</span>
                                                                        ) : (
                                                                            <span className="text-gray-400">Incompleta</span>
                                                                        )}
                                                                    </td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </>
    );
}