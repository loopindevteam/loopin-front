'use client';

import { useEffect } from 'react';
import { Building, MapPin, Phone, Tag, Palette } from 'lucide-react';
import { Controller } from 'react-hook-form';
import Button from '@/components/ui/buttons/Button';
import Input from '@/components/ui/inputs/Input';
import RelacionPuntosInput from '@/components/ui/inputs/RelacionPuntosInput';
import { Select } from '@/components/ui/inputs/Select';
import { COMMERCE_PAGE } from '@/lib/business/commerce';
import { resolveBrandColor } from '@/lib/business/brand';
import { useCommerceEditFlow } from '@/hooks/commerce/useCommerceEditFlow';
import { useAccountStatusStrip } from '@/hooks/business/useAccountStatusStrip';
import {
    COMMERCE_PUBLICATION_STATUS_ID,
    scrollToCommercePublicationStatus,
    type CommercePublicationState,
} from '@/lib/business/accountStatus';
import RelacionPuntosConfirmModal from './RelacionPuntosConfirmModal';
import UnsavedChangesDialog from '@/components/modals/UnsavedChangesDialog';
import { useUnsavedEditGuard } from '@/hooks/useUnsavedEditGuard';

const BADGE_CLASSES: Record<CommercePublicationState, string> = {
    under_review: 'bg-sky-50 text-sky-800 border-sky-200',
    rejected: 'bg-red-50 text-red-700 border-red-200',
    not_published: 'bg-amber-50 text-amber-800 border-amber-200',
    published: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    unknown: 'bg-gray-100 text-gray-700 border-gray-200',
};

