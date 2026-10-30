<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\EjercicioController;
use App\Http\Controllers\ConfiguracionRutinaController;
use App\Http\Controllers\RutinaController;
use App\Http\Controllers\SesionController;
use App\Http\Controllers\RecomendacionController;
use App\Http\Controllers\SustitucionController;
use App\Http\Controllers\ReubicacionController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\HistorialController;
use App\Http\Controllers\Admin\UsuarioController;
use App\Http\Controllers\Admin\TaxonomiaMusculoController;
use App\Http\Controllers\Admin\PatronMovimientoController;
use App\Http\Controllers\Admin\TipoEquipoController;
use App\Http\Controllers\Admin\MaquinaController;
use App\Http\Controllers\Admin\ParametroMotorController;
use App\Http\Controllers\Admin\AuditoriaController;
use App\Http\Controllers\Admin\SubAdministradorController;
use App\Http\Controllers\Admin\HistorialCambiosController;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');
});

Route::middleware('auth')->group(function () {
   

    Route::get('/rutina/configurar', [ConfiguracionRutinaController::class, 'create'])->name('rutina.configurar');
    Route::post('/rutina/configurar', [ConfiguracionRutinaController::class, 'store'])->name('rutina.configurar.store');

    Route::get('/rutina', [RutinaController::class, 'mostrar'])->name('rutina.mostrar');

    Route::post('/sesion/{dia}/crear', [SesionController::class, 'crear'])->name('sesion.crear');
    Route::post('/sesion/{sesion}/serie', [SesionController::class, 'registrarSerie'])->name('sesion.serie');
    Route::post('/sesion/{sesion}/finalizar', [SesionController::class, 'finalizar'])->name('sesion.finalizar');
    Route::get('/sesion/{sesion}', [SesionController::class, 'mostrar'])->name('sesion.mostrar');

    Route::post('/recomendaciones/{recomendacion}/aplicar', [RecomendacionController::class, 'aplicar'])->name('recomendaciones.aplicar');
    Route::post('/recomendaciones/{recomendacion}/posponer', [RecomendacionController::class, 'posponer'])->name('recomendaciones.posponer');

    Route::get('/ejercicios-rutina/{ejercicioRutina}/sustituir', [SustitucionController::class, 'opciones'])->name('sustitucion.opciones');
    Route::post('/ejercicios-rutina/{ejercicioRutina}/sustituir', [SustitucionController::class, 'sustituir'])->name('sustitucion.sustituir');

    Route::get('/ejercicios-rutina/{ejercicioRutina}/reubicar', [ReubicacionController::class, 'opciones'])->name('reubicacion.opciones');
    Route::post('/ejercicios-rutina/{ejercicioRutina}/reubicar', [ReubicacionController::class, 'reubicar'])->name('reubicacion.reubicar');

    Route::get('/historial', [HistorialController::class, 'index'])->name('historial.index');
});
Route::prefix('admin')->name('admin.')->middleware(['auth', 'admin'])->group(function () {
    Route::get('usuarios', [UsuarioController::class, 'index'])->name('usuarios.index');
    Route::get('usuarios/{user}', [UsuarioController::class, 'show'])->name('usuarios.show');
    Route::post('usuarios/{user}/suspender', [UsuarioController::class, 'suspender'])->middleware('puede-editar')->name('usuarios.suspender');
    Route::post('usuarios/{user}/habilitar', [UsuarioController::class, 'habilitar'])->middleware('puede-editar')->name('usuarios.habilitar');

    Route::get('taxonomia', [TaxonomiaMusculoController::class, 'index'])->name('taxonomia.index');
    Route::post('taxonomia', [TaxonomiaMusculoController::class, 'store'])->middleware('puede-editar')->name('taxonomia.store');
    Route::put('taxonomia/{taxonomiaMusculo}', [TaxonomiaMusculoController::class, 'update'])->middleware('puede-editar')->name('taxonomia.update');
    Route::delete('taxonomia/{taxonomiaMusculo}', [TaxonomiaMusculoController::class, 'destroy'])->middleware('puede-editar')->name('taxonomia.destroy');

    Route::get('patrones', [PatronMovimientoController::class, 'index'])->name('patrones.index');
    Route::post('patrones', [PatronMovimientoController::class, 'store'])->middleware('puede-editar')->name('patrones.store');
    Route::put('patrones/{patronMovimiento}', [PatronMovimientoController::class, 'update'])->middleware('puede-editar')->name('patrones.update');
    Route::delete('patrones/{patronMovimiento}', [PatronMovimientoController::class, 'destroy'])->middleware('puede-editar')->name('patrones.destroy');

    Route::get('equipos', [TipoEquipoController::class, 'index'])->name('equipos.index');
    Route::post('equipos', [TipoEquipoController::class, 'store'])->middleware('puede-editar')->name('equipos.store');
    Route::put('equipos/{tipoEquipo}', [TipoEquipoController::class, 'update'])->middleware('puede-editar')->name('equipos.update');
    Route::delete('equipos/{tipoEquipo}', [TipoEquipoController::class, 'destroy'])->middleware('puede-editar')->name('equipos.destroy');

    Route::get('maquinas', [MaquinaController::class, 'index'])->name('maquinas.index');
    Route::post('maquinas', [MaquinaController::class, 'store'])->middleware('puede-editar')->name('maquinas.store');
    Route::put('maquinas/{maquina}', [MaquinaController::class, 'update'])->middleware('puede-editar')->name('maquinas.update');
    Route::delete('maquinas/{maquina}', [MaquinaController::class, 'destroy'])->middleware('puede-editar')->name('maquinas.destroy');

    Route::get('parametros', [ParametroMotorController::class, 'index'])->name('parametros.index');
    Route::post('parametros/independiente', [ParametroMotorController::class, 'actualizarIndependiente'])->middleware('puede-editar')->name('parametros.independiente');
    Route::post('parametros/acoplado-bloqueo', [ParametroMotorController::class, 'actualizarAcopladoBloqueo'])->middleware('puede-editar')->name('parametros.acoplado-bloqueo');
    Route::post('parametros/acoplado-advertencia', [ParametroMotorController::class, 'actualizarAcopladoAdvertencia'])->middleware('puede-editar')->name('parametros.acoplado-advertencia');
    Route::post('parametros/rango-reps', [ParametroMotorController::class, 'actualizarRangoReps'])->middleware('puede-editar')->name('parametros.rango-reps');

    Route::get('auditoria', [AuditoriaController::class, 'index'])->name('auditoria.index');

    Route::get('roles', [SubAdministradorController::class, 'index'])->name('roles.index');
    Route::post('roles', [SubAdministradorController::class, 'store'])->middleware('puede-editar')->name('roles.store');
    Route::get('roles/{user}', [SubAdministradorController::class, 'show'])->name('roles.show');
    Route::post('roles/{user}/permisos', [SubAdministradorController::class, 'actualizarPermisos'])->middleware('puede-editar')->name('roles.permisos');
Route::get('historial', [HistorialCambiosController::class, 'index'])->name('historial.index');

Route::get('ejercicios', [EjercicioController::class, 'index'])->name('ejercicios.index');
Route::resource('ejercicios', EjercicioController::class)->except(['show', 'index'])->middleware('puede-editar');

    });

require __DIR__.'/settings.php';