<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PermisoUsuario extends Model
{
    protected $table = 'permisos_usuario';

    protected $fillable = ['user_id', 'modulo', 'ver', 'editar'];

    protected $casts = [
        'ver' => 'boolean',
        'editar' => 'boolean',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}