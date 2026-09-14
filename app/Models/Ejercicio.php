<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Ejercicio extends Model
{
    protected $fillable = [
        'nombre',
        'grupo_muscular',
        'patron_movimiento_id',
        'tipo_equipo_id',
        'musculo_principal_id',
        'complejidad',
        'requiere_peso',
    ];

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