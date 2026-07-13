"use client";

import {
    DashboardDateRangeSkeleton,
    DashboardHeroSkeleton,
    DashboardTrioSkeleton,
    DashboardSplitSkeleton,
} from "@/components/features/dashboard/skeletons";

export default function DashboardPageSkeleton() {
    return (
        <div className="flex flex-col gap-4 h-full min-h-[60vh] p-1">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                <div className="h-10 w-48 rounded-lg bg-gray-200 animate-pulse" aria-hidden />
                <DashboardDateRangeSkeleton />
            </div>
            <DashboardHeroSkeleton />
            <DashboardTrioSkeleton />
            <DashboardSplitSkeleton />
        </div>
    );
}
