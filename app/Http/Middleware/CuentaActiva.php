<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class CuentaActiva
{
    // Una cuenta suspendida pierde la sesión abierta en la siguiente petición,
    // no solo el acceso al volver a iniciar sesión.
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && $user->suspendido) {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return redirect('/login')->withErrors([
                'email' => 'Esta cuenta está suspendida. Contactá al administrador.',
            ]);
        }

        return $next($request);
    }
}
