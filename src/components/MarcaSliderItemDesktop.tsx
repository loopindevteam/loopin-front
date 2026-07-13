import { Sucursal } from "@/types/sucursal";
import { m } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { IMAGE_SIZES } from "@/lib/next-image/imageSizes";
import { useState } from "react";
import { getImageSiglas, isValidImageUrl } from "@/utils/imageUrl";

interface MarcaSliderItemDesktopProps {
    sucursalesSlider: Sucursal[];
}

export const MarcaSliderItemDesktop = ({ sucursalesSlider }: MarcaSliderItemDesktopProps) => {
    return (
        <div className="relative w-full overflow-hidden rounded-xl border border-white/60 bg-white/70 p-3">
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

    const backgroundColor = sucursal.suc_color && sucursal.suc_color !== '#FFFFF'
        ? sucursal.suc_color
        : 'var(--violet)';

    return (
        <m.div
            className="w-32 flex-shrink-0 px-2 sm:w-36 sm:px-3"
            whileHover={{
                scale: 1.02,
                transition: { duration: 0.2 },
            }}
        >
            <Link
                className="flex h-12 items-center justify-center overflow-hidden rounded-xl border border-gray-100 bg-white p-2 shadow-sm transition-all duration-200 hover:border-[var(--violet-200)] hover:shadow-md sm:h-14"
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
