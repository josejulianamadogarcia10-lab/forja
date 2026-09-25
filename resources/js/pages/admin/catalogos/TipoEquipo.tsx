import { Head, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

interface Tipo {
    id: number;
    nombre: string;
    complejidad: string;
    ejercicios_count: number;
}

interface Props {
    tipos: Tipo[];
}

const etiquetaComplejidad: Record<string, string> = {
    libre: 'Libre',
    maquina_guiada: 'Máquina guiada',
    peso_corporal: 'Peso corporal',
};

export default function TipoEquipo({ tipos }: Props) {
    const { data, setData, post, processing, errors, reset } = useForm({
        nombre: '',
        complejidad: 'libre',
    });

    const crear: FormEventHandler = (e) => {
        e.preventDefault();
        post('/admin/equipos', { onSuccess: () => reset() });
    };

    return (
        <>
            <Head title="Equipo" />
            <div className="p-6 max-w-xl">
                <h1 className="text-2xl font-bold mb-1 text-forja-text">Equipo</h1>
                <p className="text-sm text-forja-muted mb-6">
                    Determina automáticamente la Complejidad de cada ejercicio que lo use.
                </p>

                <table className="w-full text-sm mb-6">
                    <thead>
                        <tr className="text-left text-forja-muted border-b border-forja-muted">
                            <th className="pb-2">Equipo</th>
                            <th className="pb-2">Complejidad derivada</th>
                            <th className="pb-2">Ejercicios</th>
                        </tr>
                    </thead>
                    <tbody>
                        {tipos.map((t) => (
                            <tr key={t.id} className="border-b border-forja-muted/40">
                                <td className="py-2 text-forja-text">{t.nombre}</td>
                                <td className="py-2 text-forja-text">{etiquetaComplejidad[t.complejidad]}</td>
                                <td className="py-2 text-forja-text">{t.ejercicios_count}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                <form onSubmit={crear} className="space-y-2">
                    <input
                        type="text"
                        value={data.nombre}
                        onChange={(e) => setData('nombre', e.target.value)}
                        placeholder="Nuevo tipo de equipo..."
                        className="border border-forja-muted bg-forja-card text-forja-text rounded p-2 w-full placeholder:text-forja-muted"
                    />
                    <select
                        value={data.complejidad}
                        onChange={(e) => setData('complejidad', e.target.value)}
                        className="border border-forja-muted bg-forja-card text-forja-text rounded p-2 w-full"
                    >
                        <option value="libre">Libre</option>
                        <option value="maquina_guiada">Máquina guiada</option>
                        <option value="peso_corporal">Peso corporal</option>
                    </select>
                    <button
                        type="submit"
                        disabled={processing}
                        className="bg-forja-primary text-white px-4 py-2 rounded hover:bg-forja-accent disabled:opacity-50"
                    >
                        Agregar
                    </button>
                </form>
                {errors.nombre && <p className="text-forja-danger text-sm mt-1">{errors.nombre}</p>}
            </div>
        </>
    );
}