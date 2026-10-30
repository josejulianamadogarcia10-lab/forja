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
        $this->soloAdministradorGlobal($request);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:8',
        ]);

        $subAdmin = new User([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
        ]);
        // Estos campos no son asignables en masa: se fijan de forma explícita.
        $subAdmin->forceFill([
            'rol' => 'usuario', // nunca administrador_global — es un sub-admin
            'es_sub_administrador' => true,
            'email_verified_at' => now(),
        ])->save();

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

    private const NOMBRE_MODULO = [
        'dashboard' => 'Dashboard',
        'usuarios' => 'Gestión de usuarios',
        'catalogo' => 'Catálogo de ejercicios',
        'parametros_auditoria' => 'Parámetros / Auditoría',
        'roles' => 'Roles y permisos',
    ];

    public function actualizarPermisos(Request $request, User $user)
    {
        $this->soloAdministradorGlobal($request);

        if (!$user->es_sub_administrador) {
            abort(404);
        }

        $validated = $request->validate([
            'permisos' => 'required|array',
            'permisos.*.modulo' => ['required', 'string', \Illuminate\Validation\Rule::in(self::MODULOS)],
            'permisos.*.ver' => 'required|boolean',
            'permisos.*.editar' => 'required|boolean',
        ]);

        $anteriores = [];
        $nuevos = [];

        foreach ($validated['permisos'] as $item) {
            // Editar implica ver: un permiso de edición sin ver no tendría dónde aplicarse.
            // Dashboard y Roles no tienen acciones de edición para un sub-administrador.
            $editar = (bool) $item['editar'] && !in_array($item['modulo'], ['dashboard', 'roles'], true);
            $ver = (bool) $item['ver'] || $editar;

            $permiso = PermisoUsuario::where('user_id', $user->id)->where('modulo', $item['modulo'])->first();
            $antes = $this->nivel($permiso?->ver, $permiso?->editar);
            $despues = $this->nivel($ver, $editar);

            PermisoUsuario::updateOrCreate(
                ['user_id' => $user->id, 'modulo' => $item['modulo']],
                ['ver' => $ver, 'editar' => $editar]
            );

            if ($antes !== $despues) {
                $nombre = self::NOMBRE_MODULO[$item['modulo']];
                $anteriores[] = "{$nombre}: {$antes}";
                $nuevos[] = "{$nombre}: {$despues}";
            }
        }

        if ($nuevos) {
            \App\Models\HistorialCambio::registrar(
                'Actualizó permisos de sub-administrador',
                $user->name,
                implode("\n", $anteriores),
                implode("\n", $nuevos)
            );
        }

        return back()->with('success', 'Permisos actualizados.');
    }

    // Crear sub-administradores y cambiar permisos es exclusivo del administrador global: si un
    // sub-administrador pudiera hacerlo, podría otorgarse (o otorgar a otro) más acceso del asignado.
    private function soloAdministradorGlobal(Request $request): void
    {
        abort_unless(
            $request->user()->rol === 'administrador_global',
            403,
            'Solo el administrador global puede crear sub-administradores o cambiar permisos.'
        );
    }

    private function nivel(?bool $ver, ?bool $editar): string
    {
        if ($editar) {
            return 'ver y editar';
        }

        return $ver ? 'solo ver' : 'sin acceso';
    }
}
