<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Maquina extends Model
{
    protected $fillable = ['nombre', 'tipo_equipo_id'];

    public function tipoEquipo()
    {
        return $this->belongsTo(TipoEquipo::class);
    }
}