export default function CommerceEditForm() {
    const {
        form,
        displayData,
        isEditing,
        setIsEditing,
        canEdit,
        rubroOptions,
        location,
        lookupsLoading,
        showRelacionModal,
        setShowRelacionModal,
        handleSave,
        saveForUnsavedGuard,
        confirmRelacionUpdate,
        cancelEdit,
        isSaving,
    } = useCommerceEditFlow();
    const { commerceState } = useAccountStatusStrip();

    const { register, control, formState: { errors, isDirty } } = form;

    const { dialog, confirmExitEdit } = useUnsavedEditGuard({
        id: 'encargado-commerce',
        active: isEditing,
        dirty: isDirty,
        onSave: saveForUnsavedGuard,
        onDiscard: cancelEdit,
    });

    useEffect(() => {
        if (typeof window === 'undefined') return;
        if (window.location.hash !== `#${COMMERCE_PUBLICATION_STATUS_ID}`) {
            return;
        }
        const timer = window.setTimeout(() => {
            scrollToCommercePublicationStatus();
        }, 50);
        return () => window.clearTimeout(timer);
    }, [displayData]);

    if (!displayData) {
        return <UnsavedChangesDialog {...dialog} />;
    }

    return (
        <>
            <div
                id={COMMERCE_PUBLICATION_STATUS_ID}
                className="scroll-mt-[calc(var(--account-status-h,0px)+var(--plan-banner-h,0px)+1rem)] rounded-lg border border-gray-200 bg-white p-6"
            >
                <div className="mb-4 flex items-start justify-between gap-4">
                    <div className="flex items-center space-x-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--violet)]">
                            <Building className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-lg font-semibold text-gray-900">
                                    {COMMERCE_PAGE.editTitle}
                                </h3>
                                <span
                                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${BADGE_CLASSES[commerceState]}`}
                                >
                                    {COMMERCE_PAGE.publicationBadge[commerceState]}
                                </span>
                            </div>
                            <p className="text-sm text-gray-500">
                                {COMMERCE_PAGE.editSubtitle}
                            </p>
                            <p className="mt-1 text-sm text-gray-600">
                                {
                                    COMMERCE_PAGE.publicationStatusHint[
                                        commerceState
                                    ]
                                }
                            </p>
                        </div>
                    </div>
                    {canEdit && !isEditing ? (
                        <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={() => setIsEditing(true)}
                        >
                            {COMMERCE_PAGE.editButton}
                        </Button>
                    ) : null}
                </div>

                <form onSubmit={handleSave} className="space-y-4">
                    <Input
                        type="text"
                        label="Nombre del comercio"
                        disabled={!isEditing}
                        readOnly={!isEditing}
                        error={errors.suc_nom?.message}
                        {...register('suc_nom')}
                    />

                    <Input
                        type="text"
                        label="Dirección"
                        icon={<MapPin />}
                        disabled={!isEditing}
                        readOnly={!isEditing}
                        error={errors.suc_dir?.message}
                        {...register('suc_dir')}
                    />

                    <Input
                        type="text"
                        label="Celular de contacto"
                        icon={<Phone />}
                        disabled={!isEditing}
                        readOnly={!isEditing}
                        error={errors.suc_cel?.message}
                        {...register('suc_cel')}
                    />

                    {isEditing ? (
                        <>
                            <Controller
                                control={control}
                                name="rub_id"
                                render={({ field }) => (
                                    <Select
                                        variant="input"
                                        label="Rubro"
                                        icon={<Tag />}
                                        options={rubroOptions}
                                        value={field.value || ''}
                                        onCustomChange={(value) =>
                                            field.onChange(Number(value))
                                        }
                                        placeholder={
                                            lookupsLoading
                                                ? 'Cargando rubros...'
                                                : 'Seleccioná un rubro'
                                        }
                                        error={errors.rub_id?.message}
                                    />
                                )}
                            />

                            <Select
                                variant="input"
                                label="Provincia"
                                options={location.provinciaOptions}
                                value={location.selectedProvincia ?? ''}
                                onCustomChange={(value) =>
                                    location.setSelectedProvincia(Number(value))
                                }
                                placeholder="Seleccioná una provincia"
                            />

                            <Controller
                                control={control}
                                name="loc_id"
                                render={({ field }) => (
                                    <Select
                                        variant="input"
                                        label="Localidad"
                                        options={location.localidadOptions}
                                        value={field.value || ''}
                                        onCustomChange={(value) => {
                                            const locId = Number(value);
                                            field.onChange(locId);
                                            location.setSelectedLocalidad(locId);
                                        }}
                                        placeholder={
                                            location.canSelectLocalidad
                                                ? 'Seleccioná una localidad'
                                                : 'Elegí provincia primero'
                                        }
                                        disabled={!location.canSelectLocalidad}
                                        error={errors.loc_id?.message}
                                    />
                                )}
                            />
                        </>
                    ) : (
                        <>
                            <Input
                                type="text"
                                label="Rubro"
                                icon={<Tag />}
                                value={displayData.rub_nom ?? '—'}
                                disabled
                                readOnly
                            />
                            <Input
                                type="text"
                                label="Localidad"
                                icon={<MapPin />}
                                value={displayData.loc_nom ?? '—'}
                                disabled
                                readOnly
                            />
                        </>
                    )}

                    <Controller
                        control={control}
                        name="suc_relacion_puntos"
                        render={({ field }) => (
                            <RelacionPuntosInput
                                name={field.name}
                                value={field.value}
                                onChange={field.onChange}
                                onBlur={field.onBlur}
                                disabled={!isEditing}
                                readOnly={!isEditing}
                                error={errors.suc_relacion_puntos?.message}
                            />
                        )}
                    />

                    <Controller
                        control={control}
                        name="suc_color"
                        render={({ field }) => {
                            const preview = resolveBrandColor(field.value);
                            return (
                                <div className="space-y-2">
                                    <label
                                        htmlFor="suc-color-picker"
                                        className="block text-sm font-medium text-gray-500"
                                    >
                                        <Palette className="mr-1 inline h-4 w-4" />
                                        {COMMERCE_PAGE.brandColorLabel}
                                    </label>
                                    <div className="flex flex-wrap items-center gap-3">
                                        <input
                                            id="suc-color-picker"
                                            type="color"
                                            value={field.value || '#7B61FF'}
                                            disabled={!isEditing}
                                            onChange={(event) =>
                                                field.onChange(
                                                    event.target.value.toUpperCase()
                                                )
                                            }
                                            aria-label={COMMERCE_PAGE.brandColorLabel}
                                            className="h-11 w-12 cursor-pointer rounded-lg border border-gray-300 disabled:cursor-not-allowed disabled:opacity-60"
                                        />
                                        <Input
                                            type="text"
                                            value={field.value}
                                            disabled={!isEditing}
                                            readOnly={!isEditing}
                                            onChange={(event) =>
                                                field.onChange(event.target.value)
                                            }
                                            error={errors.suc_color?.message}
                                            className="flex-1"
                                        />
                                        <div
                                            className="h-11 min-w-16 rounded-lg border border-gray-200 px-3 text-xs font-medium text-white shadow-sm"
                                            style={{ backgroundColor: preview }}
                                            title="Vista previa en credenciales"
                                        >
                                            <span className="flex h-full items-center justify-center">
                                                Preview
                                            </span>
                                        </div>
                                    </div>
                                    <p className="text-xs text-gray-500">
                                        {COMMERCE_PAGE.brandColorHint}
                                    </p>
                                </div>
                            );
                        }}
                    />

                    {isEditing ? (
                        <div className="flex flex-wrap gap-3 pt-2">
                            <Button type="submit" disabled={isSaving}>
                                {isSaving
                                    ? COMMERCE_PAGE.savingButton
                                    : COMMERCE_PAGE.saveButton}
                            </Button>
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={confirmExitEdit}
                                disabled={isSaving}
                            >
                                {COMMERCE_PAGE.cancelButton}
                            </Button>
                        </div>
                    ) : null}
                </form>
            </div>

            <RelacionPuntosConfirmModal
                open={showRelacionModal}
                onClose={() => setShowRelacionModal(false)}
                onConfirmMass={() => void confirmRelacionUpdate(true)}
                onConfirmPartial={() => void confirmRelacionUpdate(false)}
                isSaving={isSaving}
            />
            <UnsavedChangesDialog {...dialog} />
        </>
    );
}
