import { Suspense } from "react";
import type { Metadata } from "next";
import DashboardPageSkeleton from "@/components/skeletons/DashboardPageSkeleton";
import DashboardPageClient from "./DashboardPageClient";
import { createServerPage } from "@/lib/server/page/createServerPage";
import { getDashboardInitialBundle } from "@/lib/server/queries/dashboard";

export const metadata: Metadata = {
    title: "Dashboard | Loopin",
    description: "Panel de métricas y resumen del comercio",
};

export default async function DashboardPage() {
    const { data: initialBundle } = await createServerPage({
        requiredRole: "encargado",
        loader: ({ session }) => getDashboardInitialBundle(session!.token),
    });

    return (
        <Suspense fallback={<DashboardPageSkeleton />}>
            <DashboardPageClient initialBundle={initialBundle} />
        </Suspense>
    );
}
