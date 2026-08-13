import React from 'react';
import {
    Users,
    ShoppingBag,
    Ticket,
    Gift,
    ChefHat,
    Shield,
    type LucideIcon,
} from 'lucide-react';

const EMPTY_ICON_CLASS =
    'w-8 h-8 sm:w-10 sm:h-10 mx-auto mb-2 sm:mb-3 text-gray-300';

function TableEmptyIcon({ icon: Icon }: { icon: LucideIcon }) {
    return <Icon className={EMPTY_ICON_CLASS} aria-hidden />;
}

/** Iconos alineados con SideBarEncargado */
export const TABLE_EMPTY_ICONS = {
    clientes: <TableEmptyIcon icon={Users} />,
    ventas: <TableEmptyIcon icon={ShoppingBag} />,
    codigos: <TableEmptyIcon icon={Ticket} />,
    canjes: <TableEmptyIcon icon={Gift} />,
    productos: <TableEmptyIcon icon={ChefHat} />,
    moderacion: <TableEmptyIcon icon={Shield} />,
} as const;
