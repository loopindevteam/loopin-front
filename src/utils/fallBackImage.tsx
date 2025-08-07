"use client";
import Image from "next/image";

interface FallBackImageProps {
    src?: string | undefined;
    alt: string;
    [key: string]: any;
}

export const FallBackImage = ({ src, alt, ...props }: FallBackImageProps) => {
    const isValidUrl = (url?: string | undefined): boolean => {
        if (!url || typeof url !== 'string') return false;
        try {
            new URL(url);
            return true;
        } catch {
            return false;
        }
    };

    // Si la URL no es válida, no renderizar nada
    if (!isValidUrl(src)) {
        return null;
    }

    return <Image src={src!} alt={alt} {...props} />;
};