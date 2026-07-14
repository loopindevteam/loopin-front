'use client';

import { User, Mail, Phone, CreditCard, MapPin } from 'lucide-react';
import { Controller } from 'react-hook-form';
import Button from '@/components/ui/buttons/Button';
import Input from '@/components/ui/inputs/Input';
import { Select } from '@/components/ui/inputs/Select';
import { PROFILE_PAGE } from '@/lib/business/profile';
import { useProfileEditFlow } from '@/hooks/profile/useProfileEditFlow';

export default function ProfileEditForm() {
    const {
        form,
        isLoading,
        isEditing,
        setIsEditing,
        email,
        dni,
        username,
        location,
        handleSave,
        cancelEdit,
        isSaving,
    } = useProfileEditFlow();

    const { register, control, formState: { errors }, watch } = form;
    const watchedLocId = watch('usu_loc_id');

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-40 text-gray-500">
                Cargando perfil...
            </div>
        );
    }

    return (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-[var(--violet)] rounded-lg flex items-center justify-center">
                        <User className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                            {PROFILE_PAGE.title}
                        </h3>
                        <p className="text-sm text-gray-500">{PROFILE_PAGE.subtitle}</p>
                    </div>
                </div>
                {!isEditing ? (
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setIsEditing(true)}
                    >
                        {PROFILE_PAGE.editButton}
                    </Button>
                ) : null}
            </div>

            <form onSubmit={handleSave} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                        type="text"
                        label="Nombre"
                        disabled={!isEditing}
                        readOnly={!isEditing}
                        error={errors.usu_nombre?.message}
                        {...register('usu_nombre')}
                    />
                    <Input
                        type="text"
                        label="Apellido"
                        disabled={!isEditing}
                        readOnly={!isEditing}
                        error={errors.usu_apellido?.message}
                        {...register('usu_apellido')}
                    />
                </div>

                <Input
                    type="text"
                    label="Usuario"
                    value={username}
                    disabled
                    readOnly
                />

                <Input
                    type="email"
                    label="Email"
                    icon={<Mail />}
                    value={email}
                    disabled
                    readOnly
                />

                <Input
                    type="text"
                    label="DNI"
                    icon={<CreditCard />}
                    value={dni}
                    disabled
                    readOnly
                />

                <Input
                    type="text"
                    label="Celular"
                    icon={<Phone />}
                    disabled={!isEditing}
                    readOnly={!isEditing}
                    error={errors.usu_cel?.message}
                    {...register('usu_cel')}
                />

                {isEditing ? (
                    <>
                        <Select
                            label="Provincia"
                            icon={<MapPin />}
                            options={location.provinciaOptions}
                            value={location.selectedProvincia ?? ''}
                            onChange={(value) =>
                                location.setSelectedProvincia(Number(value))
                            }
                            placeholder="Seleccioná una provincia"
                        />
                        <Controller
                            control={control}
                            name="usu_loc_id"
                            render={({ field }) => (
                                <Select
                                    label="Localidad"
                                    icon={<MapPin />}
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
                                    error={errors.usu_loc_id?.message}
                                />
                            )}
                        />
                    </>
                ) : (
                    <Input
                        type="text"
                        label="Localidad"
                        icon={<MapPin />}
                        value={
                            location.localidades.find(
                                (loc) => loc.loc_id === watchedLocId
                            )?.loc_nom ?? '—'
                        }
                        disabled
                        readOnly
                    />
                )}

                {isEditing ? (
                    <div className="flex flex-wrap gap-3 pt-2">
                        <Button type="submit" disabled={isSaving}>
                            {isSaving
                                ? PROFILE_PAGE.savingButton
                                : PROFILE_PAGE.saveButton}
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={cancelEdit}
                            disabled={isSaving}
                        >
                            {PROFILE_PAGE.cancelButton}
                        </Button>
                    </div>
                ) : null}
            </form>
        </div>
    );
}
