import SkeletonCard from "./SkeletonCard";
import SkeletonLine from "./SkeletonLine";
import { PromoOfferRibbon } from "@/components/features/products/PromoOfferRibbon";

/** Skeleton para `Product` variante promocional (misma estructura visual que la card real). */
export default function ProductPromocionalSkeleton() {
    return (
        <div className="relative flex h-full w-full flex-col gap-2.5 overflow-hidden rounded-xl bg-[var(--white-100)] p-3 shadow-md ring-1 ring-[var(--rose)]/25 sm:gap-3 sm:rounded-2xl sm:p-4">
            <PromoOfferRibbon />
            <SkeletonCard className="aspect-[4/3] w-full shrink-0 rounded-xl sm:aspect-[5/4]" />
            <SkeletonLine width="w-full" height="h-4" className="mx-auto max-w-[90%]" />
            <SkeletonLine width="w-full" height="h-9" className="rounded-md bg-orange-100/80" />
        </div>
    );
}
