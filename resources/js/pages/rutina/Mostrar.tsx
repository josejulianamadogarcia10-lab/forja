import { Head, Link, router } from '@inertiajs/react';

interface Ejercicio {
    nombre: string;
}

interface Recomendacion {
    id: number;
    regla: 'fatiga' | 'sobrecarga' | 'estancamiento' | 'progresion_positiva';
    estado: 'pendiente' | 'aplicada' | 'pospuesta';
    explicacion: string;
}

interface EjercicioRutina {
    id: number;
    series: number;
    reps_objetivo: number;
    peso_actual_kg: number | null;
    fase_progresion: 'reps' | 'peso';
    avanzo_ultima_vez: boolean | null;
    ejercicio: Ejercicio;
    recomendaciones: Recomendacion[];
}

interface DiaRutina {
    id: number;
    nombre: string;
    orden: number;
    ejercicios: EjercicioRutina[];
}

interface Rutina {
    id: number;
    tipo: 'fase1' | 'fase2';
    bloque_actual: number;
    dias: DiaRutina[];
}

interface Props {
    rutina: Rutina | null;
    bloquesFase1: number;
    unidadPreferida: 'kg' | 'lb';
}

const nombreRegla: Record<string, string> = {
    fatiga: 'Fatiga',
    sobrecarga: 'Sobrecarga',
    estancamiento: 'Estancamiento',
    progresion_positiva: 'Progresión positiva',
};

