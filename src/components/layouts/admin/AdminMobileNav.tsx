'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { LogOut, Menu, X } from 'lucide-react';
import { useAdminNavContext } from '@/components/layouts/admin/AdminNavProvider';

const MOBILE_NAV_BAR_HEIGHT = '3.5rem';

export default function AdminMobileNav() {
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);
    const { menuItems, activeItem, brandLabel, navigate, handleLogout } =
        useAdminNavContext();

    useEffect(() => {
        const root = document.documentElement;
        const media = window.matchMedia('(min-width: 768px)');
        const sync = () => {
            root.style.setProperty(
                '--admin-mobile-nav-h',
                media.matches ? '0px' : MOBILE_NAV_BAR_HEIGHT
            );
        };
        sync();
        media.addEventListener('change', sync);
        return () => {
            media.removeEventListener('change', sync);
            root.style.setProperty('--admin-mobile-nav-h', '0px');
        };
    }, []);

    useEffect(() => {
        setIsOpen(false);
    }, [pathname]);

    return (
        <>
            {isOpen ? (
                <button
                    type="button"
                    aria-label="Cerrar menú"
                    className="fixed inset-0 z-[9896] bg-black/50 border-0 p-0 md:hidden"
                    style={{ top: MOBILE_NAV_BAR_HEIGHT }}
                    onClick={() => setIsOpen(false)}
                />
            ) : null}

            <header
                className="fixed left-0 right-0 top-0 z-[9898] border-b border-white/20 shadow-[var(--lp-shadow-md)] md:hidden"
                style={{ background: "var(--lp-gradient-brand)" }}
            >
                <div className="flex h-14 items-center gap-3 px-4">
                    <button
                        type="button"
                        onClick={() => setIsOpen((open) => !open)}
                        className="rounded-lg p-2 text-white hover:bg-white/10"
                        aria-label={isOpen ? 'Cerrar menú' : 'Abrir menú'}
                    >
                        {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                    </button>
                    <p className="flex-1 text-center text-sm font-semibold text-white">
                        {brandLabel}
                    </p>
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="rounded-lg p-2 text-white hover:bg-white/10"
                        aria-label="Cerrar sesión"
                    >
                        <LogOut className="h-5 w-5" />
                    </button>
                </div>

                <div
                    className={`overflow-hidden border-t border-white/10 transition-[max-height] duration-300 ${
                        isOpen ? 'max-h-[70dvh]' : 'max-h-0'
                    }`}
                    style={{ background: "var(--lp-gradient-brand)" }}
                >
                    <ul className="space-y-2 px-4 py-3">
                        {menuItems.map((item) => (
                            <li key={item.id}>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsOpen(false);
                                        navigate(item.id);
                                    }}
                                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium ${
                                        activeItem === item.id
                                            ? 'bg-white text-[var(--violet)]'
                                            : 'bg-white/10 text-white'
                                    }`}
                                >
                                    {item.icon}
                                    {item.label}
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            </header>
        </>
    );
}
