import React from 'react';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
import { useModalA11y } from '@/hooks/useModalA11y';
import { ESTADO_OPTIONS } from './product-form/constants';
import { ProductConfigSection } from './product-form/ProductConfigSection';
import { ProductFormActions } from './product-form/ProductFormActions';
import { ProductMainInfoSection } from './product-form/ProductMainInfoSection';
import { ProductModalHeader } from './product-form/ProductModalHeader';
import { ProductoFormModalProps } from './product-form/types';
import { useProductFormModal } from './product-form/useProductFormModal';

const ProductoFormModal: React.FC<ProductoFormModalProps> = ({
    isOpen,
    onClose,
    onSubmit,
    onPublish,
    producto,
    isLoading = false,
    isPublishing = false,
}) => {
    const isEditing = !!producto;
    const mode = isEditing ? 'edit' : 'create';
    const { isMounted, isClosing, handleClose } = useAnimatedModal(isOpen, onClose);
    const { containerRef } = useModalA11y({
        isOpen: isOpen && isMounted,
        onClose: handleClose,
    });
    const {
        register,
        handleSubmit,
        errors,
        isSubmitting,
        isDirty,
        loadingTipos,
        esFisico,
        shouldShowEstadoSelect,
        previewImage,
        hasCustomTerms,
        setHasCustomTerms,
        prepareSubmitIntent,
        onFormSubmit,
        tiposProductoOptions,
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
            className={`fixed inset-0 z-9996 flex items-center justify-center transition-opacity duration-300 ease-out ${isMounted && !isClosing ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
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
                aria-label={isEditing ? 'Editar producto' : 'Nuevo producto'}
                tabIndex={-1}
                className={`relative bg-[var(--violet)] text-[var(--white)] rounded-[var(--lp-radius-lg)] p-4 sm:p-8 w-[95%] max-w-4xl max-h-[90dvh] overflow-y-auto shadow-xl transition-all duration-300 ${isMounted && !isClosing
                    ? "opacity-100 scale-100 translate-y-0"
                    : "opacity-0 scale-95 translate-y-8"
                    }`}
            >
                <ProductModalHeader
                    mode={mode}
                    producto={producto}
                    transition={{ mounted: isMounted, closing: isClosing }}
                    disabled={isSubmitting || isLoading}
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
                            transition={{ mounted: isMounted, closing: isClosing }}
                            mode={mode}
                            showEstadoSelect={shouldShowEstadoSelect}
                            estadoOptions={ESTADO_OPTIONS}
                            previewImage={previewImage}
                        />
                    </div>

                    <ProductFormActions
                        transition={{ mounted: isMounted, closing: isClosing }}
                        busy={{ submitting: isSubmitting, loading: isLoading }}
                        mode={mode}
                        producto={producto}
                        isDirty={isDirty}
                        isPublishing={isPublishing}
                        onClose={handleClose}
                        onPublish={onPublish}
                        onPrepareSubmitIntent={prepareSubmitIntent}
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