import type { LucideIcon } from 'lucide-react';
import { Coins, Target, User } from 'lucide-react';
import { TipoHistorialCanje } from '@/types/canje';

type TipoVistaOption = {
    value: TipoHistorialCanje;
    label: string;
    Icon: LucideIcon;
    description: string;
};

export const TIPO_VISTA_OPTIONS: readonly TipoVistaOption[] = [
    { value: 'encargado', label: 'Encargado', Icon: User, description: 'Canjes realizados por encargado' },
    { value: 'promocion', label: 'Promocionales', Icon: Target, description: 'Canjes de cupones promocionales' },
    { value: 'puntos', label: 'Puntos', Icon: Coins, description: 'Canjes de cupones de puntos' },
];

export function getCanjeTipoVistaText(tipo: TipoHistorialCanje): string {
    const option = TIPO_VISTA_OPTIONS.find((opt) => opt.value === tipo);
    return option ? option.label : tipo;
}
