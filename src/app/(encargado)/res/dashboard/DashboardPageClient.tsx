"use client";

import dynamic from "next/dynamic";
import { useWelcomeMessage } from "@/hooks/useWelcomeMessage";
import DashboardPageSkeleton from "@/components/skeletons/DashboardPageSkeleton";
import type { DashboardInitialBundle } from "@/lib/server/queries/dashboard";

const Dashboard = dynamic(() => import("@/components/Dashboard"), {
    loading: () => <DashboardPageSkeleton />,
});

interface DashboardPageClientProps {
    initialBundle: DashboardInitialBundle;
}

export default function DashboardPageClient({ initialBundle }: DashboardPageClientProps) {
    useWelcomeMessage();
    return <Dashboard initialBundle={initialBundle} />;
}
