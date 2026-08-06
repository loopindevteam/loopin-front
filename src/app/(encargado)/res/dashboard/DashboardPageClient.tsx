"use client";

import dynamic from "next/dynamic";
import DashboardPageSkeleton from "@/components/skeletons/DashboardPageSkeleton";
import type { DashboardInitialBundle } from "@/lib/server/queries/dashboard";

const Dashboard = dynamic(() => import("@/components/Dashboard"), {
    loading: () => <DashboardPageSkeleton />,
});

interface DashboardPageClientProps {
    initialBundle: DashboardInitialBundle;
}

export default function DashboardPageClient({ initialBundle }: DashboardPageClientProps) {
    return <Dashboard initialBundle={initialBundle} />;
}
