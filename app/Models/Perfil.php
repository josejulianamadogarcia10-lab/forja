<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Perfil extends Model
{
     protected $table = 'perfiles';
    protected $fillable = ['user_id', 'edad', 'sexo', 'peso', 'altura'];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}