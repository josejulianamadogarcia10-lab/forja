<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PatronMovimiento extends Model

{
     protected $table = 'patrones_movimiento';
     
    protected $fillable = ['nombre'];

    public function ejercicios()
    {
        return $this->hasMany(Ejercicio::class);
    }
}