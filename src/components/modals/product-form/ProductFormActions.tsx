import React from 'react';
import { X } from 'lucide-react';
import Button from '@/components/ui/buttons/Button';
import SpinnerLoader from '@/components/ui/SpinerLoader';

interface ProductFormActionsProps {
    isMounted: boolean;
    isClosing: boolean;
    isSubmitting: boolean;
    isLoading: boolean;
    isEditing: boolean;
    loadingTipos: boolean;
    onClose: () => void;
}

export const ProductFormActions: React.FC<ProductFormActionsProps> = ({
    isMounted,
    isClosing,
    isSubmitting,
    isLoading,
    isEditing,
    loadingTipos,
    onClose
}) => {
    return (
        <div className={`flex flex-col-reverse gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end sm:gap-3 border-t border-[var(--violet-200)] pt-4 sm:pt-6 transition-all duration-500 delay-400 ${isMounted && !isClosing ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}>
            <Button
                type="button"
                variant="modalQuiet"
                onClick={onClose}
                disabled={isSubmitting || isLoading}
                className="flex w-full items-center justify-center sm:w-auto"
            >
                <X size={16} className="mr-2 shrink-0" aria-hidden />
                <span className="hidden sm:inline">Cancelar</span>
                <span className="sm:hidden">Cerrar</span>
            </Button>

            <Button
                type="submit"
                variant="light"
                disabled={isSubmitting || isLoading || loadingTipos}
                fullWidth
                className="sm:w-auto sm:min-w-[10rem]"
            >
                {isSubmitting || isLoading ? (
                    <div className="flex items-center gap-2">
                        <SpinnerLoader />
                        {isEditing ? 'Actualizando...' : 'Creando...'}
                    </div>
                ) : (
                    isEditing ? 'Actualizar producto' : 'Crear producto'
                )}
            </Button>
        </div>
    );
};
