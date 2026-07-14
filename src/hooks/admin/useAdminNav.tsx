'use client';

import { usePathname, useRouter } from 'next/navigation';
import { Building2, Package, Shield } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/hooks/useAuth';
import { ADMIN_MODERATION_COPY } from '@/lib/business/adminModeration';

export type AdminNavItemId = 'comercios' | 'productos';

export function useAdminNav() {
    const router = useRouter();
    const pathname = usePathname();
    const { logout } = useAuth();

    const activeItem: AdminNavItemId =
        pathname.includes('/moderacion/productos') ? 'productos' : 'comercios';

    const menuItems = [
        {
            id: 'comercios' as const,
            label: ADMIN_MODERATION_COPY.nav.comercios,
            href: '/admin/moderacion/comercios',
            icon: <Building2 size={22} />,
        },
        {
            id: 'productos' as const,
            label: ADMIN_MODERATION_COPY.nav.productos,
            href: '/admin/moderacion/productos',
            icon: <Package size={22} />,
        },
    ];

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
        brandLabel: ADMIN_MODERATION_COPY.nav.title,
        brandIcon: <Shield size={22} />,
        navigate,
        handleLogout,
    };
}
