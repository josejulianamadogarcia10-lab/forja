import { Head, Link, usePage } from '@inertiajs/react';
import { dashboard, login } from '@/routes';
/* @chisel-registration */
import { register } from '@/routes';
/* @end-chisel-registration */

export default function Welcome() {
    const { auth } = usePage().props;

    return (
        <>
            <Head title="FORJA — Entrena con inteligencia" />
            <div className="flex min-h-screen flex-col items-center bg-forja-bg p-6 text-forja-text lg:justify-center lg:p-8">
                <header className="mb-6 w-full max-w-[335px] text-sm not-has-[nav]:hidden lg:max-w-4xl">
                    <nav className="flex items-center justify-between gap-4">
                        <span className="text-lg font-bold tracking-wide text-forja-primary">FORJA</span>

                        <div className="flex items-center gap-4">
                            {auth.user ? (
                                <Link
                                    href={dashboard()}
                                    className="inline-block rounded-sm border border-forja-primary px-5 py-1.5 text-sm leading-normal text-forja-text hover:bg-forja-primary/10"
                                >
                                    Dashboard
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href={login()}
                                        className="inline-block rounded-sm border border-transparent px-5 py-1.5 text-sm leading-normal text-forja-muted hover:text-forja-text"
                                    >
                                        Iniciar sesión
                                    </Link>
                                    {/* @chisel-registration */}
                                    <Link
                                        href={register()}
                                        className="inline-block rounded-sm bg-forja-primary px-5 py-1.5 text-sm font-medium leading-normal text-white hover:bg-forja-accent"
                                    >
                                        Registrarse
                                    </Link>
                                    {/* @end-chisel-registration */}
                                </>
                            )}
                        </div>
                    </nav>
                </header>

                <main className="flex flex-1 flex-col items-center justify-center text-center max-w-2xl">
                    <h1 className="text-4xl font-bold tracking-tight text-forja-text lg:text-5xl">
                        Forjá tu progreso, <span className="text-forja-primary">bloque a bloque</span>
                    </h1>
                    <p className="mt-4 text-lg text-forja-muted">
                        Rutinas generadas automáticamente según tu objetivo y nivel, con un motor de
                        progresión que ajusta tu entrenamiento según tu desempeño real — sin planillas,
                        sin adivinar cuándo subir peso en los ejercicios.
                    </p>

                    {!auth.user && (
                        <div className="mt-8 flex gap-4">
                            {/* @chisel-registration */}
                            <Link
                                href={register()}
                                className="rounded-sm bg-forja-primary px-8 py-3 text-base font-medium text-white hover:bg-forja-accent"
                            >
                                Empezar ahora
                            </Link>
                            {/* @end-chisel-registration */}
                            <Link
                                href={login()}
                                className="rounded-sm border border-forja-muted px-8 py-3 text-base font-medium text-forja-text hover:border-forja-text"
                            >
                                Ya tengo cuenta
                            </Link>
                        </div>
                    )}
                </main>
            </div>
        </>
    );
}