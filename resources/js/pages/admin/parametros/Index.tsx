import { Head, router } from '@inertiajs/react';
import { useState } from 'react';

interface Parametro {
    id: number;
    clave: string;
    valor: string;
    descripcion: string | null;
}

interface Props {
    independientes: Parametro[];
    acopladosBloqueo: Parametro[];
    acopladosAdvertencia: Parametro[];
}

export default function Index({ independientes, acopladosBloqueo, acopladosAdvertencia }: Props) {
    return (
        <>
            <Head title="Parámetros del motor" />
            <div className="p-6 max-w-3xl">
                <h1 className="text-2xl font-bold mb-1">Parámetros del sistema</h1>
                <p className="text-sm text-gray-500 mb-6">
                    Editables según qué tan acoplado esté cada uno con otras reglas.
                </p>

                <SeccionIndependientes parametros={independientes} />
                <SeccionAcopladaBloqueo parametros={acopladosBloqueo} />
                <SeccionAcopladaAdvertencia parametros={acopladosAdvertencia} />
            </div>
        </>
    );
}

function SeccionIndependientes({ parametros }: { parametros: Parametro[] }) {
    const [valores, setValores] = useState<Record<string, string>>(
        Object.fromEntries(parametros.map((p) => [p.clave, p.valor]))
    );
    const [mensaje, setMensaje] = useState<Record<string, string>>({});
    const [guardando, setGuardando] = useState<string | null>(null);

    const guardar = (clave: string) => {
        setGuardando(clave);
        setMensaje({ ...mensaje, [clave]: '' });

        router.post(
            '/admin/parametros/independiente',
            { clave, valor: valores[clave] },
            {
                preserveScroll: true,
                onSuccess: () => setMensaje((m) => ({ ...m, [clave]: '✓ Guardado' })),
                onError: () => setMensaje((m) => ({ ...m, [clave]: '✕ Error al guardar' })),
                onFinish: () => setGuardando(null),
            }
        );
    };

    return (
        <div className="border rounded-lg p-4 mb-4">
            <div className="flex items-center justify-between mb-2">
                <h2 className="font-semibold">Parámetros independientes</h2>
                <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded">Sin restricción</span>
            </div>
            <p className="text-xs text-gray-500 mb-3">
                Cada uno se guarda por separado, sin afectar a los demás.
            </p>

            {parametros.map((p) => (
                <div key={p.clave} className="flex items-center gap-2 py-2 border-t">
                    <span className="flex-1 text-sm">{p.descripcion}</span>
                    <input
                        type="number"
                        step="0.1"
                        value={valores[p.clave]}
                        onChange={(e) => setValores({ ...valores, [p.clave]: e.target.value })}
                        className="border rounded p-1 w-24 text-right"
                    />
                    <button
                        onClick={() => guardar(p.clave)}
                        disabled={guardando === p.clave}
                        className="text-blue-600 text-xs"
                    >
                        {guardando === p.clave ? 'Guardando...' : 'Guardar'}
                    </button>
                    {mensaje[p.clave] && (
                        <span className={mensaje[p.clave].startsWith('✓') ? 'text-green-600 text-xs' : 'text-red-600 text-xs'}>
                            {mensaje[p.clave]}
                        </span>
                    )}
                </div>
            ))}
        </div>
    );
}

