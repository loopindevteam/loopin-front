import { Sucursal } from "@/types/sucursal";
import { m } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { IMAGE_SIZES } from "@/lib/next-image/imageSizes";
import { useState } from "react";
import { getImageSiglas, isValidImageUrl } from "@/utils/imageUrl";
import { resolveBrandColor } from "@/lib/business/brand";

interface MarcaSliderItemDesktopProps {
    sucursalesSlider: Sucursal[];
}

export const MarcaSliderItemDesktop = ({ sucursalesSlider }: MarcaSliderItemDesktopProps) => {
    return (
        <div className="relative w-full overflow-hidden">
            <m.div
                className="flex animate-marquee whitespace-nowrap"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
            >
                {sucursalesSlider.map((sucursal, i) => (
                    <MarcaSliderDesktopItem key={`${sucursal.suc_id}-${i}`} sucursal={sucursal} />
                ))}
            </m.div>
        </div>
    );
};

const MarcaSliderDesktopItem = ({ sucursal }: { sucursal: Sucursal }) => {
    const [imageError, setImageError] = useState(false);

    const hasValidImage = isValidImageUrl(sucursal.suc_url_foto) && !imageError;

    const backgroundColor = resolveBrandColor(sucursal.suc_color);

    return (
        <m.div
            className="w-32 flex-shrink-0 px-2 sm:w-36 sm:px-3"
            whileHover={{
                scale: 1.02,
                transition: { duration: 0.2 },
            }}
        >
            <Link
                className="flex h-12 items-center justify-center overflow-hidden sm:h-14"
                href={`/comercios/${sucursal.suc_nom}`}
            >
                {hasValidImage ? (
                    <div className="relative w-full h-full flex items-center justify-center">
                        <Image
                            src={sucursal.suc_url_foto}
                            alt={sucursal.suc_nom}
                            className="max-w-full max-h-full object-contain"
                            width={96}
                            height={40}
                            sizes={IMAGE_SIZES.brandSliderDesktop}
                            onError={() => setImageError(true)}
                        />
                    </div>
                ) : (
                    <div
                        className="flex h-7 w-full items-center justify-center rounded-md"
                        style={{ backgroundColor }}
                    >
                        <span className="text-sm font-bold tracking-wider text-white sm:text-base">
                            {getImageSiglas(sucursal.suc_nom, 'S/N')}
                        </span>
                    </div>
                )}
            </Link>
            <p className="mt-1 truncate text-center text-[10px] text-gray-600 sm:text-xs">
                {sucursal.suc_nom}
            </p>
        </m.div>
    );
};
