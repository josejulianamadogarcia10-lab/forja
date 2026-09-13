<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Serie extends Model
{
    protected $table = 'series';

    protected $fillable = [
        'sesion_id',
        'ejercicio_rutina_id',
        'numero_serie',
        'peso_kg',
        'reps_sugeridas',
        'reps_reales',
        'rpe',
        'completada',
    ];

    protected $casts = [
        'completada' => 'boolean',
    ];

    public function sesion()
    {
        return $this->belongsTo(Sesion::class);
    }

    public function ejercicioRutina()
    {
        return $this->belongsTo(EjercicioRutina::class);
    }
}