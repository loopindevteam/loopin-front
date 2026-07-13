"use client";

import { UserSidebarProvider } from "@/context/UserSideBarContext";
import UserLayoutChrome from "@/components/layouts/UserLayoutChrome";

export default function UserLayoutClientShell({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <UserSidebarProvider>
            <UserLayoutChrome>{children}</UserLayoutChrome>
        </UserSidebarProvider>
    );
}
