'use client';

import type { ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
    Building2,
    CreditCard,
    LayoutDashboard,
    Package,
    RefreshCcw,
    Shield,
    ShoppingCart,
    Store,
    TrendingUp,
    Wrench,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/hooks/useAuth';
import { ADMIN_ANALYTICS_COPY } from '@/lib/business/adminAnalytics';
import { ADMIN_MODERATION_COPY } from '@/lib/business/adminModeration';

export type AdminNavGroup = 'dashboard' | 'billing' | 'moderacion';

export type AdminNavItemId =
    | 'dashboard'
    | 'compras'
    | 'canjes'
    | 'crecimiento'
    | 'operaciones'
    | 'billing-sucursales'
    | 'billing-suscripciones'
    | 'comercios'
    | 'productos';

export type AdminNavItem = {
    id: AdminNavItemId;
    label: string;
    href: string;
    icon: ReactNode;
    group: AdminNavGroup;
};

const GROUP_LABELS: Record<AdminNavGroup, string> = {
    dashboard: ADMIN_ANALYTICS_COPY.nav.groupDashboard,
    billing: ADMIN_ANALYTICS_COPY.nav.groupBilling,
    moderacion: ADMIN_ANALYTICS_COPY.nav.groupModeracion,
};

function resolveActiveItem(pathname: string): AdminNavItemId {
    if (pathname.includes('/admin/billing/suscripciones')) {
        return 'billing-suscripciones';
    }
    if (pathname.includes('/admin/billing/sucursales')) {
        return 'billing-sucursales';
    }
    if (pathname.includes('/admin/dashboard/compras')) return 'compras';
    if (pathname.includes('/admin/dashboard/canjes')) return 'canjes';
    if (pathname.includes('/admin/dashboard/crecimiento')) return 'crecimiento';
    if (pathname.includes('/admin/dashboard/operaciones')) return 'operaciones';
    if (pathname.includes('/admin/dashboard')) return 'dashboard';
    if (pathname.includes('/moderacion/productos')) return 'productos';
    if (pathname.includes('/moderacion/comercios')) return 'comercios';
    return 'dashboard';
}

export function useAdminNav() {
    const router = useRouter();
    const pathname = usePathname();
    const { logout } = useAuth();

    const menuItems: AdminNavItem[] = [
        {
            id: 'dashboard',
            label: ADMIN_ANALYTICS_COPY.nav.dashboard,
            href: '/admin/dashboard',
            icon: <LayoutDashboard size={22} />,
            group: 'dashboard',
        },
        {
            id: 'compras',
            label: ADMIN_ANALYTICS_COPY.nav.compras,
            href: '/admin/dashboard/compras',
            icon: <ShoppingCart size={22} />,
            group: 'dashboard',
        },
        {
            id: 'canjes',
            label: ADMIN_ANALYTICS_COPY.nav.canjes,
            href: '/admin/dashboard/canjes',
            icon: <RefreshCcw size={22} />,
            group: 'dashboard',
        },
        {
            id: 'crecimiento',
            label: ADMIN_ANALYTICS_COPY.nav.crecimiento,
            href: '/admin/dashboard/crecimiento',
            icon: <TrendingUp size={22} />,
            group: 'dashboard',
        },
        {
            id: 'operaciones',
            label: ADMIN_ANALYTICS_COPY.nav.operaciones,
            href: '/admin/dashboard/operaciones',
            icon: <Wrench size={22} />,
            group: 'dashboard',
        },
        {
            id: 'billing-sucursales',
            label: ADMIN_ANALYTICS_COPY.nav.billingSucursales,
            href: '/admin/billing/sucursales',
            icon: <Store size={22} />,
            group: 'billing',
        },
        {
            id: 'billing-suscripciones',
            label: ADMIN_ANALYTICS_COPY.nav.billingSuscripciones,
            href: '/admin/billing/suscripciones',
            icon: <CreditCard size={22} />,
            group: 'billing',
        },
        {
            id: 'comercios',
            label: ADMIN_MODERATION_COPY.nav.comercios,
            href: '/admin/moderacion/comercios',
            icon: <Building2 size={22} />,
            group: 'moderacion',
        },
        {
            id: 'productos',
            label: ADMIN_MODERATION_COPY.nav.productos,
            href: '/admin/moderacion/productos',
            icon: <Package size={22} />,
            group: 'moderacion',
        },
    ];

    const activeItem = resolveActiveItem(pathname);

    const navigate = (id: AdminNavItemId) => {
        const item = menuItems.find((entry) => entry.id === id);
        if (item) router.push(item.href);
    };

    const handleLogout = () => {
        const toastId = toast.loading('Cerrando sesión...');
        setTimeout(() => {
            toast.success('Cierre de sesión exitoso', { id: toastId });
            logout();
        }, 1300);
    };

    return {
        menuItems,
        activeItem,
        groupLabels: GROUP_LABELS,
        brandLabel: ADMIN_ANALYTICS_COPY.nav.title,
        brandSubtitle: ADMIN_ANALYTICS_COPY.nav.subtitle,
        brandIcon: <Shield size={22} />,
        navigate,
        handleLogout,
    };
}
