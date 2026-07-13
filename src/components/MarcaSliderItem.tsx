import { Sucursal } from '@/types/sucursal';
import Image from 'next/image';
import { IMAGE_SIZES } from '@/lib/next-image/imageSizes';
import Link from 'next/link';
import { useState } from 'react';
import { getImageSiglas, isValidImageUrl } from '@/utils/imageUrl';

interface MarcaSliderItemProps {
    marca: Sucursal;
    className?: string;
}

export const MarcaSliderItem = ({ marca, className = '' }: MarcaSliderItemProps) => {
    const [imageError, setImageError] = useState(false);

    const hasValidImage = isValidImageUrl(marca.suc_url_foto) && !imageError;

    const backgroundColor = marca.suc_color && marca.suc_color !== '#FFFFF'
        ? marca.suc_color
        : 'var(--violet)';

    return (
        <Link
            className={`w-20 flex-shrink-0 px-1.5 sm:w-24 sm:px-2 ${className}`}
            href={`/comercios/${marca.suc_nom}`}
        >
            <div className="flex h-16 w-full items-center justify-center overflow-hidden rounded-lg border border-white/60 bg-white/90 p-2 shadow-sm backdrop-blur-sm transition-all duration-200 hover:border-[var(--rose)] hover:shadow-md sm:h-[4.5rem] sm:p-2.5">
                {hasValidImage ? (
                    <div className="relative flex h-full w-full items-center justify-center">
                        <Image
                            src={marca.suc_url_foto}
                            alt={marca.suc_nom}
                            className="max-h-full max-w-full object-contain transition-opacity duration-200"
                            width={80}
                            height={64}
                            sizes={IMAGE_SIZES.brandSliderMobile}
                            onError={() => setImageError(true)}
                        />
                    </div>
                ) : (
                    <div
                        className="flex h-full w-full items-center justify-center rounded-md"
                        style={{ backgroundColor }}
                    >
                        <span className="text-sm font-bold tracking-wider text-white sm:text-base">
                            {getImageSiglas(marca.suc_nom, 'S/N')}
                        </span>
                    </div>
                )}
            </div>
        </Link>
    );
};
