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
            className={`w-30 flex-shrink-0 px-2 ${className}`}
            href={`/comercios/${marca.suc_nom}`}
        >
            <div className="bg-white/90 backdrop-blur-sm rounded-lg p-3 flex items-center justify-center shadow-sm border border-white/60 hover:shadow-md hover:border-[var(--rose)] transition-all duration-200 min-h-[6rem]">
                {hasValidImage ? (
                    // Mostrar imagen cuando es válida
                    <Image
                        src={marca.suc_url_foto}
                        alt={marca.suc_nom}
                        className="w-full h-auto min-h-20 object-contain transition-opacity duration-200"
                        width={200}
                        height={200}
                        onError={() => setImageError(true)}
                        priority={false}
                    />
                ) : (
                    // Mostrar siglas como fallback
                    <div 
                        className="flex items-center justify-center w-full h-20 rounded-md"
                        style={{ backgroundColor }}
                    >
                        <span className="font-bold text-white text-2xl tracking-wider">
                            {getSiglas(marca.suc_nom)}
                        </span>
                    </div>
                )}
            </div>
        </Link>
    );
};