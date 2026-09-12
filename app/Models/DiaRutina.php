<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DiaRutina extends Model
{
    protected $table = 'dias_rutina';

    protected $fillable = ['rutina_id', 'nombre', 'orden'];

    public function rutina()
    {
        return $this->belongsTo(Rutina::class);
    }

    public function ejercicios()
    {
        return $this->hasMany(EjercicioRutina::class);
    }
}