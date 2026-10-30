<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TaxonomiaMusculo extends Model
{
    protected $fillable = ['nombre', 'tamano', 'grupo_muscular'];

    public function ejercicios()
    {
        return $this->hasMany(Ejercicio::class, 'musculo_principal_id');
    }
}