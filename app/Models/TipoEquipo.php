<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TipoEquipo extends Model
{
      protected $table = 'tipos_equipo';
    protected $fillable = ['nombre', 'complejidad'];

    public function maquinas()
    {
        return $this->hasMany(Maquina::class);
    }

    public function ejercicios()
    {
        return $this->hasMany(Ejercicio::class);
    }
}