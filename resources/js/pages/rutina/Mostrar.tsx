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
}

const nombreRegla: Record<string, string> = {
    fatiga: 'Fatiga',
    sobrecarga: 'Sobrecarga',
    estancamiento: 'Estancamiento',
    progresion_positiva: 'Progresión positiva',
};

export default function Mostrar({ rutina }: Props) {
    if (!rutina) {
        return (
            <>
                <Head title="Mi rutina" />
                <div className="p-6">
                    <h1 className="text-2xl font-bold mb-4">Todavía no tenés una rutina activa</h1>
                    <Link
                        href="/rutina/configurar"
                        className="bg-blue-600 text-white px-4 py-2 rounded"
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
                    <h1 className="text-2xl font-bold">Tu rutina</h1>
                    <span className="text-sm bg-gray-100 px-3 py-1 rounded">
                        {rutina.tipo === 'fase1' ? 'Fase 1 — Adaptación' : 'Fase 2'} · Bloque {rutina.bloque_actual}
                    </span>
                </div>

                {rutina.tipo === 'fase1' && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded p-3 mb-6 text-sm">
                        Estás en la fase de Adaptación Anatómica — series y reps fijas,
                        peso ligero, sin progresión todavía. Al completar el bloque 6,
                        pasás automáticamente a tu objetivo elegido.
                    </div>
                )}

                <div className="space-y-6">
                    {rutina.dias.map((dia) => {
                        const alertasDelDia = dia.ejercicios.flatMap((er) =>
                            er.recomendaciones.map((rec) => ({ ...rec, ejercicioNombre: er.ejercicio.nombre }))
                        );

                        return (
                            <div key={dia.id} className="border rounded-lg p-4">
                                <h2 className="text-lg font-semibold mb-3">{dia.nombre}</h2>

                                {dia.ejercicios.length === 0 ? (
                                    <p className="text-gray-400 text-sm">
                                        Sin ejercicios asignados todavía — el catálogo no tiene
                                        ejercicios para este grupo muscular.
                                    </p>
                                ) : (
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="text-left text-gray-500 border-b">
                                                <th className="pb-2">Ejercicio</th>
                                                <th className="pb-2">Series</th>
                                                <th className="pb-2">Reps objetivo</th>
                                                <th className="pb-2">Peso</th>
                                                <th className="pb-2">Fase</th>
                                                <th className="pb-2"></th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {dia.ejercicios.map((er) => (
                                                <tr key={er.id} className="border-b last:border-0">
                                                    <td className="py-2">{er.ejercicio.nombre}</td>
                                                    <td className="py-2">{er.series}</td>
                                                    <td className="py-2">{er.reps_objetivo}</td>
                                                    <td className="py-2">
                                                        {er.peso_actual_kg ? `${er.peso_actual_kg} kg` : '—'}
                                                    </td>
                                                   <td className="py-2">
    <span className="text-xs bg-gray-100 px-2 py-0.5 rounded">
        {er.fase_progresion}
    </span>
</td>

<td className="py-2">
    <Link href={`/ejercicios-rutina/${er.id}/sustituir`} className="text-blue-600 text-xs mr-2">
        Sustituir
    </Link>
    <Link href={`/ejercicios-rutina/${er.id}/reubicar`} className="text-purple-600 text-xs">
        Mover
    </Link>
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
                                                        ? 'bg-orange-50 border-orange-300'
                                                        : 'bg-blue-50 border-blue-200'
                                                }`}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <span className="font-medium">
                                                        {alerta.estado === 'pendiente' ? '⚠ ' : '✓ '}
                                                        {nombreRegla[alerta.regla]} — {alerta.ejercicioNombre}
                                                    </span>
                                                    {alerta.estado === 'aplicada' && (
                                                          <span className="text-xs text-blue-600">
                                                             {alerta.regla === 'sobrecarga' ? 'Descarga aplicada' : 'Aplicada automáticamente'}
                                                          </span>
                                               )}
                                                </div>
                                                <p className="text-gray-600 mt-1">{alerta.explicacion}</p>

                                                {alerta.estado === 'pendiente' && (
                                                    <div className="flex gap-2 mt-2">
                                                        <button
                                                            onClick={() => aplicarRecomendacion(alerta.id)}
                                                            className="bg-orange-600 text-white px-3 py-1 rounded text-xs"
                                                        >
                                                            Aplicar descarga
                                                        </button>
                                                        <button
                                                            onClick={() => posponerRecomendacion(alerta.id)}
                                                            className="border border-gray-300 px-3 py-1 rounded text-xs"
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
                                    className="mt-3 bg-green-600 text-white px-4 py-2 rounded text-sm"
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