'use client';

import { Building, MapPin, Phone, Tag, Coins } from 'lucide-react';
import { Controller } from 'react-hook-form';
import Button from '@/components/ui/buttons/Button';
import Input from '@/components/ui/inputs/Input';
import { Select } from '@/components/ui/inputs/Select';
import { COMMERCE_PAGE } from '@/lib/business/commerce';
import { useCommerceEditFlow } from '@/hooks/commerce/useCommerceEditFlow';
import { useAccountStatusStrip } from '@/hooks/business/useAccountStatusStrip';
import type { CommercePublicationState } from '@/lib/business/accountStatus';
import RelacionPuntosConfirmModal from './RelacionPuntosConfirmModal';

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
        confirmRelacionUpdate,
        cancelEdit,
        isSaving,
    } = useCommerceEditFlow();
    const { commerceState } = useAccountStatusStrip();

    const { register, control, formState: { errors } } = form;

    if (!displayData) return null;

    return (
        <>
            <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-[var(--violet)] rounded-lg flex items-center justify-center">
                            <Building className="w-5 h-5 text-white" />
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
                        </div>
                    </div>
                    {canEdit && !isEditing ? (
                        <Button
                            type="button"
                            variant="outline"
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
                                        label="Rubro"
                                        icon={<Tag />}
                                        options={rubroOptions}
                                        value={field.value || ''}
                                        onChange={(value) =>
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
                                label="Provincia"
                                options={location.provinciaOptions}
                                value={location.selectedProvincia ?? ''}
                                onChange={(value) =>
                                    location.setSelectedProvincia(Number(value))
                                }
                                placeholder="Seleccioná una provincia"
                            />

                            <Controller
                                control={control}
                                name="loc_id"
                                render={({ field }) => (
                                    <Select
                                        label="Localidad"
                                        options={location.localidadOptions}
                                        value={field.value || ''}
                                        onChange={(value) => {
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

                    <Input
                        type="number"
                        label="Relación de puntos ($1 = X puntos)"
                        icon={<Coins />}
                        step="0.01"
                        disabled={!isEditing}
                        readOnly={!isEditing}
                        error={errors.suc_relacion_puntos?.message}
                        {...register('suc_relacion_puntos', { valueAsNumber: true })}
                    />

                    {displayData.suc_color ? (
                        <Input
                            type="text"
                            label="Color del tema"
                            value={displayData.suc_color}
                            disabled
                            readOnly
                        />
                    ) : null}

                    {isEditing ? (
                        <div className="flex flex-wrap gap-3 pt-2">
                            <Button type="submit" disabled={isSaving}>
                                {isSaving
                                    ? COMMERCE_PAGE.savingButton
                                    : COMMERCE_PAGE.saveButton}
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={cancelEdit}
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
        </>
    );
}
