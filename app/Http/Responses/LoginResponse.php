<?php

namespace App\Http\Responses;

use Illuminate\Http\Request;
use Laravel\Fortify\Contracts\LoginResponse as LoginResponseContract;

class LoginResponse implements LoginResponseContract
{
    public function toResponse($request)
    {
        $user = $request->user();

        if ($user->rol === 'administrador_global') {
            return redirect()->intended('/admin/usuarios');
        }

        return redirect()->intended(route('dashboard', absolute: false));
    }
}