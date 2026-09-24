import { Head, Link } from '@inertiajs/react';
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
                <Link href="/rutina" className="text-forja-primary text-sm hover:text-forja-accent">
    ← Volver a mi rutina
</Link>


                <h1 className="text-2xl font-bold mb-6 text-forja-text">Historial de entrenamiento</h1>

                {sesiones.length === 0 ? (
                    <p className="text-forja-muted">Todavía no finalizaste ninguna sesión.</p>
                ) : (
                    <div className="space-y-3">
                        {sesiones.map((sesion) => {
                            const estaExpandida = expandida === sesion.id;
                            const grupos = agruparPorEjercicio(sesion.series);

                            return (
                                <div key={sesion.id} className="border border-forja-muted rounded-lg overflow-hidden bg-forja-card">
                                    <button
                                        onClick={() => setExpandida(estaExpandida ? null : sesion.id)}
                                        className="w-full text-left p-4 flex items-center justify-between hover:bg-forja-bg"
                                    >
                                        <div>
                                            <div className="font-medium text-forja-text">{sesion.dia_rutina.nombre}</div>
                                            <div className="text-xs text-forja-muted">
                                                {formatearFecha(sesion.finalizada_at)}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="text-sm bg-forja-bg border border-forja-muted text-forja-text px-2 py-1 rounded">
                                                {sesion.cumplimiento ?? 0}% cumplimiento
                                            </span>
                                            <span className="text-forja-muted">{estaExpandida ? '▲' : '▼'}</span>
                                        </div>
                                    </button>

                                    {estaExpandida && (
                                        <div className="border-t border-forja-muted p-4 space-y-3">
                                            {Object.entries(grupos).map(([nombreEjercicio, series]) => (
                                                <div key={nombreEjercicio}>
                                                    <div className="font-medium text-sm mb-1 text-forja-text">{nombreEjercicio}</div>
                                                    <table className="w-full text-xs">
                                                        <thead>
                                                            <tr className="text-forja-muted text-left">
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
                                                                <tr key={serie.id} className="border-t border-forja-muted/40">
                                                                    <td className="py-1 text-forja-text">{serie.numero_serie}</td>
                                                                    <td className="py-1 text-forja-text">
                                                                        {serie.peso_kg ? `${serie.peso_kg} kg` : '—'}
                                                                    </td>
                                                                    <td className="py-1 text-forja-text">{serie.reps_sugeridas}</td>
                                                                    <td className="py-1 text-forja-text">{serie.reps_reales ?? '—'}</td>
                                                                    <td className="py-1 text-forja-text">{serie.rpe ?? '—'}</td>
                                                                    <td className="py-1">
                                                                        {serie.completada ? (
                                                                            <span className="text-forja-success">✓ Completada</span>
                                                                        ) : (
                                                                            <span className="text-forja-muted">Incompleta</span>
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