function SeccionAcopladaBloqueo({ parametros }: { parametros: Parametro[] }) {
    const [valores, setValores] = useState<Record<string, string>>(
        Object.fromEntries(parametros.map((p) => [p.clave, p.valor]))
    );
    const [mensaje, setMensaje] = useState('');
    const [tipoMensaje, setTipoMensaje] = useState<'exito' | 'error' | ''>('');
    const [guardando, setGuardando] = useState(false);

    const objetivos = ['hipertrofia', 'fuerza', 'resistencia'];

    const guardarTodos = () => {
        setGuardando(true);
        setMensaje('');

        const payload = parametros.map((p) => ({ clave: p.clave, valor: valores[p.clave] }));

        router.post(
            '/admin/parametros/acoplado-bloqueo',
            { valores: payload },
            {
                preserveScroll: true,
                onSuccess: (page) => {
                    const errores = (page.props.errors as any)?.valores;
                    if (errores) {
                        setMensaje(errores);
                        setTipoMensaje('error');
                    } else {
                        setMensaje('✓ Guardado — las 3 relaciones se mantienen válidas.');
                        setTipoMensaje('exito');
                    }
                },
                onError: (errors) => {
                    setMensaje((errors.valores as string) ?? 'No se pudo guardar.');
                    setTipoMensaje('error');
                },
                onFinish: () => setGuardando(false),
            }
        );
    };

    const esInvalido = (objetivo: string) => {
        const estancamiento = Number(valores[`estancamiento_${objetivo}`]);
        const progresion = Number(valores[`progresion_positiva_${objetivo}`]);
        return estancamiento <= progresion;
    };

    return (
        <div className="border border-orange-200 rounded-lg p-4 mb-4">
            <div className="flex items-center justify-between mb-2">
                <h2 className="font-semibold">Estancamiento y Progresión positiva</h2>
                <span className="text-xs bg-orange-50 text-orange-600 px-2 py-0.5 rounded">Acoplado — bloquea</span>
            </div>
            <p className="text-xs text-gray-500 mb-3">
                Estancamiento siempre debe ser mayor que Progresión positiva del mismo objetivo.
            </p>

            <table className="w-full text-sm mb-3">
                <thead>
                    <tr className="text-left text-gray-500">
                        <th className="pb-1">Objetivo</th>
                        <th className="pb-1">Progresión +</th>
                        <th className="pb-1">Estancamiento</th>
                    </tr>
                </thead>
                <tbody>
                    {objetivos.map((obj) => (
                        <tr key={obj} className="border-t">
                            <td className="py-2 capitalize">{obj}</td>
                            <td className="py-2">
                                <input
                                    type="number"
                                    value={valores[`progresion_positiva_${obj}`] ?? ''}
                                    onChange={(e) =>
                                        setValores({ ...valores, [`progresion_positiva_${obj}`]: e.target.value })
                                    }
                                    className={`border rounded p-1 w-16 text-center ${
                                        esInvalido(obj) ? 'border-red-500' : ''
                                    }`}
                                />
                            </td>
                            <td className="py-2">
                                <input
                                    type="number"
                                    value={valores[`estancamiento_${obj}`] ?? ''}
                                    onChange={(e) =>
                                        setValores({ ...valores, [`estancamiento_${obj}`]: e.target.value })
                                    }
                                    className={`border rounded p-1 w-16 text-center ${
                                        esInvalido(obj) ? 'border-red-500' : ''
                                    }`}
                                />
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {mensaje && (
                <p className={`text-sm mb-2 ${tipoMensaje === 'error' ? 'text-red-600' : 'text-green-600'}`}>
                    {mensaje}
                </p>
            )}

            <button
                onClick={guardarTodos}
                disabled={guardando}
                className="bg-orange-600 text-white px-4 py-2 rounded text-sm"
            >
                {guardando ? 'Guardando...' : 'Guardar los 6 valores'}
            </button>
        </div>
    );
}

function SeccionAcopladaAdvertencia({ parametros }: { parametros: Parametro[] }) {
    const [valores, setValores] = useState<Record<string, string>>(
        Object.fromEntries(parametros.map((p) => [p.clave, p.valor]))
    );
    const [mensaje, setMensaje] = useState<Record<string, string>>({});
    const [guardando, setGuardando] = useState<string | null>(null);
    const [mostrarAdvertencia, setMostrarAdvertencia] = useState(false);

    const guardar = (clave: string) => {
        setGuardando(clave);
        setMensaje({ ...mensaje, [clave]: '' });

        router.post(
            '/admin/parametros/acoplado-advertencia',
            { clave, valor: valores[clave] },
            {
                preserveScroll: true,
                onSuccess: () => setMensaje((m) => ({ ...m, [clave]: '✓ Guardado' })),
                onError: () => setMensaje((m) => ({ ...m, [clave]: '✕ Error al guardar' })),
                onFinish: () => setGuardando(null),
            }
        );
    };

    return (
        <div className="border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
                <h2 className="font-semibold">Sobrecarga</h2>
                <span className="text-xs bg-yellow-50 text-yellow-700 px-2 py-0.5 rounded">Acoplado — advierte</span>
            </div>
            <p className="text-xs text-gray-500 mb-3">
                El % también afecta cuándo se evalúa Fatiga en usuarios de 2–3 días/semana.
            </p>

            {parametros.map((p) => (
                <div key={p.clave} className="flex items-center gap-2 py-2 border-t">
                    <span className="flex-1 text-sm">{p.descripcion}</span>
                    <input
                        type="number"
                        value={valores[p.clave]}
                        onChange={(e) => {
                            setValores({ ...valores, [p.clave]: e.target.value });
                            if (p.clave === 'sobrecarga_umbral_exceso' && Number(e.target.value) < 20) {
                                setMostrarAdvertencia(true);
                            }
                        }}
                        className="border rounded p-1 w-24 text-right"
                    />
                    <button
                        onClick={() => guardar(p.clave)}
                        disabled={guardando === p.clave}
                        className="text-blue-600 text-xs"
                    >
                        {guardando === p.clave ? 'Guardando...' : 'Guardar'}
                    </button>
                    {mensaje[p.clave] && (
                        <span className={mensaje[p.clave].startsWith('✓') ? 'text-green-600 text-xs' : 'text-red-600 text-xs'}>
                            {mensaje[p.clave]}
                        </span>
                    )}
                </div>
            ))}

            {mostrarAdvertencia && (
                <div className="bg-yellow-50 border border-yellow-300 rounded p-2 mt-2 text-xs text-yellow-800">
                    ⚠ Este cálculo también decide cuándo se evalúa Fatiga para usuarios de 2–3 días/semana.
                </div>
            )}
        </div>
    );
}