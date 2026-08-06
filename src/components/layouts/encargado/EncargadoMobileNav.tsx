'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ChevronDown, Gift, LogOut, Menu, Settings, ShoppingBag, X } from 'lucide-react';
import { SafeImage } from '@/components/ui/SafeImage';
import { IMAGE_SIZES } from '@/lib/next-image/imageSizes';
import MenuItem from '@/components/MenItem';
import { GlassmorphismButton } from '@/components/ui/buttons/ButtonGlass';
import { useEncargadoNavContext } from '@/components/layouts/encargado/EncargadoNavProvider';
import { SIDEBAR_PUBLICATION_CHIP } from '@/lib/business/accountStatus';
import { panelGlassBtnClass } from '@/lib/ui/panelChrome';

const MOBILE_NAV_BAR_HEIGHT = '3.5rem';
const STRIPS_TOP =
    'calc(var(--account-status-h, 0px) + var(--plan-banner-h, 0px))';

export default function EncargadoMobileNav() {
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);
    const {
        menuItems,
        activeItem,
        managerName,
        managerRoleLabel,
        restaurant,
        restaurantInitial,
        planName,
        publicationState,
        navigate,
        goToConfig,
        goToNewVenta,
        goToNewCanje,
        handleLogout,
        showConfigure,
    } = useEncargadoNavContext();

    const publicationChip = SIDEBAR_PUBLICATION_CHIP[publicationState];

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

    const handleLogoutClick = () => {
        setIsOpen(false);
        handleLogout();
    };

    const handleNewVenta = () => {
        setIsOpen(false);
        goToNewVenta();
    };

    const handleNewCanje = () => {
        setIsOpen(false);
        goToNewCanje();
    };

    return (
        <>
            {isOpen ? (
                <button
                    type="button"
                    aria-label="Cerrar menú"
                    className="md:hidden fixed inset-0 z-[9896] bg-black/50 border-0 p-0 cursor-default"
                    style={{
                        top: `calc(${STRIPS_TOP} + ${MOBILE_NAV_BAR_HEIGHT})`,
                    }}
                    onClick={() => setIsOpen(false)}
                />
            ) : null}

            <header
                className="md:hidden fixed left-0 right-0 z-[9898] border-b border-white/20 shadow-[var(--lp-shadow-md)]"
                style={{ top: STRIPS_TOP, background: "var(--lp-gradient-brand)" }}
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
                            <p className="truncate text-xs text-white/70">
                                {planName}
                                {publicationChip ? ` · ${publicationChip}` : ''}
                            </p>
                        </div>
                        <ChevronDown
                            className={`h-4 w-4 shrink-0 text-white/80 transition-transform duration-200 ${
                                isOpen ? 'rotate-180' : ''
                            }`}
                            aria-hidden
                        />
                    </button>

                    {showConfigure ? (
                        <button
                            type="button"
                            onClick={handleConfig}
                            className="shrink-0 rounded-lg p-2 text-white transition-colors hover:bg-white/10"
                            aria-label="Configuración"
                        >
                            <Settings className="h-5 w-5" />
                        </button>
                    ) : (
                        <span className="h-9 w-9 shrink-0" aria-hidden />
                    )}
                </div>

                <div
                    className={`overflow-hidden border-t border-white/10 transition-[max-height] duration-300 ease-in-out ${
                        isOpen
                            ? 'max-h-[calc(100dvh-var(--account-status-h,0px)-var(--plan-banner-h,0px)-3.5rem)]'
                            : 'max-h-0'
                    }`}
                    style={{ background: "var(--lp-gradient-brand)" }}
                >
                    <div className="max-h-[calc(100dvh-var(--account-status-h,0px)-var(--plan-banner-h,0px)-3.5rem)] overflow-y-auto px-4 pb-4 pt-3">
                        <div className="mb-4 rounded-xl border border-white/10 bg-white/10 p-3 text-sm text-white/80">
                            <p className="truncate">{restaurant.address}</p>
                            <p className="mt-1 text-xs text-white/60">
                                {managerRoleLabel}:{' '}
                                <span className="font-medium text-white">{managerName}</span>
                            </p>
                        </div>

                        <div className="mb-4 grid grid-cols-2 gap-3">
                            <GlassmorphismButton
                                label="Venta"
                                variant="info"
                                size="sm"
                                icon={<ShoppingBag size={18} />}
                                onClick={handleNewVenta}
                            />
                            <GlassmorphismButton
                                label="Canje"
                                variant="warning"
                                size="sm"
                                icon={<Gift size={18} />}
                                onClick={handleNewCanje}
                            />
                        </div>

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
                            className={`mt-4 w-full ${panelGlassBtnClass('danger')}`}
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
