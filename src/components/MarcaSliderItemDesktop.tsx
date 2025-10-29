import { Sucursal } from "@/types/sucursal";
import { motion } from "framer-motion";
import Link from "next/link";
import { useState } from "react";

interface MarcaSliderItemDesktopProps {
    sucursalesSlider: Sucursal[];
}

// Cache mejorado: solo marca como fallida después de múltiples intentos
const failedImagesCount = new Map<string, number>();
const MAX_RETRIES = 2;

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
    // Solo usar el cache si ha fallado múltiples veces
    const [imageError, setImageError] = useState(() => {
        const failCount = failedImagesCount.get(sucursal.suc_url_foto) || 0;
        return failCount >= MAX_RETRIES;
    });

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

    const urlEsValida = isValidImageUrl(sucursal.suc_url_foto);
    const mostrarFallback = !urlEsValida || imageError;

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

    const handleImageError = () => {
        const currentCount = failedImagesCount.get(sucursal.suc_url_foto) || 0;
        const newCount = currentCount + 1;
        failedImagesCount.set(sucursal.suc_url_foto, newCount);
        
        // Solo marcar como error si ha fallado varias veces
        if (newCount >= MAX_RETRIES) {
            setImageError(true);
        }
    };

    // Handler para cuando la imagen carga exitosamente
    const handleImageLoad = () => {
        // Si la imagen carga bien, resetear el contador
        failedImagesCount.delete(sucursal.suc_url_foto);
    };

    return (
        <motion.div
            className="w-40 flex-shrink-0 px-4"
            whileHover={{
                scale: 1.02,
                transition: { duration: 0.2 },
            }}
        >
            <Link 
                className="bg-white rounded-xl p-4 flex items-center justify-center shadow-sm border border-gray-100 hover:shadow-md hover:border-[var(--violet-200)] transition-all duration-200 h-16" 
                href={`/comercios/${sucursal.suc_nom}`}
            >
                {mostrarFallback ? (
                    <div 
                        className="flex items-center justify-center w-full h-8 rounded-md"
                        style={{ backgroundColor }}
                    >
                        <span className="font-bold text-white text-lg tracking-wider">
                            {getSiglas(sucursal.suc_nom)}
                        </span>
                    </div>
                ) : (
                    <img
                        src={sucursal.suc_url_foto}
                        alt={sucursal.suc_nom}
                        className="w-full h-8 object-contain opacity-80"
                        title={sucursal.suc_nom}
                        onError={handleImageError}
                        onLoad={handleImageLoad}
                    />
                )}
            </Link>
            <p className="text-gray-600 text-xs text-center mt-2 truncate">
                {sucursal.suc_nom}
            </p>
        </motion.div>
    );
};