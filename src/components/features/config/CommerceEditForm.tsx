'use client';

import { useEffect } from 'react';
import { Building, MapPin, Phone, Tag, Palette } from 'lucide-react';
import { Controller } from 'react-hook-form';
import Input from '@/components/ui/inputs/Input';
import RelacionPuntosInput from '@/components/ui/inputs/RelacionPuntosInput';
import { Select } from '@/components/ui/inputs/Select';
import { StatusBadge, type StatusBadgeTone } from '@/components/ui/StatusBadge';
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
import { PANEL_CONTROL_RADIUS, panelToolbarBtnClass } from '@/lib/ui/panelChrome';
import { cn } from '@/utils/utils';
import { LocationPicker } from '@/components/maps/LocationPicker';
import { OsmMapEmbed } from '@/components/OsmMapEmbed';

const BADGE_TONE: Record<CommercePublicationState, StatusBadgeTone> = {
    under_review: 'info',
    rejected: 'danger',
    not_published: 'warning',
    published: 'success',
    unknown: 'neutral',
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
        <div className="min-w-0">
            <div
                id={COMMERCE_PUBLICATION_STATUS_ID}
                className="scroll-mt-[calc(var(--account-status-h,0px)+var(--plan-banner-h,0px)+1rem)] rounded-[var(--lp-radius-lg)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] p-5 sm:p-6"
            >
                <div className="mb-4 flex items-start justify-between gap-4">
                    <div className="flex min-w-0 items-start gap-3">
                        <div
                            className={cn(
                                'flex size-9 shrink-0 items-center justify-center border border-[var(--lp-brand-200)] bg-[var(--lp-color-action-secondary)] text-[var(--lp-color-action-primary)]',
                                PANEL_CONTROL_RADIUS
                            )}
                        >
                            <Building className="size-4" aria-hidden />
                        </div>
                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-base font-semibold text-[var(--lp-color-text)] sm:text-lg">
                                    {COMMERCE_PAGE.editTitle}
                                </h3>
                                <StatusBadge tone={BADGE_TONE[commerceState]}>
                                    {COMMERCE_PAGE.publicationBadge[commerceState]}
                                </StatusBadge>
                            </div>
                            <p className="text-sm text-[var(--lp-color-text-secondary)]">
                                {COMMERCE_PAGE.editSubtitle}
                            </p>
                            <p className="mt-1 text-sm text-[var(--lp-color-text-secondary)]">
                                {COMMERCE_PAGE.publicationStatusHint[commerceState]}
                            </p>
                        </div>
                    </div>
                    {canEdit && !isEditing ? (
                        <button
                            type="button"
                            onClick={() => setIsEditing(true)}
                            className={cn(panelToolbarBtnClass('quiet'), 'shrink-0')}
                        >
                            {COMMERCE_PAGE.editButton}
                        </button>
                    ) : null}
                </div>

                <form onSubmit={handleSave} className="space-y-3">
                    <Input
                        type="text"
                        label="Nombre del comercio"
                        variant="desktop"
                        compact
                        disabled={!isEditing}
                        readOnly={!isEditing}
                        error={errors.suc_nom?.message}
                        {...register('suc_nom')}
                    />

                    {isEditing ? (
                        <Controller
                            control={control}
                            name="suc_dir"
                            render={({ field }) => (
                                <LocationPicker
                                    addressLabel="Dirección / ubicación en mapa"
                                    disabled={!isEditing}
                                    error={
                                        errors.suc_dir?.message ||
                                        errors.suc_lat?.message ||
                                        errors.suc_lng?.message
                                    }
                                    value={{
                                        suc_dir: field.value,
                                        suc_lat: form.watch('suc_lat') ?? null,
                                        suc_lng: form.watch('suc_lng') ?? null,
                                    }}
                                    onChange={(next) => {
                                        field.onChange(next.suc_dir);
                                        form.setValue('suc_lat', next.suc_lat, {
                                            shouldDirty: true,
                                            shouldValidate: true,
                                        });
                                        form.setValue('suc_lng', next.suc_lng, {
                                            shouldDirty: true,
                                            shouldValidate: true,
                                        });
                                    }}
                                />
                            )}
                        />
                    ) : (
                        <>
                            <Input
                                type="text"
                                label="Dirección"
                                variant="desktop"
                                compact
                                icon={<MapPin size={16} />}
                                value={displayData.suc_dir ?? '—'}
                                disabled
                                readOnly
                            />
                            {typeof displayData.suc_lat === 'number' &&
                            typeof displayData.suc_lng === 'number' ? (
                                <div
                                    className={cn(
                                        'relative h-40 overflow-hidden border border-[var(--lp-color-border)]',
                                        PANEL_CONTROL_RADIUS
                                    )}
                                >
                                    <OsmMapEmbed
                                        address={displayData.suc_dir}
                                        title={displayData.suc_nom}
                                        lat={displayData.suc_lat}
                                        lng={displayData.suc_lng}
                                        className="absolute inset-0 h-full w-full"
                                    />
                                </div>
                            ) : null}
                        </>
                    )}

                    <Input
                        type="text"
                        label="Celular de contacto"
                        variant="desktop"
                        compact
                        icon={<Phone size={16} />}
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
                                        variant="desktop"
                                        compact
                                        label="Rubro"
                                        icon={<Tag size={16} />}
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
                                variant="desktop"
                                compact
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
                                        variant="desktop"
                                        compact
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
                                variant="desktop"
                                compact
                                icon={<Tag size={16} />}
                                value={displayData.rub_nom ?? '—'}
                                disabled
                                readOnly
                            />
                            <Input
                                type="text"
                                label="Localidad"
                                variant="desktop"
                                compact
                                icon={<MapPin size={16} />}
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
                                        className="block text-sm font-medium text-[var(--lp-color-text-secondary)]"
                                    >
                                        <Palette className="mr-1 inline size-4" />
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
                                            className={cn(
                                                'h-9 w-12 cursor-pointer border border-[var(--lp-color-border)] disabled:cursor-not-allowed disabled:opacity-60',
                                                PANEL_CONTROL_RADIUS
                                            )}
                                        />
                                        <div className="min-w-0 flex-1">
                                            <Input
                                                type="text"
                                                variant="desktop"
                                                compact
                                                value={field.value}
                                                disabled={!isEditing}
                                                readOnly={!isEditing}
                                                onChange={(event) =>
                                                    field.onChange(event.target.value)
                                                }
                                                error={errors.suc_color?.message}
                                            />
                                        </div>
                                        <div
                                            className={cn(
                                                'flex h-9 min-w-16 items-center justify-center border border-[var(--lp-color-border)] px-3 text-xs font-medium text-white',
                                                PANEL_CONTROL_RADIUS
                                            )}
                                            style={{ backgroundColor: preview }}
                                            title="Vista previa en credenciales"
                                        >
                                            Preview
                                        </div>
                                    </div>
                                    <p className="text-xs text-[var(--lp-color-text-secondary)]">
                                        {COMMERCE_PAGE.brandColorHint}
                                    </p>
                                </div>
                            );
                        }}
                    />

                    {isEditing ? (
                        <div className="flex flex-wrap gap-2 pt-2">
                            <button
                                type="submit"
                                disabled={isSaving}
                                className={panelToolbarBtnClass('primary')}
                            >
                                {isSaving
                                    ? COMMERCE_PAGE.savingButton
                                    : COMMERCE_PAGE.saveButton}
                            </button>
                            <button
                                type="button"
                                onClick={confirmExitEdit}
                                disabled={isSaving}
                                className={panelToolbarBtnClass('quiet')}
                            >
                                {COMMERCE_PAGE.cancelButton}
                            </button>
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
        </div>
    );
}
