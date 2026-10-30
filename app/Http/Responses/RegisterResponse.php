<?php

namespace App\Http\Responses;

use Illuminate\Http\JsonResponse;
use Laravel\Fortify\Contracts\RegisterResponse as RegisterResponseContract;

class RegisterResponse implements RegisterResponseContract
{
    public function toResponse($request)
    {
        // Una cuenta recién creada siempre entra por su inicio: se descarta cualquier dirección
        // pendiente de la sesión anterior (por ejemplo, una pantalla de administración).
        $request->session()->forget('url.intended');

        return $request->wantsJson()
            ? new JsonResponse('', 201)
            : redirect(config('fortify.home'));
    }
}
