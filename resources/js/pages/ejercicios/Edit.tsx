import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';
import { etiquetaComplejidad, etiquetaTamano } from '@/lib/etiquetas';

interface Opcion {
    id: number;
    nombre: string;
}

interface TipoEquipoOpcion extends Opcion {
    complejidad: string;
}

interface MusculoOpcion extends Opcion {
    tamano: string;
    grupo_muscular: string | null;
}

interface Ejercicio {
    id: number;
    nombre: string;
    grupo_muscular: string;
    patron_movimiento_id: number;
    tipo_equipo_id: number;
    musculo_principal_id: number;
    requiere_peso: boolean | number;
}

interface Props {
    ejercicio: Ejercicio;
    patronesMovimiento: Opcion[];
    tiposEquipo: TipoEquipoOpcion[];
    musculos: MusculoOpcion[];
}

export default function Edit({ ejercicio, patronesMovimiento, tiposEquipo, musculos }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        nombre: ejercicio.nombre,
        patron_movimiento_id: String(ejercicio.patron_movimiento_id),
        tipo_equipo_id: String(ejercicio.tipo_equipo_id),
        musculo_principal_id: String(ejercicio.musculo_principal_id),
        requiere_peso: Boolean(ejercicio.requiere_peso) as boolean,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        put(`/admin/ejercicios/${ejercicio.id}`);
    };

    const musculoElegido = musculos.find((m) => m.id === Number(data.musculo_principal_id));
    const grupoPreview = musculoElegido?.grupo_muscular ?? '';
    const tamanoPreview = musculos.find((m) => m.id === Number(data.musculo_principal_id))?.tamano ?? '';
    const complejidadPreview = tiposEquipo.find((t) => t.id === Number(data.tipo_equipo_id))?.complejidad ?? '';

    const inputClase = 'border border-forja-muted bg-forja-card text-forja-text rounded w-full p-2';

    return (
        <>
            <Head title="Editar ejercicio" />
            <div className="p-6 max-w-xl">
                <h1 className="text-2xl font-bold mb-4 text-forja-text">Editar ejercicio</h1>

                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <label className="block mb-1 text-forja-text">Nombre</label>
                        <input
                            type="text"
                            value={data.nombre}
                            onChange={(e) => setData('nombre', e.target.value)}
                            className={inputClase}
                        />
                        {errors.nombre && <p className="text-forja-danger text-sm">{errors.nombre}</p>}
                    </div>

                    <div>
                        <label className="block mb-1 text-forja-text">Patrón de movimiento</label>
                        <select
                            value={data.patron_movimiento_id}
                            onChange={(e) => setData('patron_movimiento_id', e.target.value)}
                            className={inputClase}
                        >
                            <option value="">Seleccionar...</option>
                            {patronesMovimiento.map((p) => (
                                <option key={p.id} value={p.id}>{p.nombre}</option>
                            ))}
                        </select>
                        {errors.patron_movimiento_id && <p className="text-forja-danger text-sm">{errors.patron_movimiento_id}</p>}
                    </div>

                    <div>
                        <label className="block mb-1 text-forja-text">Equipo</label>
                        <select
                            value={data.tipo_equipo_id}
                            onChange={(e) => setData('tipo_equipo_id', e.target.value)}
                            className={inputClase}
                        >
                            <option value="">Seleccionar...</option>
                            {tiposEquipo.map((t) => (
                                <option key={t.id} value={t.id}>{t.nombre}</option>
                            ))}
                        </select>
                        {errors.tipo_equipo_id && <p className="text-forja-danger text-sm">{errors.tipo_equipo_id}</p>}
                        {complejidadPreview && (
                            <p className="text-sm text-forja-muted mt-1">
                                Complejidad autocompletada: <strong className="text-forja-text">{etiquetaComplejidad[complejidadPreview] ?? complejidadPreview}</strong>
                            </p>
                        )}
                    </div>

                    <div>
                        <label className="block mb-1 text-forja-text">Músculo principal</label>
                        <select
                            value={data.musculo_principal_id}
                            onChange={(e) => setData('musculo_principal_id', e.target.value)}
                            className={inputClase}
                        >
                            <option value="">Seleccionar...</option>
                            {musculos.map((m) => (
                                <option key={m.id} value={m.id}>{m.nombre}</option>
                            ))}
                        </select>
                        {errors.musculo_principal_id && <p className="text-forja-danger text-sm">{errors.musculo_principal_id}</p>}
                        {tamanoPreview && (
                            <p className="text-sm text-forja-muted mt-1">
                                Tamaño autocompletado: <strong className="text-forja-text">{etiquetaTamano[tamanoPreview] ?? tamanoPreview}</strong>
                            </p>
                        )}
                        {grupoPreview && (
                            <p className="text-sm text-forja-muted mt-1">
                                Grupo muscular autocompletado: <strong className="text-forja-text">{grupoPreview}</strong>
                            </p>
                        )}
                        {musculoElegido && !grupoPreview && (
                            <p className="text-sm text-forja-warning mt-1">
                                Este músculo no tiene grupo muscular asignado. Asígnalo en la Taxonomía de músculos.
                            </p>
                        )}
                    </div>

                    <div>
                        <label className="flex items-center gap-2 text-forja-text">
                            <input
                                type="checkbox"
                                checked={data.requiere_peso}
                                onChange={(e) => setData('requiere_peso', e.target.checked)}
                            />
                            Se entrena con peso externo
                        </label>
                        <p className="text-sm text-forja-muted mt-1">
                            Desmarcalo en ejercicios de peso corporal: el sistema no pedirá ni sugerirá peso.
                        </p>
                    </div>

                  <div className="flex gap-2">
    <button
        type="submit"
        disabled={processing}
        className="bg-forja-primary text-white px-4 py-2 rounded hover:bg-forja-accent disabled:opacity-50"
    >
        Guardar cambios
    </button>
    <Link
       href="/admin/ejercicios"
        className="border border-forja-muted text-forja-text px-4 py-2 rounded hover:bg-forja-card"
    >
        Cancelar
    </Link>
</div>
                </form>
            </div>
        </>
    );
}