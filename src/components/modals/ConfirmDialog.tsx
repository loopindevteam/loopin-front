import React, { useRef, useState } from 'react';
import Button from '../ui/buttons/Button';
import SpinnerLoader from '../ui/SpinerLoader';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
import { useModalA11y } from '@/hooks/useModalA11y';
import toast from 'react-hot-toast';

interface ConfirmDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void | Promise<void>;
    title?: string;
    message?: string;
    confirmText?: string;
    cancelText?: string;
    variant?: 'danger' | 'warning' | 'info';
    /** El caller muestra su propio feedback de éxito */
    suppressSuccessToast?: boolean;
    /** El caller muestra su propio toast de error (y relanza para que el diálogo quede abierto) */
    suppressErrorToast?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
    isOpen,
    onClose,
    onConfirm,
    title = 'Confirmar acción',
    message = '¿Estás seguro de que querés continuar?',
    confirmText = 'Confirmar',
    cancelText = 'Cancelar',
    variant = 'danger',
    suppressSuccessToast = false,
    suppressErrorToast = false,
}) => {
    const { isMounted, isClosing, handleClose, isVisible } = useAnimatedModal(isOpen, onClose);
    const [isDeleting, setIsDeleting] = useState(false);
    const { containerRef } = useModalA11y({
        isOpen: isOpen && isMounted,
        onClose: handleClose,
        closeOnEscape: !isDeleting,
    });

    const wasOpenRef = useRef(isOpen);
    if (wasOpenRef.current && !isOpen && isDeleting) {
        setIsDeleting(false);
    }
    wasOpenRef.current = isOpen;

    const handleConfirm = async () => {
        setIsDeleting(true);
        
        try {
            // Ejecutar la función onConfirm y esperar si es una promesa
            await Promise.resolve(onConfirm());
            
            // Si todo sale bien, mostrar éxito después de un delay
            setTimeout(() => {
                setIsDeleting(false);
                handleClose();
                if (!suppressSuccessToast) {
                    toast.success("Acción confirmada correctamente");
                }
            }, 1500);
            
        } catch (error) {
            // Si hay error, resetear estado y mostrar error inmediatamente
            setIsDeleting(false);
            if (suppressErrorToast) return;

            // Extraer mensaje de error o usar uno genérico
            const errorMessage = error instanceof Error 
                ? error.message 
                : 'Ha ocurrido un error inesperado';
                
            toast.error(`Error: ${errorMessage}`);
        }
    };

    if (!isOpen && !isMounted) return null;

    return (
        <div
            className={`fixed inset-0 z-9999 flex items-center justify-center transition-opacity duration-300 ease-out ${isVisible ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
            <button
                type="button"
                aria-label="Cerrar"
                className="absolute inset-0 w-full h-full border-0 p-0 bg-[var(--lp-color-overlay)] cursor-default"
                onClick={handleClose}
            />
            <div
                ref={containerRef}
                role="dialog"
                aria-modal="true"
                aria-label={title}
                tabIndex={-1}
                className={`relative bg-[var(--lp-color-surface-raised)] border border-[var(--lp-color-border)] rounded-[var(--lp-radius-lg)] p-4 sm:p-6 w-[95%] max-w-md max-h-[90dvh] overflow-y-auto shadow-[var(--lp-shadow-lg)] transition-all duration-300 ease-out ${isMounted && !isClosing
                        ? "opacity-100 scale-100 translate-y-0"
                        : "opacity-0 scale-95 translate-y-8"
                    }`}
            >
                <div className="text-center">
                    <div className={`
                        mx-auto flex items-center justify-center h-12 w-12 rounded-full mb-4
                        ${variant === 'danger' ? 'bg-[var(--error)]' : ''}
                        ${variant === 'warning' ? 'bg-[var(--yellow-500)]' : ''}
                        ${variant === 'info' ? 'bg-[var(--violet)]' : ''}
                    `}>
                        {variant === 'danger' && (
                            <svg className="h-6 w-6 text-[var(--white)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
                            </svg>
                        )}
                        {variant === 'warning' && (
                            <svg className="h-6 w-6 text-[var(--white)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
                            </svg>
                        )}
                        {variant === 'info' && (
                            <svg className="h-6 w-6 text-[var(--white)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        )}
                    </div>

                    <h3 className="text-lg font-bold text-[var(--lp-color-text)] mb-2">
                        {title}
                    </h3>

                    <p className="text-sm text-[var(--lp-color-text-secondary)] mb-6">
                        {message}
                    </p>

                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-center sm:gap-3">
                        <Button variant="secondary" onClick={handleClose} fullWidth className="sm:w-auto sm:min-w-[7rem]">
                            {cancelText}
                        </Button>
                        <Button
                            variant={variant === 'danger' ? 'danger' : 'primary'}
                            onClick={handleConfirm}
                            disabled={isDeleting}
                            fullWidth
                            className="sm:w-auto sm:min-w-[7rem]"
                        >
                            {isDeleting ? (
                                <>
                                    <SpinnerLoader size="h-4 w-4" />
                                    Procesando...
                                </>
                            ) : (
                                confirmText
                            )}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};