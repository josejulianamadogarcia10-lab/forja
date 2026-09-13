<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Sesion extends Model
{
    protected $table = 'sesiones';
    
    protected $fillable = ['user_id', 'dia_rutina_id', 'cumplimiento', 'notas', 'finalizada_at'];

    protected $casts = [
        'finalizada_at' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function diaRutina()
    {
        return $this->belongsTo(DiaRutina::class);
    }

    public function series()
    {
        return $this->hasMany(Serie::class);
    }
}