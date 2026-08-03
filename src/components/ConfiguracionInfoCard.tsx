import React from 'react';
import { Store, MapPin, Palette } from 'lucide-react';
import Input from './ui/inputs/Input';
import RelacionPuntosInput from './ui/inputs/RelacionPuntosInput';
import { Sucursal } from '@/types/sucursal';

interface ConfiguracionInfoCardProps {
    data: Sucursal;
    isEditing: boolean;
    onRelacionChange?: (relacion: number) => void;
}

export const ConfiguracionInfoCard: React.FC<ConfiguracionInfoCardProps> = ({
    data,
    isEditing,
    onRelacionChange,
}) => {
    const relacion = Number(data.suc_relacion_puntos) || 0;

    return (
        <div className="bg-[var(--lp-color-surface)] rounded-[var(--lp-radius-lg)] border border-[var(--lp-color-border)] p-6">
            <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-[var(--violet)] rounded-lg flex items-center justify-center">
                    <Store className="w-5 h-5 text-white" />
                </div>
                <div>
                    <h3 className="text-lg font-semibold text-[var(--lp-color-text)]">
                        Información del comercio
                    </h3>
                    <p className="text-sm text-[var(--lp-color-text-secondary)]">
                        Datos principales del establecimiento
                    </p>
                </div>
            </div>

            <div className="space-y-4">
                <div>
                    {isEditing ? (
                        <Input
                            type="text"
                            label="Nombre del comercio"
                            defaultValue={data.suc_nom}
                            disabled
                        />
                    ) : (
                        <Input
                            type="text"
                            label="Nombre del comercio"
                            value={data.suc_nom}
                            disabled
                            readOnly
                        />
                    )}
                </div>

                <div>
                    {isEditing ? (
                        <Input
                            type="text"
                            label="Dirección"
                            icon={<MapPin />}
                            defaultValue={data.suc_dir}
                        />
                    ) : (
                        <Input
                            type="text"
                            label="Dirección"
                            icon={<MapPin />}
                            value={data.suc_dir}
                            disabled
                            readOnly
                        />
                    )}
                </div>

                <RelacionPuntosInput
                    value={relacion}
                    onChange={onRelacionChange}
                    disabled={!isEditing}
                    readOnly={!isEditing}
                />

                <div>
                    {isEditing ? (
                        <>
                            <label htmlFor="suc-color-picker" className="block text-sm font-medium text-gray-500 mb-2">
                                <Palette className="w-4 h-4 inline mr-1" />
                                Color del tema
                            </label>
                            <div className="flex items-center space-x-3">
                                <input
                                    id="suc-color-picker"
                                    type="color"
                                    defaultValue={data.suc_color}
                                    aria-label="Color del tema"
                                    className="w-12 h-11 border border-gray-300 rounded-lg cursor-pointer"
                                />
                                <Input
                                    type="text"
                                    defaultValue={data.suc_color}
                                    className="flex-1"
                                />
                            </div>
                        </>
                    ) : (
                        <div>
                            <span className="block text-sm font-medium text-gray-400 mb-2">
                                <Palette className="w-4 h-4 inline mr-1" />
                                Color del tema
                            </span>
                            <div className="flex items-center space-x-3">
                                <div
                                    className="w-12 h-11 rounded border border-gray-300"
                                    style={{ backgroundColor: data.suc_color }}
                                ></div>
                                <Input
                                    type="text"
                                    value={data.suc_color}
                                    disabled
                                    readOnly
                                    className="flex-1"
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