export default function Mostrar({ rutina, bloquesFase1, unidadPreferida }: Props) {
    const mostrarPeso = (kg: number | string) =>
        unidadPreferida === 'lb' ? `${Math.round(Number(kg) * 2.2046226218)} lb` : `${kg} kg`;

    if (!rutina) {
        return (
            <>
                <Head title="Mi rutina" />
                <div className="p-6">
                    <h1 className="text-2xl font-bold mb-4 text-forja-text">Todavía no tenés una rutina activa</h1>
                    <Link
                        href="/rutina/configurar"
                        className="bg-forja-primary text-white px-4 py-2 rounded hover:bg-forja-accent"
                    >
                        Configurar mi rutina →
                    </Link>
                </div>
            </>
        );
    }

    const aplicarRecomendacion = (id: number) => {
        router.post(`/recomendaciones/${id}/aplicar`);
    };

    const posponerRecomendacion = (id: number) => {
        router.post(`/recomendaciones/${id}/posponer`);
    };

    return (
        <>
            <Head title="Mi rutina" />
            <div className="p-6 max-w-4xl">
                <div className="flex items-center justify-between mb-2">
                    <h1 className="text-2xl font-bold text-forja-text">Tu rutina</h1>
                    <span className="text-sm bg-forja-card text-forja-text border border-forja-muted px-3 py-1 rounded">
                        {rutina.tipo === 'fase1' ? 'Fase 1 — Adaptación' : 'Fase 2'} · Bloque {rutina.bloque_actual}
                    </span>
                </div>

                {rutina.tipo === 'fase1' && (
                    <div className="bg-forja-accent/10 border border-forja-accent rounded p-3 mb-6 text-sm text-forja-text">
                        Estás en la fase de Adaptación Anatómica — series y reps fijas,
                        peso ligero, sin progresión todavía. Al completar el bloque {bloquesFase1},
                        pasás automáticamente a tu objetivo elegido. Los pesos que registres en el
                        último día de la adaptación serán tu punto de partida en esa nueva etapa.
                    </div>
                )}

                <div className="space-y-6">
                    {rutina.dias.map((dia) => {
                        const alertasDelDia = dia.ejercicios.flatMap((er) =>
                            er.recomendaciones.map((rec) => ({ ...rec, ejercicioNombre: er.ejercicio.nombre }))
                        );

                        return (
                            <div key={dia.id} className="border border-forja-muted rounded-lg p-4 bg-forja-card">
                                <h2 className="text-lg font-semibold mb-3 text-forja-text">{dia.nombre}</h2>

                                {dia.ejercicios.length === 0 ? (
                                    <p className="text-forja-muted text-sm">
                                        Sin ejercicios asignados todavía — el catálogo no tiene
                                        ejercicios para este grupo muscular.
                                    </p>
                                ) : (
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="text-left text-forja-muted border-b border-forja-muted">
                                                <th className="pb-2">Ejercicio</th>
                                                <th className="pb-2 text-center">Series</th>
                                                <th className="pb-2 text-center">Reps objetivo</th>
                                                <th className="pb-2 text-center">Peso</th>
                                                <th className="pb-2 text-center">Fase</th>
                                                <th className="pb-2"></th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {dia.ejercicios.map((er) => (
                                                <tr key={er.id} className="border-b border-forja-muted/40 last:border-0">
                                                    <td className="py-2 text-forja-text">{er.ejercicio.nombre}</td>
                                                    <td className="py-2 text-center text-forja-text">{er.series}</td>
                                                    <td className="py-2 text-center text-forja-text">{er.reps_objetivo}</td>
                                                    <td className="py-2 text-center text-forja-text">
                                                        {er.peso_actual_kg ? mostrarPeso(er.peso_actual_kg) : '—'}
                                                    </td>
                                                    <td className="py-2 text-center">
                                                        <span className="text-xs bg-forja-bg border border-forja-muted text-forja-muted px-2 py-0.5 rounded">
                                                            {er.fase_progresion}
                                                        </span>
                                                    </td>
                                                    <td className="py-2">
                                                        <div className="flex gap-2 justify-end">
                                                            <Link
                                                                href={`/ejercicios-rutina/${er.id}/sustituir`}
                                                                className="text-xs bg-forja-primary/15 text-forja-primary border border-forja-primary/40 px-2 py-1 rounded hover:bg-forja-primary/25"
                                                            >
                                                                Sustituir
                                                            </Link>
                                                            <Link
                                                                href={`/ejercicios-rutina/${er.id}/reubicar`}
                                                                className="text-xs bg-forja-accent/15 text-forja-accent border border-forja-accent/40 px-2 py-1 rounded hover:bg-forja-accent/25"
                                                            >
                                                                Mover
                                                            </Link>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}

                                {alertasDelDia.length > 0 && (
                                    <div className="mt-4 space-y-2">
                                        {alertasDelDia.map((alerta) => (
                                            <div
                                                key={alerta.id}
                                                className={`rounded p-3 text-sm border ${
                                                    alerta.estado === 'pendiente'
                                                        ? 'bg-forja-warning/10 border-forja-warning'
                                                        : 'bg-forja-primary/10 border-forja-primary/40'
                                                }`}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <span className="font-medium text-forja-text">
                                                        {alerta.estado === 'pendiente' ? '⚠ ' : '✓ '}
                                                        {nombreRegla[alerta.regla]} — {alerta.ejercicioNombre}
                                                    </span>
                                                    {alerta.estado === 'aplicada' && (
                                                        <span className="text-xs text-forja-primary">
                                                            {alerta.regla === 'sobrecarga' ? 'Descarga aplicada' : 'Aplicada automáticamente'}
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-forja-muted mt-1">{alerta.explicacion}</p>

                                                {alerta.estado === 'pendiente' && (
                                                    <div className="flex gap-2 mt-2">
                                                        <button
                                                            onClick={() => aplicarRecomendacion(alerta.id)}
                                                            className="bg-forja-warning text-forja-bg font-medium px-3 py-1 rounded text-xs hover:brightness-110"
                                                        >
                                                            Aplicar descarga
                                                        </button>
                                                        <button
                                                            onClick={() => posponerRecomendacion(alerta.id)}
                                                            className="border border-forja-muted text-forja-text px-3 py-1 rounded text-xs hover:bg-forja-bg"
                                                        >
                                                            Posponer
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <button
                                    onClick={() => router.post(`/sesion/${dia.id}/crear`)}
                                    className="mt-3 bg-forja-primary text-white px-4 py-2 rounded text-sm hover:bg-forja-accent"
                                >
                                    Comenzar entrenamiento →
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>
        </>
    );
}