<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Ejercicio extends Model
{
    // Grupos que reconoce el generador de rutinas (fase 2). Lista cerrada: un nombre
    // distinto dejaría al ejercicio fuera de todas las rutinas.
    public const GRUPOS_MUSCULARES = ['Pecho', 'Hombro', 'Espalda', 'Brazo', 'Pierna'];

    protected $fillable = [
        'nombre',
        'grupo_muscular',
        'patron_movimiento_id',
        'tipo_equipo_id',
        'musculo_principal_id',
        'complejidad',
        'requiere_peso',
    ];

    public function ejerciciosRutina()
    {
        return $this->hasMany(EjercicioRutina::class);
    }

    public function patronMovimiento()
    {
        return $this->belongsTo(PatronMovimiento::class);
    }

    public function tipoEquipo()
    {
        return $this->belongsTo(TipoEquipo::class);
    }

    public function musculoPrincipal()
    {
        return $this->belongsTo(TaxonomiaMusculo::class, 'musculo_principal_id');
    }
}