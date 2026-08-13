"use client";

import dynamic from "next/dynamic";
import {
    PlanUpgradeStrip,
    QrCartelDownloadChip,
} from "@/components/business/plan";
import AccountStatusStripContainer from "@/components/business/status/AccountStatusStripContainer";
import EncargadoLayout from "@/components/layouts/EncargadoLayout";
import EncargadoMobileNav from "@/components/layouts/encargado/EncargadoMobileNav";
import { EncargadoNavProvider } from "@/components/layouts/encargado/EncargadoNavProvider";
import { UnsavedEditGuardProvider } from "@/context/UnsavedEditGuardContext";

const ManagerSidebar = dynamic(
    () => import("@/components/SideBarEncargado"),
    {
        loading: () => (
            <aside
                className="fixed left-0 top-0 z-9901 hidden h-screen w-20 shrink-0 animate-pulse bg-[var(--lp-color-surface-subtle)] md:block"
                aria-hidden
            />
        ),
    }
);

export default function EncargadoLayoutShell({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <UnsavedEditGuardProvider>
            <EncargadoNavProvider>
                <div className="flex flex-col gap-2">
                    <AccountStatusStripContainer />
                    <PlanUpgradeStrip />
                    <QrCartelDownloadChip />
                </div>
                <EncargadoMobileNav />
                <ManagerSidebar />
                <EncargadoLayout>{children}</EncargadoLayout>
            </EncargadoNavProvider>
        </UnsavedEditGuardProvider>
    );
}
