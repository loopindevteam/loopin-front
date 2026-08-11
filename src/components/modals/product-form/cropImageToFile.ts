import type { Area } from 'react-easy-crop';

const PRODUCT_CROP_MAX_BYTES = 5_000_000;

function loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const image = new Image();
        // Necesario para canvas no-tainting con URLs remotas (Firebase).
        if (!src.startsWith('blob:') && !src.startsWith('data:')) {
            image.crossOrigin = 'anonymous';
        }
        image.addEventListener('load', () => resolve(image));
        image.addEventListener('error', () =>
            reject(new Error('No se pudo cargar la imagen para recortar'))
        );
        image.src = src;
    });
}

/**
 * Exporta el área recortada (pixels) a un File JPEG listo para el form.
 * Aspecto esperado: 3/4 (misma ratio que ProductCanje).
 */
export async function cropImageToFile(
    imageSrc: string,
    pixelCrop: Area,
    fileName = 'producto.jpg'
): Promise<File> {
    const image = await loadImage(imageSrc);
    const canvas = document.createElement('canvas');
    const width = Math.max(1, Math.round(pixelCrop.width));
    const height = Math.max(1, Math.round(pixelCrop.height));
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
        throw new Error('No se pudo preparar el canvas de recorte');
    }

    ctx.drawImage(
        image,
        pixelCrop.x,
        pixelCrop.y,
        pixelCrop.width,
        pixelCrop.height,
        0,
        0,
        width,
        height
    );

    const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
            (result) => {
                if (!result) {
                    reject(new Error('No se pudo generar la imagen recortada'));
                    return;
                }
                resolve(result);
            },
            'image/jpeg',
            0.88
        );
    });

    if (blob.size > PRODUCT_CROP_MAX_BYTES) {
        throw new Error('La imagen recortada supera 5MB. Probá con una foto más liviana.');
    }

    const safeName = fileName.replace(/\.\w+$/, '') || 'producto';
    return new File([blob], `${safeName}.jpg`, { type: 'image/jpeg' });
}

export function fileListFromFile(file: File): FileList {
    const transfer = new DataTransfer();
    transfer.items.add(file);
    return transfer.files;
}

export const PRODUCT_IMAGE_ASPECT = 3 / 4;
