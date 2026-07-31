"use client";
import React, { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    Users,
    ShoppingBag,
    Gift,
    Settings,
    LogOut,
    ChefHat,
    ChevronLeft,
    ChevronRight,
    MapPin,
    Ticket,
    X,
} from 'lucide-react';
import MenuItem, { type MenuItemData } from './MenItem';
import { useRouter } from 'next/navigation';
import { useSidebar } from '@/context/SideBarContext';
import { GlassmorphismButton } from './ui/buttons/ButtonGlass';
import { useAuth } from '@/hooks/useAuth';
import { useClientes } from '@/hooks/useClientes';
import { useProductos } from '@/hooks/useProductos';
import { useUserProfile } from '@/hooks/userProfile';
import { useComercioData } from '@/hooks/useComercioEncargado';
import { useVentas } from '@/hooks/useVentas';
import { useCanjes } from '@/hooks/useCanjes';
import toast from 'react-hot-toast';
import { SafeImage } from './ui/SafeImage';

/** Badge dinámico: "…" mientras carga; número cuando hay data (incluye 0). */
function countBadge(
    loading: boolean,
    total: number,
    badgeColor?: string
): Pick<MenuItemData, 'badge' | 'badgeLoading' | 'badgeColor'> {
    if (loading) {
        return { badgeLoading: true, badgeColor };
    }
    return { badge: total, badgeColor };
}

