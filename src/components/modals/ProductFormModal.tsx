import React from 'react';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
import { Package } from 'lucide-react';
import { ESTADO_OPTIONS } from './product-form/constants';
import { ProductConfigSection } from './product-form/ProductConfigSection';
import { ProductFormActions } from './product-form/ProductFormActions';
import { ProductImageCropModal } from './product-form/ProductImageCropModal';
import { ProductMainInfoSection } from './product-form/ProductMainInfoSection';
import { ProductoFormModalProps } from './product-form/types';
import { useProductFormModal } from './product-form/useProductFormModal';
import {
    FlowModalBody,
    FlowModalFooter,
    FlowModalHeader,
    FlowModalShell,
} from '@/components/modals/FlowModalShell';
import ProductPublicationBadge from '@/components/features/products/ProductPublicationBadge';
import { PRODUCT_PUBLICATION_REASONS } from '@/lib/business/publication';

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
    const {
        register,
        handleSubmit,
        errors,
        isSubmitting,
        isDirty,
        esFisico,
        shouldShowEstadoSelect,
        previewImage,
        previewName,
        previewPoints,
        hasCustomTerms,
        setHasCustomTerms,
        prepareSubmitIntent,
        onFormSubmit,
        crop,
    } = useProductFormModal({
        isOpen,
        isEditing,
        producto,
        onSubmit,
        onCloseAnimated: handleClose,
    });

    if (!isOpen && !isMounted) return null;

    const showEditWarning =
        isEditing && producto && (producto.pro_est === 9 || producto.pro_est === 10);

    return (
        <>
        <FlowModalShell
            isMounted={isMounted}
            isClosing={isClosing}
            onClose={handleClose}
            label={isEditing ? 'Editar producto' : 'Nuevo producto'}
            zClass="z-[9996]"
        >
            <FlowModalHeader
                step={isEditing ? 'Editar' : 'Nuevo'}
                title={isEditing ? 'Editar producto' : 'Nuevo producto'}
                subtitle={
                    isEditing && producto ? (
                        <div className="mt-1 space-y-1">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                                <span>
                                    Activo:{' '}
                                    <span
                                        className={
                                            producto.pro_activo === 1
                                                ? 'text-[var(--lp-color-success)]'
                                                : 'text-[var(--lp-color-danger)]'
                                        }
                                    >
                                        {producto.pro_activo === 1 ? 'Sí' : 'No'}
                                    </span>
                                </span>
                                <ProductPublicationBadge product={producto} />
                            </div>
                            {showEditWarning ? (
                                <p className="text-xs text-[var(--lp-color-warning)]">
                                    {PRODUCT_PUBLICATION_REASONS.editResetsDraft}
                                </p>
                            ) : null}
                        </div>
                    ) : (
                        'Podés guardar como borrador o crear y enviar a revisión.'
                    )
                }
                icon={<Package className="size-4" strokeWidth={2} aria-hidden />}
                accent="brand"
                onClose={handleClose}
                closeDisabled={isSubmitting || isLoading}
            />

            <form
                onSubmit={handleSubmit(onFormSubmit)}
                className="flex min-h-0 flex-1 flex-col"
            >
                <FlowModalBody>
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                        <ProductMainInfoSection
                            register={register}
                            errors={errors}
                            isMounted={isMounted}
                            isClosing={isClosing}
                            esFisico={esFisico}
                            hasCustomTerms={hasCustomTerms}
                            setHasCustomTerms={setHasCustomTerms}
                        />

                        <ProductConfigSection
                            register={register}
                            errors={errors}
                            transition={{ mounted: isMounted, closing: isClosing }}
                            mode={mode}
                            showEstadoSelect={shouldShowEstadoSelect}
                            estadoOptions={ESTADO_OPTIONS}
                            previewImage={previewImage}
                            previewName={previewName}
                            previewPoints={previewPoints}
                            onPickPhoto={crop.onPickPhoto}
                            onAdjustCrop={crop.onAdjust}
                        />
                    </div>
                </FlowModalBody>

                <FlowModalFooter>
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
                </FlowModalFooter>
            </form>
        </FlowModalShell>

            <ProductImageCropModal
                isOpen={crop.isOpen}
                imageSrc={crop.imageSrc}
                fileName={crop.fileName}
                onClose={crop.onClose}
                onConfirm={crop.onConfirm}
            />
        </>
    );
};

export const ProductoFormModalContainer: React.FC<ProductoFormModalProps> = (props) => {
    return <ProductoFormModal {...props} />;
};
