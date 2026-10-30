<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class EjercicioRutina extends Model
{
    protected $table = 'ejercicios_rutina';

    protected $fillable = [
        'dia_rutina_id',
        'ejercicio_id',
        'series',
        'reps_objetivo',
        'peso_actual_kg',
        'fase_progresion',
        'avanzo_ultima_vez',
        'bloques_sin_descarga',
        'series_base',
        'peso_base',
        'en_descarga',
    ];

    protected $casts = [
        'avanzo_ultima_vez' => 'boolean',
        'en_descarga' => 'boolean',
    ];

    public function diaRutina()
    {
        return $this->belongsTo(DiaRutina::class);
    }

    public function ejercicio()
    {
        return $this->belongsTo(Ejercicio::class);
    }
public function seriesRegistradas()
{
    return $this->hasMany(Serie::class);
}
public function recomendaciones()
{
    return $this->hasMany(Recomendacion::class);
}
}