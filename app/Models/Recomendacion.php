<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Recomendacion extends Model
{
    protected $table = 'recomendaciones';
    
    protected $fillable = [
        'ejercicio_rutina_id',
        'regla',
        'estado',
        'bloque_generada',
        'explicacion',
        'aplicada_hasta_bloque',
    ];

    public function ejercicioRutina()
    {
        return $this->belongsTo(EjercicioRutina::class);
    }
}