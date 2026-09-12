<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ConfiguracionRutina extends Model
{
    protected $table = 'configuraciones_rutina';

    protected $fillable = [
        'user_id',
        'objetivo',
        'nivel_experiencia',
        'frecuencia_semanal',
        'unidad_peso_preferida',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}