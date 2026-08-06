import React, { useRef, useState } from 'react';
import { Camera, Upload } from 'lucide-react';
import InfoPopupButton from './ui/InfoPopupButton';
import SettingsCard from './layouts/encargado/SettingsCard';
import { useToast } from '@/hooks/useToast';
import { SafeImage } from './ui/SafeImage';
import { IMAGE_SIZES } from '@/lib/next-image/imageSizes';
import { useSucursalEncargado } from '@/hooks/useSucursaEncargado';
import { logger } from '@/utils/logger';
import { getErrorMessage } from '@/types/api-error';
import { resolveImageModerationErrorMessage } from '@/lib/business/images/resolveImageModerationErrorMessage';
import { validateLogoFile } from '@/utils/imageUrl';
import { PANEL_CONTROL_RADIUS, panelToolbarBtnClass } from '@/lib/ui/panelChrome';
import { cn } from '@/utils/utils';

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
        <SettingsCard
            title="Logo del comercio"
            subtitle="Imagen principal de tu establecimiento"
            icon={<Camera className="size-4" aria-hidden />}
            headerAction={
                <InfoPopupButton
                    title="Requisitos para el logo"
                    triggerLabel="Ver requisitos del logo"
                >
                    <ul className="space-y-2">
                        {LOGO_REQUIREMENTS.map((item) => (
                            <li key={item} className="flex gap-2">
                                <span
                                    className="text-[var(--lp-color-text-secondary)]"
                                    aria-hidden
                                >
                                    •
                                </span>
                                <span>{item}</span>
                            </li>
                        ))}
                    </ul>
                </InfoPopupButton>
            }
        >
            <div className="flex w-full flex-col items-stretch gap-3">
                <div
                    className={cn(
                        'flex items-center justify-center border border-dashed border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)] p-3',
                        PANEL_CONTROL_RADIUS
                    )}
                >
                    {logoUrl ? (
                        <SafeImage
                            src={logoUrl}
                            alt="Logo del comercio"
                            className="h-[120px] w-[120px] object-contain"
                            width={120}
                            height={120}
                            sizes={IMAGE_SIZES.configLogoPreview}
                            fallbackText={nombre?.slice(0, 3)}
                            key={logoUrl}
                        />
                    ) : (
                        <div className="flex h-[120px] w-[120px] flex-col items-center justify-center text-[var(--lp-color-text-secondary)]">
                            <Camera className="mb-1 size-7" />
                            <span className="text-xs">Sin logo</span>
                        </div>
                    )}
                </div>

                <button
                    type="button"
                    onClick={handleLogoChange}
                    disabled={isLoading}
                    className={cn(panelToolbarBtnClass('primary'), 'w-full gap-1.5')}
                >
                    <Upload className="size-4" aria-hidden />
                    {isLoading ? 'Subiendo...' : 'Cambiar logo'}
                </button>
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
        </SettingsCard>
    );
};
