import { Link, usePage } from '@inertiajs/react';
import { BookOpen, FolderGit2, LayoutGrid, Dumbbell, ClipboardList, ListChecks, Users, Shirt } from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import type { NavItem } from '@/types';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
        icon: LayoutGrid,
    },
    {
        title: 'Mi rutina',
        href: '/rutina',
        icon: Dumbbell,
    },
    {
        title: 'Configurar rutina',
        href: '/rutina/configurar',
        icon: ClipboardList,
    },
    {
        title: 'Catálogo de ejercicios',
        href: '/ejercicios',
        icon: ListChecks,
    },
    {
        title: 'Historial',
        href: '/historial',
        icon: ClipboardList,
    },
];

const footerNavItems: NavItem[] = [
    {
        title: 'Repository',
        href: 'https://github.com/laravel/react-starter-kit',
        icon: FolderGit2,
    },
    {
        title: 'Documentation',
        href: 'https://laravel.com/docs/starter-kits#react',
        icon: BookOpen,
    },
];

export function AppSidebar() {
    const { auth } = usePage<{
        auth: {
            user: {
                rol: string;
                es_sub_administrador: boolean;
                permisos_indexados?: Record<string, { ver: boolean; editar: boolean }> | null;
            };
        };
    }>().props;

    const esAdminGlobal = auth.user.rol === 'administrador_global';
    const esSubAdmin = auth.user.es_sub_administrador;
    const esAdminOSubAdmin = esAdminGlobal || esSubAdmin;

    const puedeVer = (modulo: string) => {
        if (esAdminGlobal) return true;
        return auth.user.permisos_indexados?.[modulo]?.ver ?? false;
    };

    const adminNavItemsFiltrados: NavItem[] = [
        puedeVer('usuarios') && { title: 'Gestión de usuarios', href: '/admin/usuarios', icon: Users },
        puedeVer('catalogo') && { title: 'Taxonomía de músculos', href: '/admin/taxonomia', icon: ListChecks },
        puedeVer('catalogo') && { title: 'Patrones de movimiento', href: '/admin/patrones', icon: ListChecks },
        puedeVer('catalogo') && { title: 'Equipo', href: '/admin/equipos', icon: ListChecks },
        puedeVer('catalogo') && { title: 'Máquinas', href: '/admin/maquinas', icon: ListChecks },
        puedeVer('parametros_auditoria') && { title: 'Parámetros del motor', href: '/admin/parametros', icon: ListChecks },
        puedeVer('parametros_auditoria') && { title: 'Auditoría de alertas', href: '/admin/auditoria', icon: ListChecks },
        puedeVer('roles') && { title: 'Roles y permisos', href: '/admin/roles', icon: Users },
        esAdminGlobal && { title: 'Historial de cambios', href: '/admin/historial', icon: ClipboardList },
    ].filter(Boolean) as NavItem[];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                {!esAdminOSubAdmin && <NavMain items={mainNavItems} />}
                {esAdminOSubAdmin && <NavMain items={adminNavItemsFiltrados} />}
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}