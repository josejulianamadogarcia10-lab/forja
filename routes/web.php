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
use App\Http\Controllers\Admin\TaxonomiaMusculoController;
use App\Http\Controllers\Admin\PatronMovimientoController;
use App\Http\Controllers\Admin\TipoEquipoController;
use App\Http\Controllers\Admin\MaquinaController;
use App\Http\Controllers\Admin\ParametroMotorController;



Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');
});Route::resource('ejercicios', EjercicioController::class)->except(['show']);


Route::get('/rutina/configurar', [ConfiguracionRutinaController::class, 'create'])->name('rutina.configurar');
Route::post('/rutina/configurar', [ConfiguracionRutinaController::class, 'store'])->name('rutina.configurar.store');



Route::post('/rutina/generar', [RutinaController::class, 'generar'])->name('rutina.generar');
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



use App\Http\Controllers\Admin\UsuarioController;

Route::prefix('admin')->name('admin.')->group(function () {
    Route::get('usuarios', [UsuarioController::class, 'index'])->name('usuarios.index');
    Route::get('usuarios/{user}', [UsuarioController::class, 'show'])->name('usuarios.show');
    Route::post('usuarios/{user}/suspender', [UsuarioController::class, 'suspender'])->name('usuarios.suspender');
    Route::post('usuarios/{user}/habilitar', [UsuarioController::class, 'habilitar'])->name('usuarios.habilitar');
});

Route::post('usuarios/{user}/habilitar', [UsuarioController::class, 'habilitar'])->name('usuarios.habilitar');

Route::prefix('admin')->name('admin.')->middleware(['auth', 'admin'])->group(function () {
    Route::get('usuarios', [UsuarioController::class, 'index'])->name('usuarios.index');
    Route::get('usuarios/{user}', [UsuarioController::class, 'show'])->name('usuarios.show');
    Route::post('usuarios/{user}/suspender', [UsuarioController::class, 'suspender'])->name('usuarios.suspender');
    Route::post('usuarios/{user}/habilitar', [UsuarioController::class, 'habilitar'])->name('usuarios.habilitar');
    Route::get('taxonomia', [TaxonomiaMusculoController::class, 'index'])->name('taxonomia.index');
    Route::post('taxonomia', [TaxonomiaMusculoController::class, 'store'])->name('taxonomia.store');
    Route::put('taxonomia/{taxonomiaMusculo}', [TaxonomiaMusculoController::class, 'update'])->name('taxonomia.update');
    Route::get('patrones', [PatronMovimientoController::class, 'index'])->name('patrones.index');
    Route::post('patrones', [PatronMovimientoController::class, 'store'])->name('patrones.store');
    Route::delete('patrones/{patronMovimiento}', [PatronMovimientoController::class, 'destroy'])->name('patrones.destroy');

    Route::get('equipos', [TipoEquipoController::class, 'index'])->name('equipos.index');
    Route::post('equipos', [TipoEquipoController::class, 'store'])->name('equipos.store');

    Route::get('maquinas', [MaquinaController::class, 'index'])->name('maquinas.index');
    Route::post('maquinas', [MaquinaController::class, 'store'])->name('maquinas.store');
    Route::get('parametros', [ParametroMotorController::class, 'index'])->name('parametros.index');
    Route::post('parametros/independiente', [ParametroMotorController::class, 'actualizarIndependiente'])->name('parametros.independiente');
    Route::post('parametros/acoplado-bloqueo', [ParametroMotorController::class, 'actualizarAcopladoBloqueo'])->name('parametros.acoplado-bloqueo');
    Route::post('parametros/acoplado-advertencia', [ParametroMotorController::class, 'actualizarAcopladoAdvertencia'])->name('parametros.acoplado-advertencia');
});
require __DIR__.'/settings.php';

