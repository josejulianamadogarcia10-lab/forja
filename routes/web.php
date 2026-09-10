<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\EjercicioController;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {Route::inertia('dashboard', 
'dashboard')->name('dashboard');
});

Route::resource('ejercicios', EjercicioController::class)->except(['show']);

require __DIR__.'/settings.php';
