import { Sucursal } from "@/types/sucursal";
import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";

interface MarcaSliderItemDesktopProps {
    sucursalesSlider: Sucursal[];
}

export const MarcaSliderItemDesktop = ({ sucursalesSlider }: MarcaSliderItemDesktopProps) => {
    return (
        <div className="relative w-full overflow-hidden rounded-xl bg-white/70 p-4 border border-white/60">
            <motion.div
                className="flex animate-marquee whitespace-nowrap"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
            >
                {sucursalesSlider.map((sucursal, i) => (
                    <MarcaSliderDesktopItem key={`${sucursal.suc_id}-${i}`} sucursal={sucursal} />
                ))}
            </motion.div>
        </div>
    );
};

const MarcaSliderDesktopItem = ({ sucursal }: { sucursal: Sucursal }) => {
    const [imageError, setImageError] = useState(false);

    const isValidImageUrl = (url: string): boolean => {
        if (!url || typeof url !== 'string') {
            return false;
        }
        
        const invalidUrls = ['URL', 'url', 'NULL', 'null', '', '#', 'undefined', 'placeholder'];
        const trimmedUrl = url.trim();
        
        if (invalidUrls.includes(trimmedUrl)) {
            return false;
        }
        
        return (
            trimmedUrl.startsWith('/') ||
            trimmedUrl.startsWith('http://') ||
            trimmedUrl.startsWith('https://')
        );
    };

    const hasValidImage = isValidImageUrl(sucursal.suc_url_foto) && !imageError;

    const getSiglas = (nombre: string): string => {
        if (!nombre) return 'S/N';
        
        return nombre
            .trim()
            .split(/\s+/)
            .filter(word => word.length > 0)
            .map(word => word.charAt(0).toUpperCase())
            .join('')
            .slice(0, 3);
    };

    const backgroundColor = sucursal.suc_color && sucursal.suc_color !== '#FFFFF' 
        ? sucursal.suc_color 
        : 'var(--violet)';

    return (
        <motion.div
            className="w-40 flex-shrink-0 px-4"
            whileHover={{
                scale: 1.02,
                transition: { duration: 0.2 },
            }}
        >
            <Link 
                className="bg-white rounded-xl p-4 flex items-center justify-center shadow-sm border border-gray-100 hover:shadow-md hover:border-[var(--violet-200)] transition-all duration-200 h-16 overflow-hidden" 
                href={`/comercios/${sucursal.suc_nom}`}
            >
                {hasValidImage ? (
                    <div className="relative w-full h-full flex items-center justify-center">
                        <Image
                            src={sucursal.suc_url_foto}
                            alt={sucursal.suc_nom}
                            className="max-w-full max-h-full object-contain"
                            width={120}
                            height={48}
                            onError={() => setImageError(true)}
                            priority={false}
                        />
                    </div>
                ) : (
                    <div 
                        className="flex items-center justify-center w-full h-8 rounded-md"
                        style={{ backgroundColor }}
                    >
                        <span className="font-bold text-white text-lg tracking-wider">
                            {getSiglas(sucursal.suc_nom)}
                        </span>
                    </div>
                )}
            </Link>
            <p className="text-gray-600 text-xs text-center mt-2 truncate">
                {sucursal.suc_nom}
            </p>
        </motion.div>
    );
};