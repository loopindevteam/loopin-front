import React from 'react';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
import { ESTADO_OPTIONS } from './product-form/constants';
import { ProductConfigSection } from './product-form/ProductConfigSection';
import { ProductFormActions } from './product-form/ProductFormActions';
import { ProductMainInfoSection } from './product-form/ProductMainInfoSection';
import { ProductModalHeader } from './product-form/ProductModalHeader';
import { ProductoFormModalProps } from './product-form/types';
import { useProductFormModal } from './product-form/useProductFormModal';

export const ProductoFormModal: React.FC<ProductoFormModalProps> = ({
    isOpen,
    onClose,
    onSubmit,
    producto,
    isLoading = false
}) => {
    const isEditing = !!producto;
    const { isMounted, isClosing, handleClose } = useAnimatedModal(isOpen, onClose);
    const {
        register,
        handleSubmit,
        errors,
        isSubmitting,
        loadingTipos,
        esFisico,
        shouldShowEstadoSelect,
        previewImage,
        hasCustomTerms,
        setHasCustomTerms,
        onFormSubmit,
        tiposProductoOptions
    } = useProductFormModal({
        isOpen,
        isEditing,
        producto,
        onSubmit,
        onCloseAnimated: handleClose
    });

    if (!isOpen && !isMounted) return null;

    return (
        <div
            className={`fixed inset-0 z-9996 flex items-center justify-center backdrop-blur-sm bg-black/60 transition-opacity duration-300 ease-out ${isMounted && !isClosing ? "opacity-100" : "opacity-0 pointer-events-none"}`}
            onClick={handleClose}
        >
            <div
                className={`relative bg-[var(--violet)] text-[var(--white)] rounded-2xl p-4 sm:p-8 w-[95%] max-w-4xl max-h-[90dvh] overflow-y-auto shadow-xl transition-all duration-300 ${isMounted && !isClosing
                    ? "opacity-100 scale-100 translate-y-0"
                    : "opacity-0 scale-95 translate-y-8"
                    }`}
                onClick={(e) => e.stopPropagation()}
            >
                <ProductModalHeader
                    isEditing={isEditing}
                    producto={producto}
                    isMounted={isMounted}
                    isClosing={isClosing}
                    isDisabled={isSubmitting || isLoading}
                    onClose={handleClose}
                />

                <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <ProductMainInfoSection
                            register={register}
                            errors={errors}
                            isMounted={isMounted}
                            isClosing={isClosing}
                            esFisico={esFisico}
                            hasCustomTerms={hasCustomTerms}
                            setHasCustomTerms={setHasCustomTerms}
                            tiposProductoOptions={tiposProductoOptions}
                            loadingTipos={loadingTipos}
                        />

                        <ProductConfigSection
                            register={register}
                            errors={errors}
                            isMounted={isMounted}
                            isClosing={isClosing}
                            isEditing={isEditing}
                            shouldShowEstadoSelect={shouldShowEstadoSelect}
                            estadoOptions={ESTADO_OPTIONS}
                            previewImage={previewImage}
                        />
                    </div>

                    <ProductFormActions
                        isMounted={isMounted}
                        isClosing={isClosing}
                        isSubmitting={isSubmitting}
                        isLoading={isLoading}
                        isEditing={isEditing}
                        loadingTipos={loadingTipos}
                        onClose={handleClose}
                    />
                </form>
            </div>
        </div>
    );
};

// Container simplificado
export const ProductoFormModalContainer: React.FC<ProductoFormModalProps> = (props) => {
    return <ProductoFormModal {...props} />;
};