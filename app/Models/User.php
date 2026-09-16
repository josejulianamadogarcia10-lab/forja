<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Carbon;
use Laravel\Fortify\Contracts\PasskeyUser;
use Laravel\Fortify\PasskeyAuthenticatable;
use Laravel\Fortify\TwoFactorAuthenticatable;

/**
 * @property int $id
 * @property string $name
 * @property string $email
 * @property Carbon|null $email_verified_at
 * @property string $password
 * @property string|null $two_factor_secret
 * @property string|null $two_factor_recovery_codes
 * @property Carbon|null $two_factor_confirmed_at
 * @property string|null $remember_token
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['name', 'email', 'password', 'suspendido', 'es_sub_administrador'])]
#[Hidden(['password', 'two_factor_secret', 'two_factor_recovery_codes', 'remember_token'])]
class User extends Authenticatable implements PasskeyUser
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable, PasskeyAuthenticatable, TwoFactorAuthenticatable;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            /* @chisel-2fa */
            'two_factor_confirmed_at' => 'datetime',
            /* @end-chisel-2fa */
        ];
    }

    public function perfil()
{
    return $this->hasOne(Perfil::class);
}
public function configuracionRutina()
{
    return $this->hasOne(ConfiguracionRutina::class);
}
public function rutinaActiva()
{
    return $this->hasOne(Rutina::class)->where('activa', true);
}
public function rutinas()
{
    return $this->hasMany(Rutina::class);
}
public function sesiones()
{
    return $this->hasMany(Sesion::class);
}
public function permisos()
{
    return $this->hasMany(PermisoUsuario::class);
}

public function tienePermiso(string $modulo, string $tipo): bool
{
    if ($this->rol === 'administrador_global') {
        return true; // acceso completo, sin excepciones
    }

    $permiso = $this->permisos()->where('modulo', $modulo)->first();

    if (!$permiso) {
        return false;
    }

    return $tipo === 'ver' ? $permiso->ver : $permiso->editar;
}
public function getPermisosIndexadosAttribute()
{
    if ($this->rol === 'administrador_global') {
        return null;
    }

    return $this->permisos()->get()->keyBy('modulo')->map(function ($p) {
        return ['ver' => $p->ver, 'editar' => $p->editar];
    });
}
}
