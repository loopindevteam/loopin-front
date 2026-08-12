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
            className={`w-20 flex-shrink-0 px-1.5 sm:w-24 sm:px-2 ${className}`}
            href={`/comercios/${marca.suc_nom}`}
        >
            <div className="flex h-16 w-full items-center justify-center overflow-hidden rounded-lg border border-white/60 bg-white/90 p-2 shadow-sm backdrop-blur-sm transition-all duration-200 hover:border-[var(--rose)] hover:shadow-md sm:h-[4.5rem] sm:p-2.5">
                <CommerceLogo
                    src={marca.suc_url_foto}
                    name={marca.suc_nom}
                    shape="rounded"
                    size={{ width: 64, height: 48 }}
                    className="border-0 shadow-none"
                    sizes={IMAGE_SIZES.brandSliderMobile}
                />
            </div>
        </Link>
    );
};
