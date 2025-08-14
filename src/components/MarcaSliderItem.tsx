import { Sucursal } from '@/types/sucursal';
import Image from 'next/image';
import Link from 'next/link';

interface MarcaSliderItemProps {
    marca: Sucursal;
    className?: string;
}

export const MarcaSliderItem = ({ marca, className = '' }: MarcaSliderItemProps) => {
    const isValidUrl =
        typeof marca.suc_url_foto === 'string' &&
        (marca.suc_url_foto.startsWith('/') ||
            marca.suc_url_foto.startsWith('http://') ||
            marca.suc_url_foto.startsWith('https://'));

    const imageSrc = isValidUrl ? marca.suc_url_foto : '/images/placeholder.png';

    return (
        <Link className={`w-30 flex-shrink-0 px-2 ${className}`} href={`/comercios/${marca.suc_nom}`}>
            <div className="bg-white/90 backdrop-blur-sm rounded-lg p-3 flex items-center justify-center shadow-sm border border-white/60 hover:shadow-md hover:border-[var(--rose)] transition-all duration-200 min-h-[6rem]">
                <Image
                    src={imageSrc}
                    alt={marca.suc_nom}
                    className="w-full h-auto min-h-20 object-contain transition-opacity duration-200"
                    width={200}
                    height={200}
                />
            </div>
        </Link>
    );
};
