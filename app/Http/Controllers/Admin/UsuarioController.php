<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;

class UsuarioController extends Controller
{
    public function index(Request $request)
{
    $busqueda = $request->input('busqueda');

    $usuarios = User::with('configuracionRutina')
        ->where('rol', '!=', 'administrador_global')
        ->where('es_sub_administrador', false)
        ->when($busqueda, function ($q) use ($busqueda) {
            // Agrupado: sin esto el OR anulaba los filtros de rol y sub-admin.
            $q->where(function ($q2) use ($busqueda) {
                $q2->where('name', 'like', "%{$busqueda}%")
                    ->orWhere('email', 'like', "%{$busqueda}%");
            });
        })
        ->get()
        ->map(function ($user) {
            return [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'rol' => $user->rol,
                'objetivo' => $user->configuracionRutina->objetivo ?? null,
                'nivel' => $user->configuracionRutina->nivel_experiencia ?? null,
                'cumplimiento_promedio' => $this->cumplimientoPromedio($user),
            ];
        });

    return Inertia::render('admin/usuarios/Index', [
        'usuarios' => $usuarios,
        'busqueda' => $busqueda,
    ]);
}

public function show(User $user)
{
    $user->load('configuracionRutina', 'perfil');

    $ejerciciosIds = \App\Models\EjercicioRutina::whereHas('diaRutina.rutina', function ($q) use ($user) {
        $q->where('user_id', $user->id);
    })->pluck('id');

    $alertasActivas = \App\Models\Recomendacion::whereIn('ejercicio_rutina_id', $ejerciciosIds)
        ->whereIn('estado', ['pendiente', 'aplicada'])
        ->with('ejercicioRutina.ejercicio')
        ->latest()
        ->get()
        ->map(function ($rec) {
            return [
                'regla' => $rec->regla,
                'ejercicio' => $rec->ejercicioRutina->ejercicio->nombre,
                'estado' => $rec->estado,
            ];
        });

    return Inertia::render('admin/usuarios/Show', [
        'usuario' => [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'objetivo' => $user->configuracionRutina->objetivo ?? null,
            'nivel' => $user->configuracionRutina->nivel_experiencia ?? null,
            'cumplimiento_promedio' => $this->cumplimientoPromedio($user),
            'suspendido' => (bool) $user->suspendido,
        ],
        'alertasActivas' => $alertasActivas,
    ]);
}

public function suspender(Request $request, User $user)
{
    if ($user->id === $request->user()->id) {
        return back()->withErrors(['suspender' => 'No podés suspender o bloquear tu propia cuenta.']);
    }

    if ($user->rol === 'administrador_global') {
        return back()->withErrors(['suspender' => 'No se puede suspender a un administrador global.']);
    }

    $user->forceFill(['suspendido' => true])->save();
    \App\Models\HistorialCambio::registrar('Suspendió cuenta de usuario', $user->email);

    return back()->with('success', 'Cuenta suspendida temporalmente.');
}

    private function cumplimientoPromedio(User $user): ?float
    {
        $promedio = \App\Models\Sesion::where('user_id', $user->id)
            ->whereNotNull('cumplimiento')
            ->avg('cumplimiento');

        return $promedio ? round($promedio, 1) : null;
    }

    public function asignarSubRol(Request $request, User $user)
{
    $validated = $request->validate([
        'sub_rol_id' => 'nullable|exists:sub_roles,id',
    ]);

    $user->update(['sub_rol_id' => $validated['sub_rol_id']]);

    return back()->with('success', 'Sub-rol actualizado.');
}

    public function habilitar(User $user)
{
    $user->forceFill(['suspendido' => false])->save();
    \App\Models\HistorialCambio::registrar('Habilitó cuenta de usuario', $user->email);

    return back()->with('success', 'Cuenta habilitada.');
}

}