<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ParametroMotor;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ParametroMotorController extends Controller
{
  public function index()
{
    $parametros = ParametroMotor::all()->groupBy('categoria');

    $independientes = $parametros->get('independiente', collect());

    // Separamos los 6 de rango de reps del resto de independientes,
    // porque tienen su propia advertencia y validación (base < tope).
    $clavesRangoReps = [
        'base_reps_hipertrofia', 'tope_reps_hipertrofia',
        'base_reps_resistencia', 'tope_reps_resistencia',
        'reps_fijas_fuerza_min', 'reps_fijas_fuerza_max',
    ];

    $rangoReps = $independientes->whereIn('clave', $clavesRangoReps)->values();
    $independientesResto = $independientes->reject(fn ($p) => in_array($p->clave, $clavesRangoReps))->values();

    return Inertia::render('admin/parametros/Index', [
        'independientes' => $independientesResto,
        'rangoReps' => $rangoReps,
        'acopladosBloqueo' => $parametros->get('acoplado_bloqueo', collect())->values(),
        'acopladosAdvertencia' => $parametros->get('acoplado_advertencia', collect())->values(),
    ]);
}

    public function actualizarIndependiente(Request $request)
{
    $validated = $request->validate([
        'clave' => 'required|exists:parametros_motor,clave',
        'valor' => 'required|numeric',
    ]);

    $parametro = ParametroMotor::where('clave', $validated['clave'])->first();
    $valorAnterior = $parametro->valor;

    ParametroMotor::actualizar($validated['clave'], $validated['valor']);

    \App\Models\HistorialCambio::registrar(
        'Editó parámetro',
        $parametro->descripcion ?? $validated['clave'],
        $valorAnterior,
        (string) $validated['valor']
    );

    return back()->with('success', 'Parámetro actualizado.');
}

public function actualizarAcopladoBloqueo(Request $request)
{
    $validated = $request->validate([
        'valores' => 'required|array',
        'valores.*.clave' => 'required|exists:parametros_motor,clave',
        'valores.*.valor' => 'required|numeric',
    ]);

    $porObjetivo = [];
    foreach ($validated['valores'] as $item) {
        if (str_starts_with($item['clave'], 'estancamiento_')) {
            $objetivo = str_replace('estancamiento_', '', $item['clave']);
            $porObjetivo[$objetivo]['estancamiento'] = $item['valor'];
        } elseif (str_starts_with($item['clave'], 'progresion_positiva_')) {
            $objetivo = str_replace('progresion_positiva_', '', $item['clave']);
            $porObjetivo[$objetivo]['progresion_positiva'] = $item['valor'];
        }
    }

    foreach ($porObjetivo as $objetivo => $valores) {
        if ($valores['estancamiento'] <= $valores['progresion_positiva']) {
            return back()->withErrors([
                'valores' => "Estancamiento de {$objetivo} debe ser mayor que su Progresión positiva.",
            ]);
        }
    }

    // Capturamos los valores anteriores ANTES de sobreescribirlos.
    $valoresAnteriores = ParametroMotor::whereIn('clave', collect($validated['valores'])->pluck('clave'))
        ->pluck('valor', 'clave');

    foreach ($validated['valores'] as $item) {
        ParametroMotor::actualizar($item['clave'], $item['valor']);
    }

    \App\Models\HistorialCambio::registrar(
        'Editó parámetros acoplados (Estancamiento/Progresión positiva)',
        implode(', ', collect($validated['valores'])->pluck('clave')->all()),
        $valoresAnteriores->implode(', '),
        collect($validated['valores'])->pluck('valor')->implode(', ')
    );

    return back()->with('success', 'Parámetros actualizados — las relaciones se mantienen válidas.');
}

   public function actualizarAcopladoAdvertencia(Request $request)
{
    $validated = $request->validate([
        'clave' => 'required|exists:parametros_motor,clave',
        'valor' => 'required|numeric',
    ]);

    $parametro = ParametroMotor::where('clave', $validated['clave'])->first();
    $valorAnterior = $parametro->valor;

    ParametroMotor::actualizar($validated['clave'], $validated['valor']);

    \App\Models\HistorialCambio::registrar(
        'Editó parámetro (Sobrecarga)',
        $parametro->descripcion ?? $validated['clave'],
        $valorAnterior,
        (string) $validated['valor']
    );

    return back()->with('success', 'Parámetro actualizado.');
}

 public function actualizarRangoReps(Request $request)
{
    $validated = $request->validate([
        'clave_base' => 'required|exists:parametros_motor,clave',
        'valor_base' => 'required|numeric',
        'clave_tope' => 'required|exists:parametros_motor,clave',
        'valor_tope' => 'required|numeric',
    ]);

    if ($validated['valor_base'] >= $validated['valor_tope']) {
        return back()->withErrors([
            'rango' => 'La base debe ser menor que el tope.',
        ]);
    }

    $anteriorBase = ParametroMotor::where('clave', $validated['clave_base'])->value('valor');
    $anteriorTope = ParametroMotor::where('clave', $validated['clave_tope'])->value('valor');

    ParametroMotor::actualizar($validated['clave_base'], $validated['valor_base']);
    ParametroMotor::actualizar($validated['clave_tope'], $validated['valor_tope']);

    \App\Models\HistorialCambio::registrar(
        'Editó rango de reps',
        "{$validated['clave_base']} / {$validated['clave_tope']}",
        "{$anteriorBase} / {$anteriorTope}",
        "{$validated['valor_base']} / {$validated['valor_tope']}"
    );

    return back()->with('success', 'Rango actualizado.');
}
}