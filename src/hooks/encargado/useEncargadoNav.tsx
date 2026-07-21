'use client';

import { usePathname, useRouter } from 'next/navigation';
import {
    LayoutDashboard,
    Users,
    ShoppingBag,
    Gift,
    ChefHat,
    Ticket,
    CreditCard,
    UserPlus,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/hooks/useAuth';
import { useEncargadoCapabilities } from '@/hooks/auth/useEncargadoCapabilities';
import { useClientes } from '@/hooks/useClientes';
import { useCachedQueryPaginationTotal } from '@/hooks/business/useCachedQueryPaginationTotal';
import { encargadoQueryKeys } from '@/lib/react-query/encargadoQueryKeys';
import { useUserProfile } from '@/hooks/userProfile';
import { useComercioData } from '@/hooks/useComercioEncargado';
import { useCanjes } from '@/hooks/useCanjes';
import { usePlanEcosystem } from '@/components/business/plan';
import { usePlanLimitGate } from '@/hooks/business/usePlanLimitGate';
import { useAccountStatusStrip } from '@/hooks/business/useAccountStatusStrip';
import { getEncargadoActiveItemFromPath } from '@/utils/imageUrl';
import type { EncargadoMenuItem } from '@/types/menu';
import { useUnsavedEditLeave } from '@/context/UnsavedEditGuardContext';

export function useEncargadoNav() {
    const router = useRouter();
    const pathname = usePathname();
    const { logout } = useAuth();
    const { requestLeave } = useUnsavedEditLeave();

    const { nombreCompleto, isLoading: profileLoading } = useUserProfile();
    const { comercioData, loading: comercioDataLoading } = useComercioData();
    const { commerceState } = useAccountStatusStrip();

    const managerName =
        profileLoading && !nombreCompleto.trim()
            ? 'Cargando...'
            : nombreCompleto.trim() || 'Usuario';

    const restaurantName =
        comercioDataLoading && !comercioData
            ? 'Cargando comercio...'
            : comercioData
              ? (comercioData.suc_nom?.trim() || 'Sin nombre')
              : 'No disponible';

    const restaurantAddress =
        comercioDataLoading && !comercioData
            ? 'Cargando dirección...'
            : comercioData
              ? (comercioData.suc_dir?.trim() || 'Sin dirección')
              : 'No disponible';

    const restaurantInitial = (restaurantName || '?').slice(0, 1);

    const { clientesTotales } = useClientes({ initialLimite: 15 });
    const productosTotales =
        useCachedQueryPaginationTotal(encargadoQueryKeys.productosSucursal) ?? 0;
    const comprasTotales =
        useCachedQueryPaginationTotal(encargadoQueryKeys.comprasHistorial) ?? 0;
    const { canjesTotales } = useCanjes({ tipoVista: 'encargado' });

    const { context } = usePlanEcosystem();
    const ventaLimitGate = usePlanLimitGate('compras_mes_max');
    const { canManageStaff, canManageBilling, canManageBusiness } = useEncargadoCapabilities();
    const planName = context?.planName ?? 'Plan';
    const activeItem = getEncargadoActiveItemFromPath(pathname);

    const restaurant = {
        name: restaurantName,
        logo: comercioData?.suc_url_foto,
        address: restaurantAddress,
    };

    const menuItems: EncargadoMenuItem[] = [
        {
            id: 'dashboard',
            label: 'Dashboard',
            icon: <LayoutDashboard size={22} />,
            description: 'Vista general del restaurante',
        },
        {
            id: 'ventas',
            label: 'Ventas',
            icon: <ShoppingBag size={22} />,
            description: 'Registro de ventas',
            badge: comprasTotales,
        },
        {
            id: 'codigos',
            label: 'Cupones',
            icon: <Ticket size={22} />,
            description: 'Cupones promocionales',
        },
        {
            id: 'canjes',
            label: 'Canjes',
            icon: <Gift size={22} />,
            description: 'Confirmar canjes de puntos',
            badge: canjesTotales,
            badgeColor: 'bg-[var(--rose)]',
        },
        {
            id: 'productos',
            label: 'Productos',
            icon: <ChefHat size={22} />,
            description: 'Gestión del menú y productos',
            badge: productosTotales,
        },
        {
            id: 'clientes',
            label: 'Clientes',
            icon: <Users size={22} />,
            description: 'Gestión de clientes adheridos',
            badge: clientesTotales,
        },
        ...(canManageStaff
            ? [
                  {
                      id: 'equipo',
                      label: 'Equipo',
                      icon: <UserPlus size={22} />,
                      description: 'Usuarios del comercio',
                  } satisfies EncargadoMenuItem,
              ]
            : []),
        ...(canManageBilling
            ? [
                  {
                      id: 'plan',
                      label: 'Planes',
                      icon: <CreditCard size={22} />,
                      description: 'Plan y suscripción del comercio',
                  } satisfies EncargadoMenuItem,
              ]
            : []),
    ];

    const navigate = (id: string) => {
        requestLeave(() => {
            router.push(`/res/${id}`);
        });
    };

    const goToConfig = () => {
        requestLeave(() => {
            router.push('/res/config');
        });
    };

    const goToNewVenta = () => {
        if (!ventaLimitGate.canProceed) {
            toast.error(
                ventaLimitGate.reason ??
                    'Alcanzaste el límite de ventas de tu plan.'
            );
            return;
        }
        requestLeave(() => {
            router.push('/res/ventas?modal=nueva-venta');
        });
    };

    const goToNewCanje = () => {
        requestLeave(() => {
            router.push('/res/canjes?modal=nuevo-canje');
        });
    };

    const handleLogout = () => {
        requestLeave(() => {
            const toastId = toast.loading('Cerrando sesión...');
            setTimeout(() => {
                toast.success('Cierre de sesión exitoso', { id: toastId });
                logout();
            }, 1300);
        });
    };

    return {
        menuItems,
        activeItem,
        managerName,
        restaurant,
        restaurantInitial,
        planName,
        publicationState: commerceState,
        navigate,
        goToConfig,
        goToNewVenta,
        goToNewCanje,
        handleLogout,
        showConfigure: canManageBusiness,
    };
}
