<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Vite;
use Symfony\Component\HttpFoundation\Response;

/**
 * Agrega las cabeceras de seguridad HTTP a todas las respuestas web.
 * Corrige los hallazgos D-01, D-02, D-07 y D-08 del análisis DAST con OWASP ZAP.
 */
class SecurityHeaders
{
    /**
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Nonce que Laravel agrega a las etiquetas de Vite y que usa el script
        // en línea de la vista principal (resources/views/app.blade.php).
        $nonce = Vite::useCspNonce();

        $response = $next($request);

        $response->headers->set('Content-Security-Policy', $this->contentSecurityPolicy($nonce));
        $response->headers->set('X-Frame-Options', 'DENY');
        $response->headers->set('X-Content-Type-Options', 'nosniff');
        $response->headers->set('Referrer-Policy', 'strict-origin-when-cross-origin');
        $response->headers->set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

        // HSTS solo cuando la solicitud llega por HTTPS (producción).
        if ($request->isSecure()) {
            $response->headers->set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
        }

        // No revelar la versión de PHP.
        $response->headers->remove('X-Powered-By');
        if (! headers_sent()) {
            header_remove('X-Powered-By');
        }

        return $response;
    }

    private function contentSecurityPolicy(string $nonce): string
    {
        $script = ["'self'", "'nonce-{$nonce}'"];
        // Los estilos en línea se permiten porque Inertia (barra de progreso)
        // y Radix insertan elementos <style> sin nonce. El riesgo de scripts
        // se mantiene cerrado: script-src solo acepta 'self' y el nonce.
        $style = ["'self'", "'unsafe-inline'"];
        $font = ["'self'", 'data:'];
        $connect = ["'self'"];

        // En desarrollo, el servidor de Vite sirve los scripts y estilos desde
        // otro origen y usa WebSocket para recargar. Solo se permite si existe
        // el archivo public/hot y no se está en producción.
        $dev = $this->devServerOrigin();

        if ($dev !== null) {
            $script[] = $dev;
            $font[] = $dev;
            $connect[] = $dev;
            $connect[] = preg_replace('#^http#', 'ws', $dev);

            $style[] = $dev;
        }

        $directives = [
            "default-src 'self'",
            'script-src '.implode(' ', $script),
            'style-src '.implode(' ', $style),
            // Los componentes de React usan atributos style en línea.
            "style-src-attr 'unsafe-inline'",
            "img-src 'self' data: blob:",
            'font-src '.implode(' ', $font),
            'connect-src '.implode(' ', $connect),
            "object-src 'none'",
            "base-uri 'self'",
            "form-action 'self'",
            "frame-ancestors 'none'",
        ];

        return implode('; ', $directives);
    }

    private function devServerOrigin(): ?string
    {
        if (app()->isProduction()) {
            return null;
        }

        $hotFile = public_path('hot');

        if (! is_file($hotFile)) {
            return null;
        }

        $parts = parse_url(trim((string) file_get_contents($hotFile)));

        if (empty($parts['scheme']) || empty($parts['host'])) {
            return null;
        }

        return $parts['scheme'].'://'.$parts['host'].(isset($parts['port']) ? ':'.$parts['port'] : '');
    }
}
