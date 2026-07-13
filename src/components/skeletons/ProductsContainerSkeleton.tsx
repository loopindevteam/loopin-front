import ProductCanjeSkeleton from "./ProductCanjeSkeleton";
import { promoSliderTrackClass, promoSlideClass } from "@/components/promoSliderClasses";

export default function ProductsContainerSkeleton() {
    return (
        <>
            <div className="grid grid-cols-2 gap-2 sm:gap-3 md:hidden">
                {[0, 1, 2, 3].map((i) => (
                    <ProductCanjeSkeleton key={i} />
                ))}
            </div>
            <div className={`hidden w-full min-w-0 md:flex ${promoSliderTrackClass}`}>
                {[0, 1, 2].map((i) => (
                    <div key={i} className={promoSlideClass}>
                        <ProductCanjeSkeleton />
                    </div>
                ))}
            </div>
        </>
    );
}
