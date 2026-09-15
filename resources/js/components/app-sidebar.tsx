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

const adminNavItems: NavItem[] = [
    {
        title: 'Gestión de usuarios',
        href: '/admin/usuarios',
        icon: Users,
    },
    {
        title: 'Taxonomía de músculos',
        href: '/admin/taxonomia',
        icon: ListChecks,
    },
    {
        title: 'Patrones de movimiento',
        href: '/admin/patrones',
        icon: ListChecks,
    },
    {
        title: 'Equipo',
        href: '/admin/equipos',
        icon: ListChecks,
    },
    {
        title: 'Máquinas',
        href: '/admin/maquinas',
        icon: ListChecks,
    },
    { title: 'Parámetros del motor', 
        href: '/admin/parametros', 
        icon: ListChecks },
    { title: 'Auditoría de alertas', 
        href: '/admin/auditoria', 
        icon: ListChecks },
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
    const { auth } = usePage<{ auth: { user: { rol: string } } }>().props;
    const esAdmin = auth.user.rol === 'administrador_global';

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
    {!esAdmin && <NavMain items={mainNavItems} />}
    {esAdmin && <NavMain items={adminNavItems} />}
</SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}