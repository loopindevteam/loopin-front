import React, { useRef, useState } from 'react';
import { Camera, Upload } from 'lucide-react';
import Button from './ui/buttons/Button';
import InfoPopupButton from './ui/InfoPopupButton';
import { useToast } from '@/hooks/useToast';
import { SafeImage } from './ui/SafeImage';
import { IMAGE_SIZES } from '@/lib/next-image/imageSizes';
import { useSucursalEncargado } from '@/hooks/useSucursaEncargado';
import { logger } from '@/utils/logger';
import { getErrorMessage } from '@/types/api-error';
import { resolveImageModerationErrorMessage } from '@/lib/business/images/resolveImageModerationErrorMessage';
import { validateLogoFile } from '@/utils/imageUrl';

interface ConfiguracionLogoCardProps {
    nombre: string | undefined;
    logoUrl: string | undefined;
}

const LOGO_REQUIREMENTS = [
    'Formato: PNG únicamente',
    'Tamaño recomendado: 300×300 px',
    'Fondo transparente preferible',
    'Máximo 2 MB de tamaño',
] as const;

export const ConfiguracionLogoCard: React.FC<ConfiguracionLogoCardProps> = ({
    logoUrl,
    nombre,
}) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isUploading, setIsUploading] = useState(false);
    const { updateSucursalPhoto, isUpdatingPhoto } = useSucursalEncargado({});
    const { showToast } = useToast();

    const handleLogoChange = () => {
        fileInputRef.current?.click();
    };

    const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const validationError = validateLogoFile(file);
        if (validationError) {
            showToast(validationError, 'error');
            return;
        }

        setIsUploading(true);

        try {
            const response = await updateSucursalPhoto(file);
            showToast(response.mensaje || 'Logo actualizado exitosamente', 'success');
            // updatePhotoMutation ya invalida + setQueryData
        } catch (error: unknown) {
            logger.error('Error updating logo', error, { category: 'api' });
            showToast(
                resolveImageModerationErrorMessage(error) ??
                    getErrorMessage(error, 'Error al actualizar el logo'),
                'error'
            );
            return;
        } finally {
            setIsUploading(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const isLoading = isUploading || isUpdatingPhoto;

    return (
        <div className="bg-[var(--lp-color-surface)] rounded-[var(--lp-radius-lg)] border border-[var(--lp-color-border)] p-6">
            <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex items-center space-x-3 min-w-0">
                    <div className="w-10 h-10 bg-[var(--violet)] rounded-lg flex items-center justify-center shrink-0">
                        <Camera className="w-5 h-5 text-white" />
                    </div>
                    <div className="min-w-0">
                        <h3 className="text-lg font-semibold text-[var(--lp-color-text)]">
                            Logo del comercio
                        </h3>
                        <p className="text-sm text-[var(--lp-color-text-secondary)]">
                            Imagen principal de tu establecimiento
                        </p>
                    </div>
                </div>
                <InfoPopupButton
                    title="Requisitos para el logo"
                    triggerLabel="Ver requisitos del logo"
                >
                    <ul className="space-y-2">
                        {LOGO_REQUIREMENTS.map((item) => (
                            <li key={item} className="flex gap-2">
                                <span className="text-[var(--violet-200)]" aria-hidden>
                                    •
                                </span>
                                <span>{item}</span>
                            </li>
                        ))}
                    </ul>
                </InfoPopupButton>
            </div>

            <div className="inline-flex flex-col gap-2 w-fit">
                <div className="inline-flex items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 p-2">
                    {logoUrl ? (
                        <SafeImage
                            src={logoUrl}
                            alt="Logo del comercio"
                            className="object-contain h-[100px] w-[100px]"
                            width={100}
                            height={100}
                            sizes={IMAGE_SIZES.configLogoPreview}
                            fallbackText={nombre?.slice(0, 3)}
                            key={logoUrl}
                        />
                    ) : (
                        <div className="flex flex-col items-center justify-center h-[100px] w-[100px] text-gray-400">
                            <Camera className="w-7 h-7 mb-1" />
                            <span className="text-xs">Sin logo</span>
                        </div>
                    )}
                </div>

                <Button
                    onClick={handleLogoChange}
                    disabled={isLoading}
                    className="flex items-center w-full justify-center"
                >
                    <Upload className="w-4 h-4 mr-2" />
                    {isLoading ? 'Subiendo...' : 'Cambiar logo'}
                </Button>
            </div>

            <input
                ref={fileInputRef}
                id="suc-logo-upload"
                type="file"
                accept="image/png"
                onChange={handleFileSelect}
                className="hidden"
                aria-label="Subir logo del comercio"
            />
        </div>
    );
};