const ManagerSidebar = () => {
    const router = useRouter();
    const pathname = usePathname();
    const { logout } = useAuth();

    const { nombreCompleto, isLoading: profileLoading } = useUserProfile();
    const { comercioData, loading: comercioDataLoading } = useComercioData();

    // Dinámico: placeholders cortos, sin bloquear el shell estático
    const managerName =
        profileLoading && !nombreCompleto.trim()
            ? "…"
            : nombreCompleto.trim() || "Usuario";

    const restaurantName =
        comercioDataLoading && !comercioData
            ? "…"
            : comercioData
              ? (comercioData.suc_nom?.trim() || "Sin nombre")
              : "No disponible";

    const restaurantAddress =
        comercioDataLoading && !comercioData
            ? "…"
            : comercioData
              ? (comercioData.suc_dir?.trim() || "Sin dirección")
              : "No disponible";

    const restaurantInitial =
        restaurantName === "…" ? "?" : (restaurantName || "?").slice(0, 1);
    const { isExpanded, toggleSidebar, setIsExpanded } = useSidebar();

    // Cerrar sidebar por defecto en mobile
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth < 768) {
                setIsExpanded(false);
            }
        };
        
        // Verificar al montar
        handleResize();
        
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [setIsExpanded]);

    // Función para obtener el item activo basado en la ruta
    const getActiveItemFromPath = (path: string) => {
        if (path === '/res' || path === '/res/dashboard') return 'dashboard';
        if (path.startsWith('/res/ventas')) return 'ventas';
        if (path.startsWith('/res/codigos')) return 'codigos';
        if (path.startsWith('/res/canjes')) return 'canjes';
        if (path.startsWith('/res/productos')) return 'productos';
        if (path.startsWith('/res/clientes')) return 'clientes';
        if (path.startsWith('/res/reportes')) return 'reportes';
        if (path.startsWith('/res/configuracion')) return 'configuracion';
        return 'dashboard';
    };

    const activeItem = getActiveItemFromPath(pathname);

    const { clientesTotales, tableConfig: clientesTable } = useClientes({
        initialPageSize: 15,
    });
    const { productosTotales, tableConfig: productosTable } = useProductos({
        mode: 'sucursal',
    });
    const { comprasTotales, loading: ventasLoading } = useVentas();
    const { canjesTotales, loading: canjesLoading } = useCanjes({
        tipoVista: 'encargado',
    });

    const clientesLoading = clientesTable.loading;
    const productosLoading = productosTable.loading;

    const restaurant = {
        name: restaurantName,
        logo: comercioData?.suc_url_foto,
        address: restaurantAddress,
        category: "Comercio argentino",
    };

    // Shell estático (labels/rutas/acciones) + slots dinámicos (badges)
    const menuItems: MenuItemData[] = [
        {
            id: "dashboard",
            label: "Dashboard",
            icon: <LayoutDashboard size={22} />,
            description: "Vista general del comercio",
        },
        {
            id: "ventas",
            label: "Ventas",
            icon: <ShoppingBag size={22} />,
            description: "Registro de compras y ventas",
            ...countBadge(ventasLoading, comprasTotales),
        },
        {
            id: "codigos",
            label: "Cupones",
            icon: <Ticket size={22} />,
            description: "Cupones promocionales",
        },
        {
            id: "canjes",
            label: "Canjes",
            icon: <Gift size={22} />,
            description: "Confirmar canjes de puntos",
            ...countBadge(canjesLoading, canjesTotales, "bg-[var(--rose)]"),
        },
        {
            id: "productos",
            label: "Productos",
            icon: <ChefHat size={22} />,
            description: "Gestión del menú y productos",
            ...countBadge(productosLoading, productosTotales),
        },
        {
            id: "clientes",
            label: "Clientes",
            icon: <Users size={22} />,
            description: "Gestión de clientes adheridos",
            ...countBadge(clientesLoading, clientesTotales),
        },
    ];

    const goToPage = (id: string) => () => {
        router.push(`/res/${id}`);
    }

    const handleLogout = () => {
        const toastId = toast.loading("Cerrando sesión...");
        setTimeout(() => {
            toast.success("Cierre de sesión exitoso", { id: toastId });
            logout();
        }, 1300);
    }

    // Función dummy para el onClick del MenuItem (ya no necesaria)
    const handleMenuClick = () => { };

    return (
        <>
            {/* Overlay para mobile */}
            {isExpanded && (
                <div
                    className="fixed inset-0 bg-black/50 z-[9899] md:hidden transition-opacity duration-300"
                    onClick={toggleSidebar}
                />
            )}
            <aside
                className={`${isExpanded ? "w-80 translate-x-0" : "w-20 -translate-x-full md:translate-x-0"
                    } fixed top-0 left-0 z-9900 h-screen bg-[var(--violet)] border-r border-gray-200 flex flex-col shadow-lg transition-all duration-300 overflow-y-auto`}
            >
            {/* Header del Restaurante */}
            <div
                className={`${isExpanded ? "p-6" : "p-3"} border-b border-white/20`}
            >
                {isExpanded ? (
                    <>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-2xl shadow-md backdrop-blur-sm flex-shrink-0 overflow-hidden">
                                {restaurant.logo ? (
                                    <SafeImage
                                        src={restaurant.logo}
                                        alt={restaurant.name}
                                        width={64}
                                        height={64}
                                        fallbackText={restaurantInitial}
                                    />
                                ) : (
                                    <span className="text-[var(--violet)] font-bold">
                                        {restaurantInitial}
                                    </span>
                                )}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-white/80 text-sm">Panel de</p>
                                <h2 className="text-white text-xl font-bold truncate">
                                    {restaurant.name}
                                </h2>
                                <div className="flex items-center space-x-1 text-sm text-white/60">
                                    <span>•</span>
                                    <span>{restaurant.category}</span>
                                </div>
                            </div>
                            <button
                                onClick={toggleSidebar}
                                className="p-2 rounded-lg text-white/80 hover:bg-white/10 hover:text-white transition-colors flex-shrink-0 md:block hidden"
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </button>
                            <button
                                onClick={toggleSidebar}
                                className="p-2 rounded-lg text-white/80 hover:bg-white/10 hover:text-white transition-colors flex-shrink-0 md:hidden"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        <div className="space-y-3">
                            <div className="bg-white/10 rounded-xl p-3 backdrop-blur-sm border border-white/10">
                                <div className="flex items-center space-x-2 text-sm text-white/80 mb-2">
                                    <MapPin className="w-4 h-4 shrink-0" />
                                    <span className="truncate">
                                        {restaurant.address}
                                    </span>
                                </div>
                                <div className="text-xs text-white/60">
                                    Encargado:{" "}
                                    <span className="font-medium text-white">
                                        {managerName}
                                    </span>
                                </div>
                            </div>
                            {/* Acciones estáticas: siempre disponibles */}
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    className="flex items-center gap-2 px-3 py-2 bg-white/10 rounded-lg text-white text-sm hover:bg-white/20 transition-all duration-200 backdrop-blur-sm border border-white/10"
                                    onClick={() => router.push("/res/config")}
                                >
                                    <Settings size={16} />
                                    Configurar
                                </button>
                                <button
                                    type="button"
                                    className="flex items-center gap-2 px-3 py-2 bg-red-500/20 rounded-lg text-white text-sm hover:bg-red-500/30 transition-all duration-200 backdrop-blur-sm border border-red-300/20"
                                    onClick={handleLogout}
                                >
                                    <LogOut size={16} />
                                    Salir
                                </button>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="flex flex-col items-center space-y-3">
                        <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-lg shadow-md backdrop-blur-sm overflow-hidden">
                            {restaurant.logo ? (
                                <SafeImage
                                    src={restaurant.logo}
                                    alt={restaurant.name}
                                    width={64}
                                    height={64}
                                    fallbackText={restaurantInitial}
                                />
                            ) : (
                                <span className="text-[var(--violet)] font-bold text-sm">
                                    {restaurantInitial}
                                </span>
                            )}
                        </div>
                        <button
                            onClick={toggleSidebar}
                            className="hidden md:flex p-2 rounded-lg text-white/80 hover:bg-white/10 hover:text-white transition-colors w-10 h-10 items-center justify-center"
                        >
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                )}
            </div>

            {/* Acciones rápidas: expanded (label+icon) y collapsed (solo icono) */}
            {isExpanded ? (
                <div className="p-6 border-b border-white/20">
                    <div className="grid grid-cols-2 gap-3">
                        <GlassmorphismButton
                            label="Venta"
                            variant="info"
                            icon={<ShoppingBag size={18} />}
                            onClick={() => router.push("/res/ventas?modal=nueva-venta")}
                        />
                        <GlassmorphismButton
                            label="Canje"
                            variant="warning"
                            icon={<Gift size={18} />}
                            onClick={() => router.push("/res/canjes?modal=nuevo-canje")}
                        />
                    </div>
                </div>
            ) : (
                <div className="flex flex-col items-center gap-2 border-b border-white/20 py-3">
                    <button
                        type="button"
                        title="Nueva venta"
                        aria-label="Nueva venta"
                        onClick={() => router.push("/res/ventas?modal=nueva-venta")}
                        className="flex h-10 w-10 items-center justify-center rounded-lg border border-blue-300/20 bg-blue-500/20 text-blue-100 transition-all duration-200 hover:scale-105 hover:bg-blue-500/30"
                    >
                        <ShoppingBag size={20} />
                    </button>
                    <button
                        type="button"
                        title="Nuevo canje"
                        aria-label="Nuevo canje"
                        onClick={() => router.push("/res/canjes?modal=nuevo-canje")}
                        className="flex h-10 w-10 items-center justify-center rounded-lg border border-orange-300/20 bg-orange-500/20 text-orange-100 transition-all duration-200 hover:scale-105 hover:bg-orange-500/30"
                    >
                        <Gift size={20} />
                    </button>
                </div>
            )}

            {/* Navegación principal */}
            <nav className={`flex-1 ${isExpanded ? "p-6" : "p-3"}`}>
                {isExpanded && (
                    <h2 className="text-white/70 text-xs uppercase tracking-wider font-semibold mb-4">
                        Panel de Control
                    </h2>
                )}
                <ul className="space-y-2">
                    {menuItems.map((item) => (
                        <li key={item.id} onClick={goToPage(item.id)}>
                            <MenuItem
                                item={item}
                                isActive={activeItem === item.id}
                                onClick={handleMenuClick}
                                isExpanded={isExpanded}
                            />
                        </li>
                    ))}
                </ul>
            </nav>

        </aside>
        </>
    );
};

export default ManagerSidebar;