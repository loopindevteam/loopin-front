"use client";

import { UserSidebarProvider } from "@/context/UserSideBarContext";
import UserLayoutChrome from "@/components/layouts/UserLayoutChrome";
import TermsAcceptanceGate from "@/components/business/terminos/TermsAcceptanceGate";

export default function UserLayoutClientShell({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <UserSidebarProvider>
            <TermsAcceptanceGate />
            <UserLayoutChrome>{children}</UserLayoutChrome>
        </UserSidebarProvider>
    );
}
