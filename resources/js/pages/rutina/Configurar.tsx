import { Head, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

export default function Configurar() {
    const { data, setData, post, processing, errors } = useForm({
        objetivo: 'hipertrofia',
        nivel_experiencia: 'intermedio',
        frecuencia_semanal: '4',
        unidad_peso_preferida: 'kg',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post('/rutina/configurar');
    };

    const fuerzaDeshabilitada = data.nivel_experiencia === 'principiante';

    return (
        <>
            <Head title="Configurar rutina" />
            <div className="p-6 max-w-xl">
                <h1 className="text-2xl font-bold mb-4">Configurá tu rutina</h1>

                <form onSubmit={submit} className="space-y-6">
                    <div>
                        <label className="block mb-2 font-medium">Nivel de experiencia</label>
                        <select
                            value={data.nivel_experiencia}
                            onChange={(e) => setData('nivel_experiencia', e.target.value)}
                            className="border rounded w-full p-2"
                        >
                            <option value="principiante">Principiante</option>
                            <option value="intermedio">Intermedio</option>
                            <option value="avanzado">Avanzado</option>
                        </select>
                        {errors.nivel_experiencia && (
                            <p className="text-red-600 text-sm mt-1">{errors.nivel_experiencia}</p>
                        )}
                    </div>

                    <div>
                        <label className="block mb-2 font-medium">Objetivo</label>
                        <div className="grid grid-cols-3 gap-3">
                            <button
                                type="button"
                                disabled={false}
                                onClick={() => setData('objetivo', 'hipertrofia')}
                                className={`border rounded p-3 text-left ${
                                    data.objetivo === 'hipertrofia' ? 'border-blue-600 bg-blue-50' : ''
                                }`}
                            >
                                <div className="font-medium">Hipertrofia</div>
                                <div className="text-xs text-gray-500">3–4 series · 8–12 reps · 2–3 min</div>
                            </button>

                            <button
                                type="button"
                                disabled={fuerzaDeshabilitada}
                                onClick={() => !fuerzaDeshabilitada && setData('objetivo', 'fuerza')}
                                className={`border rounded p-3 text-left ${
                                    fuerzaDeshabilitada
                                        ? 'opacity-40 cursor-not-allowed'
                                        : data.objetivo === 'fuerza'
                                          ? 'border-blue-600 bg-blue-50'
                                          : ''
                                }`}
                            >
                                <div className="font-medium">Fuerza</div>
                                <div className="text-xs text-gray-500">
                                    {fuerzaDeshabilitada
                                        ? 'No disponible para Principiante'
                                        : '3–5 series · 3–5 reps · 4–6 min'}
                                </div>
                            </button>

                            <button
                                type="button"
                                onClick={() => setData('objetivo', 'resistencia')}
                                className={`border rounded p-3 text-left ${
                                    data.objetivo === 'resistencia' ? 'border-blue-600 bg-blue-50' : ''
                                }`}
                            >
                                <div className="font-medium">Resistencia muscular</div>
                                <div className="text-xs text-gray-500">3 series · 15–20 reps · 1.5–2 min</div>
                            </button>
                        </div>
                        {errors.objetivo && <p className="text-red-600 text-sm mt-1">{errors.objetivo}</p>}
                    </div>

                    <div>
                        <label className="block mb-2 font-medium">Frecuencia semanal</label>
                        <select
                            value={data.frecuencia_semanal}
                            onChange={(e) => setData('frecuencia_semanal', e.target.value)}
                            className="border rounded w-full p-2"
                        >
                            <option value="3">3 días</option>
                            <option value="4">4 días</option>
                            <option value="5">5 días</option>
                            <option value="6">6 días</option>
                        </select>
                        {errors.frecuencia_semanal && (
                            <p className="text-red-600 text-sm mt-1">{errors.frecuencia_semanal}</p>
                        )}
                    </div>

                    <div>
                        <label className="block mb-2 font-medium">¿En qué unidad está el equipo de tu gimnasio?</label>
                        <div className="flex gap-3">
                            <button
                                type="button"
                                onClick={() => setData('unidad_peso_preferida', 'kg')}
                                className={`border rounded px-4 py-2 ${
                                    data.unidad_peso_preferida === 'kg' ? 'border-blue-600 bg-blue-50' : ''
                                }`}
                            >
                                Kilogramos (kg)
                            </button>
                            <button
                                type="button"
                                onClick={() => setData('unidad_peso_preferida', 'lb')}
                                className={`border rounded px-4 py-2 ${
                                    data.unidad_peso_preferida === 'lb' ? 'border-blue-600 bg-blue-50' : ''
                                }`}
                            >
                                Libras (lb)
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="bg-blue-600 text-white px-6 py-2 rounded"
                    >
                        Generar rutina →
                    </button>
                </form>
            </div>
        </>
    );
}