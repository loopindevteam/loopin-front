'use client';

import {
    AdminSidebarProvider,
    useAdminSidebar,
} from '@/components/layouts/admin/AdminSidebarContext';
import AdminSidebar from '@/components/layouts/admin/AdminSidebar';
import AdminMobileNav from '@/components/layouts/admin/AdminMobileNav';
import { AdminNavProvider } from '@/components/layouts/admin/AdminNavProvider';

function AdminMain({ children }: { children: React.ReactNode }) {
    const { isExpanded } = useAdminSidebar();
    return (
        <main
            className={`flex min-h-dvh w-full min-w-0 flex-col overflow-x-hidden bg-[var(--violet-50)] pt-[calc(var(--admin-mobile-nav-h,0px)+var(--encargado-gutter,1rem))] transition-[padding-left] duration-300 ${
                isExpanded ? 'md:pl-80' : 'md:pl-20'
            }`}
        >
            <div className="flex min-h-0 w-full min-w-0 flex-1 flex-col px-[var(--encargado-gutter)] pb-[var(--encargado-gutter)]">
                {children}
            </div>
        </main>
    );
}

export default function AdminLayoutShell({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <AdminSidebarProvider>
            <AdminNavProvider>
                <AdminMobileNav />
                <AdminSidebar />
                <AdminMain>{children}</AdminMain>
            </AdminNavProvider>
        </AdminSidebarProvider>
    );
}
