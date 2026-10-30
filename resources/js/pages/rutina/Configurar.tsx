import { Head, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

export default function Configurar({ tieneRutinaActiva }: { tieneRutinaActiva: boolean }) {
    const { data, setData, post, processing, errors } = useForm({
        objetivo: 'hipertrofia',
        nivel_experiencia: 'intermedio',
        frecuencia_semanal: '4',
        unidad_peso_preferida: 'kg',
        confirmar_reemplazo: false as boolean,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post('/rutina/configurar');
    };

    const fuerzaDeshabilitada = data.nivel_experiencia === 'principiante';

    const selectClase =
        'border border-forja-muted bg-forja-card text-forja-text rounded w-full p-2';

    return (
        <>
            <Head title="Configurar rutina" />
            <div className="p-6 max-w-xl">
                <h1 className="text-2xl font-bold mb-4 text-forja-text">Configurá tu rutina</h1>

                {tieneRutinaActiva && (
                    <div className="bg-forja-warning/10 border border-forja-warning rounded p-3 mb-6 text-sm text-forja-text">
                        <p className="font-medium mb-1">Ya tenés una rutina activa.</p>
                        <p className="mb-2">
                            Si generás una nueva, la actual se reemplaza: perdés el bloque en el que vas y los
                            pesos de referencia de cada ejercicio, y no podés volver a ella. Tu historial de
                            sesiones se conserva. Si cambiás de nivel o de objetivo, el sistema empieza de cero.
                        </p>
                        <label className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                checked={data.confirmar_reemplazo}
                                onChange={(e) => setData('confirmar_reemplazo', e.target.checked)}
                            />
                            Entiendo y quiero reemplazar mi rutina actual
                        </label>
                        {errors.confirmar_reemplazo && (
                            <p className="text-forja-danger text-sm mt-1">{errors.confirmar_reemplazo}</p>
                        )}
                    </div>
                )}

                <form onSubmit={submit} className="space-y-6">
                    <div>
                        <label className="block mb-2 font-medium text-forja-text">Nivel de experiencia</label>
                        <select
                            value={data.nivel_experiencia}
                            onChange={(e) => setData('nivel_experiencia', e.target.value)}
                            className={selectClase}
                        >
                            <option value="principiante">Principiante</option>
                            <option value="intermedio">Intermedio</option>
                            <option value="avanzado">Avanzado</option>
                        </select>
                        {errors.nivel_experiencia && (
                            <p className="text-forja-danger text-sm mt-1">{errors.nivel_experiencia}</p>
                        )}
                    </div>

                    <div>
                        <label className="block mb-2 font-medium text-forja-text">Objetivo</label>
                        <div className="grid grid-cols-3 gap-3">
                            <button
                                type="button"
                                disabled={false}
                                onClick={() => setData('objetivo', 'hipertrofia')}
                                className={`border rounded p-3 text-left text-forja-text ${
                                    data.objetivo === 'hipertrofia'
                                        ? 'border-forja-primary bg-forja-primary/15'
                                        : 'border-forja-muted bg-forja-card hover:bg-forja-bg'
                                }`}
                            >
                                <div className="font-medium">Hipertrofia</div>
                                <div className="text-xs text-forja-muted">3–4 series · 8–12 reps · 2–3 min</div>
                            </button>

                            <button
                                type="button"
                                disabled={fuerzaDeshabilitada}
                                onClick={() => !fuerzaDeshabilitada && setData('objetivo', 'fuerza')}
                                className={`border rounded p-3 text-left text-forja-text ${
                                    fuerzaDeshabilitada
                                        ? 'opacity-40 cursor-not-allowed border-forja-muted bg-forja-card'
                                        : data.objetivo === 'fuerza'
                                          ? 'border-forja-primary bg-forja-primary/15'
                                          : 'border-forja-muted bg-forja-card hover:bg-forja-bg'
                                }`}
                            >
                                <div className="font-medium">Fuerza</div>
                                <div className="text-xs text-forja-muted">
                                    {fuerzaDeshabilitada
                                        ? 'No disponible para Principiante'
                                        : '3–5 series · 3–5 reps · 4–6 min'}
                                </div>
                            </button>

                            <button
                                type="button"
                                onClick={() => setData('objetivo', 'resistencia')}
                                className={`border rounded p-3 text-left text-forja-text ${
                                    data.objetivo === 'resistencia'
                                        ? 'border-forja-primary bg-forja-primary/15'
                                        : 'border-forja-muted bg-forja-card hover:bg-forja-bg'
                                }`}
                            >
                                <div className="font-medium">Resistencia muscular</div>
                                <div className="text-xs text-forja-muted">3 series · 15–20 reps · 1.5–2 min</div>
                            </button>
                        </div>
                        {errors.objetivo && <p className="text-forja-danger text-sm mt-1">{errors.objetivo}</p>}
                    </div>

                    <div>
                        <label className="block mb-2 font-medium text-forja-text">Frecuencia semanal</label>
                        <select
                            value={data.frecuencia_semanal}
                            onChange={(e) => setData('frecuencia_semanal', e.target.value)}
                            className={selectClase}
                        >
                            <option value="3">3 días</option>
                            <option value="4">4 días</option>
                            <option value="5">5 días</option>
                            <option value="6">6 días</option>
                        </select>
                        {errors.frecuencia_semanal && (
                            <p className="text-forja-danger text-sm mt-1">{errors.frecuencia_semanal}</p>
                        )}
                    </div>

                    <div>
                        <label className="block mb-2 font-medium text-forja-text">¿En qué unidad está el equipo de tu gimnasio?</label>
                        <div className="flex gap-3">
                            <button
                                type="button"
                                onClick={() => setData('unidad_peso_preferida', 'kg')}
                                className={`border rounded px-4 py-2 text-forja-text ${
                                    data.unidad_peso_preferida === 'kg'
                                        ? 'border-forja-primary bg-forja-primary/15'
                                        : 'border-forja-muted bg-forja-card hover:bg-forja-bg'
                                }`}
                            >
                                Kilogramos (kg)
                            </button>
                            <button
                                type="button"
                                onClick={() => setData('unidad_peso_preferida', 'lb')}
                                className={`border rounded px-4 py-2 text-forja-text ${
                                    data.unidad_peso_preferida === 'lb'
                                        ? 'border-forja-primary bg-forja-primary/15'
                                        : 'border-forja-muted bg-forja-card hover:bg-forja-bg'
                                }`}
                            >
                                Libras (lb)
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={processing || (tieneRutinaActiva && !data.confirmar_reemplazo)}
                        className="bg-forja-primary text-white px-6 py-2 rounded hover:bg-forja-accent disabled:opacity-50"
                    >
                        Generar rutina →
                    </button>
                </form>
            </div>
        </>
    );
}