<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class HistorialCambio extends Model
{
    protected $table = 'historial_cambios';

    protected $fillable = ['user_id', 'accion', 'detalle', 'valor_anterior', 'valor_nuevo'];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public static function registrar(string $accion, string $detalle, ?string $anterior = null, ?string $nuevo = null): void
    {
        static::create([
            'user_id' => auth()->id(),
            'accion' => $accion,
            'detalle' => $detalle,
            'valor_anterior' => $anterior,
            'valor_nuevo' => $nuevo,
        ]);
    }
}