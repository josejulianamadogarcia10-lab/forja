<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\PermisoUsuario;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;

class SubAdministradorController extends Controller
{
    private const MODULOS = ['dashboard', 'usuarios', 'catalogo', 'parametros_auditoria', 'roles'];

    public function index()
    {
        return Inertia::render('admin/subadmins/Index', [
            'administradoresGlobales' => User::where('rol', 'administrador_global')->get(['id', 'name', 'email']),
            'subAdministradores' => User::where('es_sub_administrador', true)->get(['id', 'name', 'email']),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:8',
        ]);

        $subAdmin = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'rol' => 'usuario', // nunca administrador_global — es un sub-admin
            'es_sub_administrador' => true,
            'email_verified_at' => now(),
        ]);

        // Arranca sin ningún permiso — el admin los habilita después.
        foreach (self::MODULOS as $modulo) {
            PermisoUsuario::create([
                'user_id' => $subAdmin->id,
                'modulo' => $modulo,
                'ver' => false,
                'editar' => false,
            ]);
        }

        return back()->with('success', 'Sub-administrador creado.');
    }

    public function show(User $user)
    {
        if (!$user->es_sub_administrador) {
            abort(404);
        }

        $user->load('permisos');

        return Inertia::render('admin/subadmins/Show', [
            'subAdmin' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
            ],
            'permisos' => $user->permisos,
            'modulos' => self::MODULOS,
        ]);
    }

    public function actualizarPermisos(Request $request, User $user)
{
    if (!$user->es_sub_administrador) {
        abort(404);
    }

    $validated = $request->validate([
        'permisos' => 'required|array',
        'permisos.*.modulo' => 'required|string',
        'permisos.*.ver' => 'required|boolean',
        'permisos.*.editar' => 'required|boolean',
    ]);

    foreach ($validated['permisos'] as $item) {
        $ver = $item['ver'] || $item['editar'];

        PermisoUsuario::where('user_id', $user->id)
            ->where('modulo', $item['modulo'])
            ->update(['ver' => $ver, 'editar' => $item['editar']]);
    }

    \App\Models\HistorialCambio::registrar(
        'Actualizó permisos de sub-administrador',
        $user->name,
        null,
        collect($validated['permisos'])->map(fn ($p) => "{$p['modulo']}: ver={$p['ver']}, editar={$p['editar']}")->implode(' | ')
    );

    return back()->with('success', 'Permisos actualizados.');
}
}