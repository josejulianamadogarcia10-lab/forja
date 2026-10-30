interface Props {
    titulo: string;
    mensaje: string;
    /** Si hay un bloqueo, solo se muestra el motivo y un botón "Entendido". */
    bloqueado?: boolean;
    textoConfirmar?: string;
    peligro?: boolean;
    onConfirmar: () => void;
    onCancelar: () => void;
}

export function ConfirmarAccion({
    titulo,
    mensaje,
    bloqueado = false,
    textoConfirmar = 'Sí, confirmar',
    peligro = false,
    onConfirmar,
    onCancelar,
}: Props) {
    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
            <div className="bg-forja-card border border-forja-muted rounded-lg p-6 max-w-sm">
                <h3 className="font-semibold mb-2 text-forja-text">{titulo}</h3>
                <p className="text-sm text-forja-muted mb-4">{mensaje}</p>
                <div className="flex gap-2">
                    {!bloqueado && (
                        <button
                            onClick={onConfirmar}
                            className={`${peligro ? 'bg-forja-danger' : 'bg-forja-primary hover:bg-forja-accent'} text-white px-4 py-2 rounded text-sm`}
                        >
                            {textoConfirmar}
                        </button>
                    )}
                    <button
                        onClick={onCancelar}
                        className="border border-forja-muted text-forja-text px-4 py-2 rounded text-sm hover:bg-forja-bg"
                    >
                        {bloqueado ? 'Entendido' : 'Cancelar'}
                    </button>
                </div>
            </div>
        </div>
    );
}
