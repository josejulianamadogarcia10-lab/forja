<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Rutina extends Model
{
    protected $fillable = ['user_id', 'tipo', 'bloque_actual', 'activa'];

    protected $casts = [
        'activa' => 'boolean',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function dias()
    {
        return $this->hasMany(DiaRutina::class)->orderBy('orden');
    }
}