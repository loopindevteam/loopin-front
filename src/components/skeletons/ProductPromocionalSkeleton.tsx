import SkeletonCard from "./SkeletonCard";
import SkeletonLine from "./SkeletonLine";

/** Skeleton para `Product` variante promocional (misma estructura visual que la card real). */
export default function ProductPromocionalSkeleton() {
    return (
        <div className="flex h-full w-full flex-col gap-2.5 rounded-xl bg-[var(--white-100)] p-3 shadow-md ring-1 ring-[var(--rose)]/15 sm:gap-3 sm:rounded-2xl sm:p-4">
            <SkeletonCard className="aspect-[4/3] w-full shrink-0 rounded-xl sm:aspect-[5/4]" />
            <SkeletonLine width="w-full" height="h-4" className="mx-auto max-w-[90%]" />
            <SkeletonLine width="w-full" height="h-9" className="rounded-md" />
        </div>
    );
}
