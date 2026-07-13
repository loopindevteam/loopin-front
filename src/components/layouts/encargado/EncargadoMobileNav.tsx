'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ChevronDown, LogOut, Menu, Plus, Settings, X } from 'lucide-react';
import { SafeImage } from '@/components/ui/SafeImage';
import { IMAGE_SIZES } from '@/lib/next-image/imageSizes';
import { GlassmorphismButton } from '@/components/ui/buttons/ButtonGlass';
import MenuItem from '@/components/MenItem';
import { useEncargadoNavContext } from '@/components/layouts/encargado/EncargadoNavProvider';

const MOBILE_NAV_BAR_HEIGHT = '3.5rem';

export default function EncargadoMobileNav() {
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);
    const {
        menuItems,
        activeItem,
        managerName,
        restaurant,
        restaurantInitial,
        planName,
        navigate,
        goToConfig,
        goToNewVenta,
        goToNewCanje,
        handleLogout,
    } = useEncargadoNavContext();

    useEffect(() => {
        const root = document.documentElement;
        const media = window.matchMedia('(min-width: 768px)');

        const syncNavHeight = () => {
            root.style.setProperty(
                '--encargado-mobile-nav-h',
                media.matches ? '0px' : MOBILE_NAV_BAR_HEIGHT
            );
        };

        syncNavHeight();
        media.addEventListener('change', syncNavHeight);

        return () => {
            media.removeEventListener('change', syncNavHeight);
            root.style.setProperty('--encargado-mobile-nav-h', '0px');
        };
    }, []);

    useEffect(() => {
        setIsOpen(false);
    }, [pathname]);

    useEffect(() => {
        if (!isOpen) return;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [isOpen]);

    const handleNavigate = (id: string) => {
        setIsOpen(false);
        navigate(id);
    };

    const handleConfig = () => {
        setIsOpen(false);
        goToConfig();
    };

    const handleNewVenta = () => {
        setIsOpen(false);
        goToNewVenta();
    };

    const handleNewCanje = () => {
        setIsOpen(false);
        goToNewCanje();
    };

    const handleLogoutClick = () => {
        setIsOpen(false);
        handleLogout();
    };

    return (
        <>
            {isOpen ? (
                <button
                    type="button"
                    aria-label="Cerrar menú"
                    className="md:hidden fixed inset-0 z-[9896] bg-black/50 border-0 p-0 cursor-default"
                    style={{
                        top: `calc(var(--plan-banner-h, 0px) + ${MOBILE_NAV_BAR_HEIGHT})`,
                    }}
                    onClick={() => setIsOpen(false)}
                />
            ) : null}

            <header
                className="md:hidden fixed left-0 right-0 z-[9898] bg-[var(--violet)] border-b border-white/20 shadow-lg"
                style={{ top: 'var(--plan-banner-h, 0px)' }}
            >
                <div className="flex h-14 items-center gap-3 px-4">
                    <button
                        type="button"
                        onClick={() => setIsOpen((open) => !open)}
                        className="shrink-0 rounded-lg p-2 text-white transition-colors hover:bg-white/10"
                        aria-label={isOpen ? 'Cerrar menú' : 'Abrir menú'}
                        aria-expanded={isOpen}
                    >
                        {isOpen ? (
                            <X className="h-6 w-6" />
                        ) : (
                            <Menu className="h-6 w-6" />
                        )}
                    </button>

                    <button
                        type="button"
                        onClick={() => setIsOpen((open) => !open)}
                        className="flex min-w-0 flex-1 items-center justify-center gap-2 border-0 bg-transparent p-0 text-left"
                        aria-label="Abrir menú de navegación"
                    >
                        <div className="h-8 w-8 shrink-0 overflow-hidden rounded-full bg-white shadow-sm">
                            {restaurant.logo ? (
                                <SafeImage
                                    src={restaurant.logo}
                                    alt={restaurant.name}
                                    width={32}
                                    height={32}
                                    sizes={IMAGE_SIZES.sidebarAvatar}
                                    fallbackText={restaurantInitial}
                                />
                            ) : (
                                <span className="flex h-full w-full items-center justify-center text-sm font-bold text-[var(--violet)]">
                                    {restaurantInitial}
                                </span>
                            )}
                        </div>
                        <div className="min-w-0 text-center">
                            <p className="truncate text-sm font-semibold text-white">
                                {restaurant.name}
                            </p>
                            <p className="truncate text-xs text-white/70">{planName}</p>
                        </div>
                        <ChevronDown
                            className={`h-4 w-4 shrink-0 text-white/80 transition-transform duration-200 ${
                                isOpen ? 'rotate-180' : ''
                            }`}
                            aria-hidden
                        />
                    </button>

                    <button
                        type="button"
                        onClick={handleConfig}
                        className="shrink-0 rounded-lg p-2 text-white transition-colors hover:bg-white/10"
                        aria-label="Configuración"
                    >
                        <Settings className="h-5 w-5" />
                    </button>
                </div>

                <div
                    className={`overflow-hidden border-t border-white/10 bg-[var(--violet)] transition-[max-height] duration-300 ease-in-out ${
                        isOpen ? 'max-h-[calc(100dvh-var(--plan-banner-h,0px)-3.5rem)]' : 'max-h-0'
                    }`}
                >
                    <div className="max-h-[calc(100dvh-var(--plan-banner-h,0px)-3.5rem)] overflow-y-auto px-4 pb-4 pt-3">
                        <div className="mb-4 rounded-xl border border-white/10 bg-white/10 p-3 text-sm text-white/80">
                            <p className="truncate">{restaurant.address}</p>
                            <p className="mt-1 text-xs text-white/60">
                                Encargado:{' '}
                                <span className="font-medium text-white">{managerName}</span>
                            </p>
                        </div>

                        <div className="mb-4 grid grid-cols-2 gap-3">
                            <GlassmorphismButton
                                label="Venta"
                                variant="info"
                                icon={<Plus size={18} strokeWidth={2.5} />}
                                onClick={handleNewVenta}
                            />
                            <GlassmorphismButton
                                label="Canje"
                                variant="warning"
                                icon={<Plus size={18} strokeWidth={2.5} />}
                                onClick={handleNewCanje}
                            />
                        </div>

                        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-white/60">
                            Panel de control
                        </p>
                        <ul className="space-y-2">
                            {menuItems.map((item) => (
                                <li key={item.id}>
                                    <MenuItem
                                        item={item}
                                        isActive={activeItem === item.id}
                                        onClick={handleNavigate}
                                        isExpanded
                                    />
                                </li>
                            ))}
                        </ul>

                        <button
                            type="button"
                            onClick={handleLogoutClick}
                            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-red-300/20 bg-red-500/20 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-red-500/30"
                        >
                            <LogOut size={16} />
                            Cerrar sesión
                        </button>
                    </div>
                </div>
            </header>
        </>
    );
}
