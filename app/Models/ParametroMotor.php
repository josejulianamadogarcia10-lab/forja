<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

class ParametroMotor extends Model
{
    protected $table = 'parametros_motor';

    protected $fillable = ['clave', 'valor', 'categoria', 'descripcion'];

    public static function obtener(string $clave, mixed $default = null): mixed
    {
        return Cache::remember("parametro_motor_{$clave}", 3600, function () use ($clave, $default) {
            $parametro = static::where('clave', $clave)->first();
            return $parametro ? $parametro->valor : $default;
        });
    }

    public static function actualizar(string $clave, mixed $valor): void
    {
        static::where('clave', $clave)->update(['valor' => (string) $valor]);
        Cache::forget("parametro_motor_{$clave}");
    }
}