import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { usePuedeEditar } from '@/hooks/use-puede-editar';

interface Parametro {
    id: number;
    clave: string;
    valor: string;
    descripcion: string | null;
}

interface Props {
    independientes: Parametro[];
    rangoReps: Parametro[];
    acopladosBloqueo: Parametro[];
    acopladosAdvertencia: Parametro[];
}

export default function Index({ independientes, rangoReps, acopladosBloqueo, acopladosAdvertencia }: Props) {
    const puedeEditar = usePuedeEditar('parametros_auditoria');

    return (
        <>
            <Head title="Parámetros del motor" />
            <div className="p-6 max-w-3xl">
                <h1 className="text-2xl font-bold mb-1 text-forja-text">Parámetros del sistema</h1>
                <p className="text-sm text-forja-muted mb-6">
                    Editables según qué tan acoplado esté cada uno con otras reglas.
                </p>

                {!puedeEditar && (
                    <p className="text-sm text-forja-warning border border-forja-warning/40 rounded p-2 mb-4">
                        Solo lectura: no tenés permiso para modificar los parámetros.
                    </p>
                )}

                <fieldset disabled={!puedeEditar} className="contents">
                    <SeccionIndependientes parametros={independientes} />
                    <SeccionRangoReps parametros={rangoReps} />
                    <SeccionAcopladaBloqueo parametros={acopladosBloqueo} />
                    <SeccionAcopladaAdvertencia parametros={acopladosAdvertencia} />
                </fieldset>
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
        <div className="border border-forja-muted rounded-lg p-4 mb-4 bg-forja-card">
            <div className="flex items-center justify-between mb-2">
                <h2 className="font-semibold text-forja-text">Parámetros independientes</h2>
                <span className="text-xs bg-forja-primary/15 text-forja-primary px-2 py-0.5 rounded">Sin restricción</span>
            </div>
            <p className="text-xs text-forja-muted mb-3">
                Cada uno se guarda por separado, sin afectar a los demás.
            </p>

            {parametros.map((p) => (
                <div key={p.clave} className="flex items-center gap-2 py-2 border-t border-forja-muted/40">
                    <span className="flex-1 text-sm text-forja-text">{p.descripcion}</span>
                    <input
                        type="number"
                        step="0.1"
                        value={valores[p.clave]}
                        onChange={(e) => setValores({ ...valores, [p.clave]: e.target.value })}
                        className="border border-forja-muted bg-forja-bg text-forja-text rounded p-1 w-24 text-right"
                    />
                    <button
                        onClick={() => guardar(p.clave)}
                        disabled={guardando === p.clave}
                        className="text-forja-primary text-xs hover:text-forja-accent"
                    >
                        {guardando === p.clave ? 'Guardando...' : 'Guardar'}
                    </button>
                    {mensaje[p.clave] && (
                        <span className={mensaje[p.clave].startsWith('✓') ? 'text-forja-success text-xs' : 'text-forja-danger text-xs'}>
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
        <div className="border border-forja-accent/40 rounded-lg p-4 mb-4 bg-forja-card">
            <div className="flex items-center justify-between mb-2">
                <h2 className="font-semibold text-forja-text">Estancamiento y Progresión positiva</h2>
                <span className="text-xs bg-forja-accent/15 text-forja-accent px-2 py-0.5 rounded">Acoplado — bloquea</span>
            </div>
            <p className="text-xs text-forja-muted mb-3">
                Estancamiento siempre debe ser mayor que Progresión positiva del mismo objetivo.
            </p>

            <table className="w-full text-sm mb-3">
                <thead>
                    <tr className="text-left text-forja-muted">
                        <th className="pb-1">Objetivo</th>
                        <th className="pb-1">Progresión +</th>
                        <th className="pb-1">Estancamiento</th>
                    </tr>
                </thead>
                <tbody>
                    {objetivos.map((obj) => (
                        <tr key={obj} className="border-t border-forja-muted/40">
                            <td className="py-2 capitalize text-forja-text">{obj}</td>
                            <td className="py-2">
                                <input
                                    type="number"
                                    value={valores[`progresion_positiva_${obj}`] ?? ''}
                                    onChange={(e) =>
                                        setValores({ ...valores, [`progresion_positiva_${obj}`]: e.target.value })
                                    }
                                    className={`border bg-forja-bg text-forja-text rounded p-1 w-16 text-center ${
                                        esInvalido(obj) ? 'border-forja-danger' : 'border-forja-muted'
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
                                    className={`border bg-forja-bg text-forja-text rounded p-1 w-16 text-center ${
                                        esInvalido(obj) ? 'border-forja-danger' : 'border-forja-muted'
                                    }`}
                                />
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {mensaje && (
                <p className={`text-sm mb-2 ${tipoMensaje === 'error' ? 'text-forja-danger' : 'text-forja-success'}`}>
                    {mensaje}
                </p>
            )}

            <button
                onClick={guardarTodos}
                disabled={guardando}
                className="bg-forja-accent text-forja-bg font-medium px-4 py-2 rounded text-sm hover:brightness-110"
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
        <div className="border border-forja-warning/40 rounded-lg p-4 bg-forja-card">
            <div className="flex items-center justify-between mb-2">
                <h2 className="font-semibold text-forja-text">Sobrecarga</h2>
                <span className="text-xs bg-forja-warning/15 text-forja-warning px-2 py-0.5 rounded">Acoplado — advierte</span>
            </div>
            <p className="text-xs text-forja-muted mb-3">
                Este % define cuándo se sugiere una descarga por Sobrecarga. Si se baja, se sugerirá con más frecuencia y, mientras esté activa, se posponen las recomendaciones que piden subir carga en ese ejercicio.
            </p>

            {parametros.map((p) => (
                <div key={p.clave} className="flex items-center gap-2 py-2 border-t border-forja-muted/40">
                    <span className="flex-1 text-sm text-forja-text">{p.descripcion}</span>
                    <input
                        type="number"
                        value={valores[p.clave]}
                        onChange={(e) => {
                            setValores({ ...valores, [p.clave]: e.target.value });
                            if (p.clave === 'sobrecarga_umbral_exceso' && Number(e.target.value) < 20) {
                                setMostrarAdvertencia(true);
                            }
                        }}
                        className="border border-forja-muted bg-forja-bg text-forja-text rounded p-1 w-24 text-right"
                    />
                    <button
                        onClick={() => guardar(p.clave)}
                        disabled={guardando === p.clave}
                        className="text-forja-primary text-xs hover:text-forja-accent"
                    >
                        {guardando === p.clave ? 'Guardando...' : 'Guardar'}
                    </button>
                    {mensaje[p.clave] && (
                        <span className={mensaje[p.clave].startsWith('✓') ? 'text-forja-success text-xs' : 'text-forja-danger text-xs'}>
                            {mensaje[p.clave]}
                        </span>
                    )}
                </div>
            ))}

            {mostrarAdvertencia && (
                <div className="bg-forja-warning/10 border border-forja-warning rounded p-2 mt-2 text-xs text-forja-text">
                     Un umbral más bajo hará que la Sobrecarga se sugiera con más frecuencia, y mientras esté activa se posponen Estancamiento y Progresión positiva de ese ejercicio.
                </div>
            )}
        </div>
    );
}

function SeccionRangoReps({ parametros }: { parametros: Parametro[] }) {
    const [valores, setValores] = useState<Record<string, string>>(
        Object.fromEntries(parametros.map((p) => [p.clave, p.valor]))
    );
    const [mensaje, setMensaje] = useState<Record<string, string>>({});
    const [tipoMensaje, setTipoMensaje] = useState<Record<string, 'exito' | 'error'>>({});
    const [guardando, setGuardando] = useState<string | null>(null);

    const rangos = [
        { objetivo: 'hipertrofia', claveBase: 'base_reps_hipertrofia', claveTope: 'tope_reps_hipertrofia', etiquetaBase: 'Reps base', etiquetaTope: 'Reps tope' },
        { objetivo: 'resistencia', claveBase: 'base_reps_resistencia', claveTope: 'tope_reps_resistencia', etiquetaBase: 'Reps base', etiquetaTope: 'Reps tope' },
        { objetivo: 'fuerza', claveBase: 'reps_fijas_fuerza_min', claveTope: 'reps_fijas_fuerza_max', etiquetaBase: 'Reps mínimas', etiquetaTope: 'Reps máximas' },
    ];

    const guardarRango = (r: (typeof rangos)[number]) => {
        setGuardando(r.objetivo);
        setMensaje({ ...mensaje, [r.objetivo]: '' });

        router.post(
            '/admin/parametros/rango-reps',
            {
                clave_base: r.claveBase,
                valor_base: valores[r.claveBase],
                clave_tope: r.claveTope,
                valor_tope: valores[r.claveTope],
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setMensaje((m) => ({ ...m, [r.objetivo]: '✓ Guardado' }));
                    setTipoMensaje((t) => ({ ...t, [r.objetivo]: 'exito' }));
                },
                onError: (errors) => {
                    setMensaje((m) => ({ ...m, [r.objetivo]: (errors.rango as string) ?? '✕ Error' }));
                    setTipoMensaje((t) => ({ ...t, [r.objetivo]: 'error' }));
                },
                onFinish: () => setGuardando(null),
            }
        );
    };

    return (
        <div className="border border-forja-primary/40 rounded-lg p-4 mb-4 bg-forja-card">
            <div className="flex items-center justify-between mb-2">
                <h2 className="font-semibold text-forja-text">Rangos de repeticiones por objetivo</h2>
                <span className="text-xs bg-forja-primary/15 text-forja-primary px-2 py-0.5 rounded">Acoplado — bloquea</span>
            </div>

            <div className="bg-forja-primary/10 border border-forja-primary/40 rounded p-3 mb-4 text-xs text-forja-text">
                 <strong>Advertencia:</strong> estos valores definen el ciclo completo de progresión
                de cada objetivo. La base siempre debe ser menor que el tope. Cambiar estos números
                mientras usuarios ya están en medio de su progresión puede dejarlos con un
                objetivo fuera del nuevo rango — el sistema no corrige automáticamente ejercicios
                ya en curso, solo aplica el cambio hacia adelante.
            </div>

            {rangos.map((r) => (
                <div key={r.objetivo} className="border-t border-forja-muted/40 py-3">
                    <div className="text-sm font-medium capitalize mb-2 text-forja-text">{r.objetivo}</div>
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1">
                            <span className="text-xs text-forja-muted">{r.etiquetaBase}:</span>
                            <input
                                type="number"
                                value={valores[r.claveBase] ?? ''}
                                onChange={(e) => setValores({ ...valores, [r.claveBase]: e.target.value })}
                                className="border border-forja-muted bg-forja-bg text-forja-text rounded p-1 w-16 text-center"
                            />
                        </div>
                        <div className="flex items-center gap-1">
                            <span className="text-xs text-forja-muted">{r.etiquetaTope}:</span>
                            <input
                                type="number"
                                value={valores[r.claveTope] ?? ''}
                                onChange={(e) => setValores({ ...valores, [r.claveTope]: e.target.value })}
                                className="border border-forja-muted bg-forja-bg text-forja-text rounded p-1 w-16 text-center"
                            />
                        </div>
                        <button
                            onClick={() => guardarRango(r)}
                            disabled={guardando === r.objetivo}
                            className="text-forja-primary text-xs hover:text-forja-accent"
                        >
                            {guardando === r.objetivo ? 'Guardando...' : 'Guardar'}
                        </button>
                        {mensaje[r.objetivo] && (
                            <span
                                className={
                                    tipoMensaje[r.objetivo] === 'error' ? 'text-forja-danger text-xs' : 'text-forja-success text-xs'
                                }
                            >
                                {mensaje[r.objetivo]}
                            </span>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
}