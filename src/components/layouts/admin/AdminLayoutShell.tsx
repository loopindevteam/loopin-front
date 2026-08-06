'use client';

import {
    AdminSidebarProvider,
    useAdminSidebar,
} from '@/components/layouts/admin/AdminSidebarContext';
import AdminSidebar from '@/components/layouts/admin/AdminSidebar';
import AdminMobileNav from '@/components/layouts/admin/AdminMobileNav';
import { AdminNavProvider } from '@/components/layouts/admin/AdminNavProvider';
import TermsAcceptanceGate from '@/components/business/terminos/TermsAcceptanceGate';
import ScrollToTopOnNavigate from '@/components/ScrollToTopOnNavigate';
import {
    PANEL_LAYOUT_CONTENT_CLASS,
    PANEL_LAYOUT_MAIN_CLASS,
} from '@/components/layouts/EncargadoLayout';
import { PageReveal } from '@/components/ui/PageReveal';

function AdminMain({ children }: { children: React.ReactNode }) {
    const { isExpanded } = useAdminSidebar();
    return (
        <main
            className={`${PANEL_LAYOUT_MAIN_CLASS} pt-[calc(var(--admin-mobile-nav-h,0px)+var(--encargado-gutter,1rem))] ${
                isExpanded ? 'md:pl-80' : 'md:pl-20'
            }`}
        >
            <PageReveal className={PANEL_LAYOUT_CONTENT_CLASS}>
                {children}
            </PageReveal>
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
                <ScrollToTopOnNavigate />
                <AdminMobileNav />
                <AdminSidebar />
                <AdminMain>{children}</AdminMain>
            </AdminNavProvider>
        </AdminSidebarProvider>
    );
}
