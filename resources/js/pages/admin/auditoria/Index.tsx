import { Head, router } from '@inertiajs/react';


interface AgregadoRegla {
    regla: string;
    disparos: number;
    aplicadas: number;
    pospuestas: number;
    tasa_aplicacion: number;
}

interface UsuarioAlertas {
    usuario: string;
    fatiga: number;
    sobrecarga: number;
    estancamiento: number;
    progresion_positiva: number;
    total: number;
}

interface Props {
    porRegla: AgregadoRegla[];
    porUsuario: UsuarioAlertas[];
    periodoActual: string;
}

const nombreRegla: Record<string, string> = {
    fatiga: 'Fatiga',
    sobrecarga: 'Sobrecarga',
    estancamiento: 'Estancamiento',
    progresion_positiva: 'Progresión positiva',
};

export default function Index({ porRegla, porUsuario, periodoActual }: Props) {
    const cambiarPeriodo = (dias: string) => {
        router.get('/admin/auditoria', { dias }, { preserveState: true });
    };

    return (
        <>
            <Head title="Auditoría de alertas" />
            <div className="p-6 max-w-4xl">
                <div className="flex items-center justify-between mb-1">
                    <h1 className="text-2xl font-bold">Auditoría de alertas</h1>
                    <select
                        value={periodoActual}
                        onChange={(e) => cambiarPeriodo(e.target.value)}
                        className="border rounded p-2 text-sm"
                    >
                        <option value="7">Últimos 7 días</option>
                        <option value="30">Últimos 30 días</option>
                        <option value="90">Últimos 90 días</option>
                        <option value="todo">Todo el historial</option>
                    </select>
                </div>
                <p className="text-sm text-gray-500 mb-6">
                    Qué tan seguido se dispara cada regla en la práctica, y quién recibe más alertas —
                    sirve para validar que el motor está bien calibrado.
                </p>

                <h2 className="font-semibold mb-2">Agregado por regla</h2>
                <table className="w-full text-sm mb-8">
                    <thead>
                        <tr className="text-left text-gray-500 border-b">
                            <th className="pb-2">Regla</th>
                            <th className="pb-2">Disparos</th>
                            <th className="pb-2">Aplicadas</th>
                            <th className="pb-2">Pospuestas</th>
                            <th className="pb-2">Tasa de aplicación</th>
                        </tr>
                    </thead>
                    <tbody>
                        {porRegla.map((r) => (
                            <tr key={r.regla} className="border-b">
                                <td className="py-2">{nombreRegla[r.regla]}</td>
                                <td className="py-2">{r.disparos}</td>
                                <td className="py-2">{r.aplicadas}</td>
                                <td className="py-2">{r.pospuestas}</td>
                                <td className="py-2">
                                    <span
                                        className={
                                            r.tasa_aplicacion < 50
                                                ? 'text-orange-600 font-medium'
                                                : 'text-green-600'
                                        }
                                    >
                                        {r.tasa_aplicacion}%
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <p className="text-xs text-gray-400 mb-8">
                    Una tasa de aplicación baja puede indicar que el umbral de esa regla está mal
                    calibrado — se puede ajustar desde "Parámetros del motor".
                </p>

                <h2 className="font-semibold mb-2">Alertas por usuario</h2>
                {porUsuario.length === 0 ? (
                    <p className="text-sm text-gray-500">Sin alertas registradas todavía.</p>
                ) : (
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left text-gray-500 border-b">
                                <th className="pb-2">Usuario</th>
                                <th className="pb-2">Fatiga</th>
                                <th className="pb-2">Sobrecarga</th>
                                <th className="pb-2">Estancamiento</th>
                                <th className="pb-2">Progresión +</th>
                                <th className="pb-2">Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            {porUsuario.map((u, i) => (
                                <tr key={i} className="border-b">
                                    <td className="py-2">{u.usuario}</td>
                                    <td className="py-2">{u.fatiga}</td>
                                    <td className="py-2">{u.sobrecarga}</td>
                                    <td className="py-2">{u.estancamiento}</td>
                                    <td className="py-2">{u.progresion_positiva}</td>
                                    <td className="py-2 font-medium">{u.total}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </>
    );
}