'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Cropper, { type Area } from 'react-easy-crop';
import 'react-easy-crop/react-easy-crop.css';
import { Crop } from 'lucide-react';
import SpinnerLoader from '@/components/ui/SpinerLoader';
import ModalScrim from '@/components/ui/a11y/ModalScrim';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
import { useModalA11y } from '@/hooks/useModalA11y';
import { panelToolbarBtnClass } from '@/lib/ui/panelChrome';
import { cn } from '@/utils/utils';
import { PRODUCT_IMAGE_ASPECT, cropImageToFile } from './cropImageToFile';

export interface ProductImageCropModalProps {
    isOpen: boolean;
    imageSrc: string | null;
    fileName?: string;
    onClose: () => void;
    onConfirm: (file: File) => void;
}

export function ProductImageCropModal({
    isOpen,
    imageSrc,
    fileName = 'producto.jpg',
    onClose,
    onConfirm,
}: ProductImageCropModalProps) {
    const { isMounted, isClosing, handleClose, isVisible } = useAnimatedModal(isOpen, onClose);
    const { containerRef } = useModalA11y({
        isOpen: isOpen && isMounted,
        onClose: handleClose,
        closeOnEscape: true,
    });

    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!isOpen) return;
        setCrop({ x: 0, y: 0 });
        setZoom(1);
        setCroppedAreaPixels(null);
        setIsSaving(false);
        setError(null);
    }, [isOpen, imageSrc]);

    const onCropComplete = useCallback((_: Area, pixels: Area) => {
        setCroppedAreaPixels(pixels);
    }, []);

    const handleConfirm = async () => {
        if (!imageSrc || !croppedAreaPixels) return;
        setIsSaving(true);
        setError(null);
        try {
            const file = await cropImageToFile(imageSrc, croppedAreaPixels, fileName);
            onConfirm(file);
            handleClose();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'No se pudo recortar la imagen');
        } finally {
            setIsSaving(false);
        }
    };

    if (!isOpen && !isMounted) return null;
    if (!imageSrc) return null;

    return (
        <ModalScrim
            onDismiss={isSaving ? () => undefined : handleClose}
            panelLabel="Ajustar foto del producto"
            panelRef={containerRef}
            scrimClassName="bg-[var(--lp-color-overlay)]"
            containerClassName={cn(
                'fixed inset-0 flex items-center justify-center px-3 py-4 sm:p-4 transition-opacity duration-300 ease-out z-[10020]',
                isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
            )}
            panelClassName={cn(
                'relative z-10 flex w-full max-w-lg flex-col overflow-hidden rounded-[var(--lp-radius-lg)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-raised)] text-[var(--lp-color-text)] shadow-[var(--lp-shadow-lg)]',
                'transition-all duration-300 ease-out',
                isMounted && !isClosing
                    ? 'opacity-100 scale-100 translate-y-0'
                    : 'opacity-0 scale-95 translate-y-8'
            )}
        >
            <div className="border-b border-[var(--lp-color-border)] px-4 py-3 sm:px-5">
                <div className="flex items-center gap-2">
                    <div className="flex size-9 items-center justify-center rounded-[var(--lp-radius-md)] border border-[var(--lp-brand-200)] bg-[var(--lp-color-action-secondary)] text-[var(--lp-color-action-primary)]">
                        <Crop className="size-4" aria-hidden />
                    </div>
                    <div className="min-w-0">
                        <h3 className="text-base font-semibold text-[var(--lp-color-text)]">
                            Ajustar encuadre
                        </h3>
                        <p className="text-xs text-[var(--lp-color-text-secondary)]">
                            Proporción de la card del home (3:4). Arrastrá y hacé zoom.
                        </p>
                    </div>
                </div>
            </div>

            <div className="relative mx-4 mt-4 h-[min(52dvh,22rem)] overflow-hidden rounded-[var(--lp-radius-md)] bg-black sm:mx-5">
                <Cropper
                    image={imageSrc}
                    crop={crop}
                    zoom={zoom}
                    aspect={PRODUCT_IMAGE_ASPECT}
                    onCropChange={setCrop}
                    onZoomChange={setZoom}
                    onCropComplete={onCropComplete}
                    showGrid={false}
                    objectFit="contain"
                />
                {/* Simula el bloque inferior de ProductCanje (título + CTA) */}
                <div
                    className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-3 pb-3 pt-12"
                    aria-hidden
                >
                    <div className="mb-1.5 h-3 w-3/5 rounded bg-white/70" />
                    <div className="h-8 w-full rounded-full bg-white/85" />
                </div>
            </div>

            <div className="space-y-3 px-4 py-4 sm:px-5">
                <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-medium text-[var(--lp-color-text-secondary)]">
                        Zoom
                    </span>
                    <input
                        type="range"
                        min={1}
                        max={3}
                        step={0.05}
                        value={zoom}
                        onChange={(e) => setZoom(Number(e.target.value))}
                        className="w-full accent-[var(--lp-color-action-primary)]"
                        disabled={isSaving}
                    />
                </label>

                {error ? (
                    <p className="text-sm text-[var(--lp-color-danger)]" role="alert">
                        {error}
                    </p>
                ) : null}

                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-2">
                    <button
                        type="button"
                        className={cn(panelToolbarBtnClass('quiet'), 'w-full sm:w-auto sm:min-w-[7rem]')}
                        onClick={handleClose}
                        disabled={isSaving}
                    >
                        Cancelar
                    </button>
                    <button
                        type="button"
                        className={cn(panelToolbarBtnClass('primary'), 'w-full sm:w-auto sm:min-w-[9rem]')}
                        onClick={() => void handleConfirm()}
                        disabled={isSaving || !croppedAreaPixels}
                    >
                        {isSaving ? (
                            <>
                                <SpinnerLoader size="h-4 w-4" color="text-white" />
                                Guardando…
                            </>
                        ) : (
                            'Usar este encuadre'
                        )}
                    </button>
                </div>
            </div>
        </ModalScrim>
    );
}
