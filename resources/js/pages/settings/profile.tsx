import { Form, Head, usePage } from '@inertiajs/react';
/* @chisel-email-verification */
import { Link } from '@inertiajs/react';
/* @end-chisel-email-verification */
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import DeleteUser from '@/components/delete-user';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { edit } from '@/routes/profile';
import type { Auth } from '@/types';
/* @chisel-email-verification */
import { send } from '@/routes/verification';
/* @end-chisel-email-verification */

type PageProps = {
    auth: Auth;
};

export default function Profile(
    /* @chisel-email-verification */
    {
        mustVerifyEmail,
        status,
    }: {
        mustVerifyEmail: boolean;
        status?: string;
    },
    /* @end-chisel-email-verification */
) {
    const { auth } = usePage<PageProps>().props;

    return (
        <>
            <Head title="Configuración del perfil" />

            <h1 className="sr-only">Configuración del perfil</h1>

            <div className="space-y-6">
                <Heading
                    variant="small"
                    title="Perfil"
                    description="Actualizá tu nombre y correo electrónico"
                />

                <Form
                    {...ProfileController.update.form()}
                    options={{
                        preserveScroll: true,
                    }}
                    className="space-y-6"
                >
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-2">
                                <Label htmlFor="name">Nombre</Label>

                                <Input
                                    id="name"
                                    className="mt-1 block w-full"
                                    defaultValue={auth.user.name}
                                    name="name"
                                    required
                                    autoComplete="name"
                                    placeholder="Nombre completo"
                                />

                                <InputError
                                    className="mt-2"
                                    message={errors.name}
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="email">Correo electrónico</Label>

                                <Input
                                    id="email"
                                    type="email"
                                    className="mt-1 block w-full"
                                    defaultValue={auth.user.email}
                                    name="email"
                                    required
                                    autoComplete="username"
                                    placeholder="Correo electrónico"
                                />

                                <InputError
                                    className="mt-2"
                                    message={errors.email}
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="edad">Edad</Label>
                                <Input
                                    id="edad"
                                    type="number"
                                    className="mt-1 block w-full"
                                    defaultValue={auth.user.perfil?.edad ?? ''}
                                    name="edad"
                                />
                                <InputError className="mt-2" message={errors.edad} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="sexo">Sexo</Label>
                                <select
                                    id="sexo"
                                    name="sexo"
                                    defaultValue={auth.user.perfil?.sexo ?? ''}
                                    className="mt-1 block w-full rounded-md border border-forja-muted bg-forja-card text-forja-text p-2"
                                >
                                    <option value="">Seleccionar...</option>
                                    <option value="femenino">Femenino</option>
                                    <option value="masculino">Masculino</option>
                                    <option value="prefiero_no_decir">Prefiero no decir</option>
                                </select>
                                <InputError className="mt-2" message={errors.sexo} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="peso">Peso (kg)</Label>
                                <Input
                                    id="peso"
                                    type="number"
                                    step="0.1"
                                    className="mt-1 block w-full"
                                    defaultValue={auth.user.perfil?.peso ?? ''}
                                    name="peso"
                                />
                                <InputError className="mt-2" message={errors.peso} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="altura">Altura (cm)</Label>
                                <Input
                                    id="altura"
                                    type="number"
                                    step="0.1"
                                    className="mt-1 block w-full"
                                    defaultValue={auth.user.perfil?.altura ?? ''}
                                    name="altura"
                                />
                                <InputError className="mt-2" message={errors.altura} />
                            </div>

                            {/* @chisel-email-verification */}
                            {mustVerifyEmail &&
                                auth.user.email_verified_at === null && (
                                    <div>
                                        <p className="text-forja-muted -mt-4 text-sm">
                                            Tu correo electrónico no está verificado.{' '}
                                            <Link
                                                href={send()}
                                                as="button"
                                                className="text-forja-text underline decoration-forja-muted underline-offset-4 transition-colors duration-300 ease-out hover:decoration-forja-primary"
                                            >
                                                Hacé clic acá para reenviar el
                                                correo de verificación.
                                            </Link>
                                        </p>

                                        {status ===
                                            'verification-link-sent' && (
                                            <div className="mt-2 text-sm font-medium text-forja-success">
                                                Se envió un nuevo enlace de
                                                verificación a tu correo electrónico.
                                            </div>
                                        )}
                                    </div>
                                )}
                            {/* @end-chisel-email-verification */}

                            <div className="flex items-center gap-4">
                                <Button
                                    disabled={processing}
                                    data-test="update-profile-button"
                                >
                                    Guardar
                                </Button>
                            </div>
                        </>
                    )}
                </Form>
            </div>

            <DeleteUser />
        </>
    );
}

Profile.layout = {
    breadcrumbs: [
        {
            title: 'Configuración del perfil',
            href: edit(),
        },
    ],
};