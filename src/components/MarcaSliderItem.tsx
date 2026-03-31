import { Sucursal } from '@/types/sucursal';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';

interface MarcaSliderItemProps {
    marca: Sucursal;
    className?: string;
}

export const MarcaSliderItem = ({ marca, className = '' }: MarcaSliderItemProps) => {
    const [imageError, setImageError] = useState(false);

    // Verificar si la URL es válida y no es un placeholder
    const isValidImageUrl = (url: string): boolean => {
        if (!url || typeof url !== 'string') {
            return false;
        }
        
        // Rechazar URLs obvias de placeholder
        const invalidUrls = ['URL', 'url', 'NULL', 'null', '', '#', 'undefined', 'placeholder'];
        const trimmedUrl = url.trim();
        
        if (invalidUrls.includes(trimmedUrl)) {
            return false;
        }
        
        // Verificar que sea una URL válida
        const isValid = (
            trimmedUrl.startsWith('/') ||
            trimmedUrl.startsWith('http://') ||
            trimmedUrl.startsWith('https://')
        );
        
        return isValid;
    };

    const hasValidImage = isValidImageUrl(marca.suc_url_foto) && !imageError;

    const getSiglas = (nombre: string): string => {
        if (!nombre) return 'S/N';
        
        return nombre
            .trim()
            .split(/\s+/) // Dividir por cualquier espacio en blanco
            .filter(word => word.length > 0) // Filtrar palabras vacías
            .map(word => word.charAt(0).toUpperCase())
            .join('')
            .slice(0, 3); // Máximo 3 caracteres
    };

    // Obtener color de fondo, usar el color de la sucursal o un default
    const backgroundColor = marca.suc_color && marca.suc_color !== '#FFFFF' 
        ? marca.suc_color 
        : 'var(--violet)';

    return (
        <Link
            className={`w-24 flex-shrink-0 px-1.5 sm:w-28 sm:px-2 ${className}`}
            href={`/comercios/${marca.suc_nom}`}
        >
            <div className="flex min-h-[4.5rem] items-center justify-center rounded-lg border border-white/60 bg-white/90 p-2 shadow-sm backdrop-blur-sm transition-all duration-200 hover:border-[var(--rose)] hover:shadow-md sm:min-h-[5rem] sm:p-2.5">
                {hasValidImage ? (
                    // Mostrar imagen cuando es válida
                    <Image
                        src={marca.suc_url_foto}
                        alt={marca.suc_nom}
                        className="h-auto min-h-14 w-full object-contain transition-opacity duration-200 sm:min-h-16"
                        width={200}
                        height={200}
                        onError={() => setImageError(true)}
                        priority={false}
                    />
                ) : (
                    // Mostrar siglas como fallback
                    <div 
                        className="flex h-14 w-full items-center justify-center rounded-md sm:h-16"
                        style={{ backgroundColor }}
                    >
                        <span className="text-lg font-bold tracking-wider text-white sm:text-xl">
                            {getSiglas(marca.suc_nom)}
                        </span>
                    </div>
                )}
            </div>
        </Link>
    );
};