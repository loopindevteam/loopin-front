'use client';

import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, LogOut } from 'lucide-react';
import { useAdminSidebar } from '@/components/layouts/admin/AdminSidebarContext';
import { useAdminNavContext } from '@/components/layouts/admin/AdminNavProvider';

export default function AdminSidebar() {
    const { isExpanded, toggleSidebar, setIsExpanded } = useAdminSidebar();
    const { menuItems, activeItem, brandLabel, brandIcon, navigate, handleLogout } =
        useAdminNavContext();

    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth < 768) {
                setIsExpanded(false);
            }
        };
        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [setIsExpanded]);

    return (
        <aside
            className={`${
                isExpanded ? 'w-80' : 'w-20'
            } fixed top-0 left-0 z-9901 hidden h-screen flex-col overflow-y-auto border-r border-gray-200 bg-[var(--violet)] shadow-lg transition-all duration-300 md:flex`}
        >
            <div className="flex items-center justify-between gap-2 border-b border-white/10 px-4 py-4">
                <div className="flex min-w-0 items-center gap-3 text-white">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
                        {brandIcon}
                    </span>
                    {isExpanded ? (
                        <div className="min-w-0">
                            <p className="truncate text-sm font-semibold">{brandLabel}</p>
                            <p className="truncate text-xs text-white/70">
                                Moderación
                            </p>
                        </div>
                    ) : null}
                </div>
                <button
                    type="button"
                    onClick={toggleSidebar}
                    className="rounded-lg p-2 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
                    aria-label={isExpanded ? 'Colapsar menú' : 'Expandir menú'}
                >
                    {isExpanded ? (
                        <ChevronLeft size={18} />
                    ) : (
                        <ChevronRight size={18} />
                    )}
                </button>
            </div>

            <nav className="flex flex-1 flex-col gap-1 p-3">
                {menuItems.map((item) => {
                    const isActive = activeItem === item.id;
                    return (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => navigate(item.id)}
                            className={`flex items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition-colors ${
                                isActive
                                    ? 'bg-white text-[var(--violet)]'
                                    : 'text-white/85 hover:bg-white/10'
                            }`}
                        >
                            <span className="shrink-0">{item.icon}</span>
                            {isExpanded ? <span>{item.label}</span> : null}
                        </button>
                    );
                })}
            </nav>

            <div className="border-t border-white/10 p-3">
                <button
                    type="button"
                    onClick={handleLogout}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-white/85 transition-colors hover:bg-red-500/20 ${
                        isExpanded ? '' : 'justify-center'
                    }`}
                >
                    <LogOut size={18} />
                    {isExpanded ? 'Cerrar sesión' : null}
                </button>
            </div>
        </aside>
    );
}
