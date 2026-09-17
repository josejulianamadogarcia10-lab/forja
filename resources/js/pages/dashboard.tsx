import { Head, Link, router } from '@inertiajs/react';
import { dashboard } from '@/routes';

interface Metricas {
    objetivo: string;
    bloque_actual: number;
    volumen_total_reps: number;
    carga_acumulada_kg: number;
    rpe_promedio: number | null;
    sesiones_finalizadas: number;
    cumplimiento_promedio: number | null;
    racha_actual_maxima: number;
}

interface Props {
    metricas: Metricas | null;
    periodoActual: string;
}

const nombreObjetivo: Record<string, string> = {
    hipertrofia: 'Hipertrofia',
    fuerza: 'Fuerza',
    resistencia: 'Resistencia muscular',
};

export default function Dashboard({ metricas, periodoActual }: Props) {
    const cambiarPeriodo = (dias: string) => {
        router.get('/dashboard', { dias }, { preserveState: true });
    };

    if (!metricas) {
        return (
            <>
                <Head title="Dashboard" />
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

   return (
        <>
            <Head title="Dashboard" />
            <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-bold">Tu progreso</h1>
                    <div className="flex items-center gap-2">
                        <select
                            value={periodoActual}
                            onChange={(e) => cambiarPeriodo(e.target.value)}
                            className="border rounded p-2 text-sm"
                        >
                            <option value="7">Últimos 7 días</option>
                            <option value="30">Últimos 30 días</option>
                            <option value="todo">Todo el historial</option>
                        </select>
                        <span className="text-sm bg-gray-100 px-3 py-1 rounded">
                            {nombreObjetivo[metricas.objetivo]} · Bloque {metricas.bloque_actual}
                        </span>
                    </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="border rounded-lg p-4">
                        <div className="text-xs text-gray-500 uppercase">Volumen total</div>
                        <div className="text-2xl font-bold mt-1">{metricas.volumen_total_reps}</div>
                        <div className="text-xs text-gray-400">repeticiones</div>
                    </div>

                    <div className="border rounded-lg p-4">
                        <div className="text-xs text-gray-500 uppercase">Carga acumulada</div>
                        <div className="text-2xl font-bold mt-1">{metricas.carga_acumulada_kg}</div>
                        <div className="text-xs text-gray-400">kg totales</div>
                    </div>

                    <div className="border rounded-lg p-4">
                        <div className="text-xs text-gray-500 uppercase">RPE promedio</div>
                        <div className="text-2xl font-bold mt-1">
                            {metricas.rpe_promedio ?? '—'}
                        </div>
                        <div className="text-xs text-gray-400">esfuerzo percibido</div>
                    </div>

                    <div className="border rounded-lg p-4">
                        <div className="text-xs text-gray-500 uppercase">Sesiones</div>
                        <div className="text-2xl font-bold mt-1">{metricas.sesiones_finalizadas}</div>
                        <div className="text-xs text-gray-400">finalizadas</div>
                    </div>

                    <div className="border rounded-lg p-4">
                        <div className="text-xs text-gray-500 uppercase">Cumplimiento</div>
                        <div className="text-2xl font-bold mt-1">
                            {metricas.cumplimiento_promedio ?? '—'}%
                        </div>
                        <div className="text-xs text-gray-400">promedio</div>
                    </div>

                    <div className="border rounded-lg p-4">
                        <div className="text-xs text-gray-500 uppercase">Mejor racha</div>
                        <div className="text-2xl font-bold mt-1">{metricas.racha_actual_maxima}</div>
                        <div className="text-xs text-gray-400">bloques avanzando</div>
                    </div>
                </div>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};

