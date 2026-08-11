import { Sucursal } from '@/types/sucursal';
import Link from 'next/link';
import { CommerceLogo } from '@/components/ui/CommerceLogo';
import { IMAGE_SIZES } from '@/lib/next-image/imageSizes';

interface MarcaSliderItemProps {
    marca: Sucursal;
    className?: string;
}

export const MarcaSliderItem = ({ marca, className = '' }: MarcaSliderItemProps) => {
    return (
        <Link
            className={`flex w-16 flex-shrink-0 flex-col items-center px-1.5 sm:w-[4.5rem] sm:px-2 ${className}`}
            href={`/comercios/${marca.suc_nom}`}
        >
            {/* Chip circular — mismo shape/tamaño que el marquee de comercios del hero en mobile (HomeHero.tsx, 56x56). */}
            <CommerceLogo
                src={marca.suc_url_foto}
                name={marca.suc_nom}
                shape="circle"
                size={56}
                className="border-2 border-white/60 shadow-sm backdrop-blur-sm transition-all duration-200 hover:border-[var(--rose)] hover:shadow-md"
                sizes={IMAGE_SIZES.brandSliderMobile}
            />
        </Link>
    );
};
