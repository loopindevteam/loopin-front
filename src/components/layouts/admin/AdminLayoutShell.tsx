'use client';

import {
    AdminSidebarProvider,
    useAdminSidebar,
} from '@/components/layouts/admin/AdminSidebarContext';
import AdminSidebar from '@/components/layouts/admin/AdminSidebar';
import AdminMobileNav from '@/components/layouts/admin/AdminMobileNav';
import { AdminNavProvider } from '@/components/layouts/admin/AdminNavProvider';
import TermsAcceptanceGate from '@/components/business/terminos/TermsAcceptanceGate';
import {
    PANEL_LAYOUT_CONTENT_CLASS,
    PANEL_LAYOUT_MAIN_CLASS,
} from '@/components/layouts/EncargadoLayout';

function AdminMain({ children }: { children: React.ReactNode }) {
    const { isExpanded } = useAdminSidebar();
    return (
        <main
            className={`${PANEL_LAYOUT_MAIN_CLASS} pt-[calc(var(--admin-mobile-nav-h,0px)+var(--encargado-gutter,1rem))] ${
                isExpanded ? 'md:pl-80' : 'md:pl-20'
            }`}
        >
            <div className={PANEL_LAYOUT_CONTENT_CLASS}>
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
                <TermsAcceptanceGate />
                <AdminMobileNav />
                <AdminSidebar />
                <AdminMain>{children}</AdminMain>
            </AdminNavProvider>
        </AdminSidebarProvider>
    );
}
