import { useMemo } from "react";
import { useCodigoGenerado } from "@/hooks/useCodigoGenerado";
import CuponCard from "./CuponCard";
import CardCuponContainerSkeleton from "@/components/skeletons/CardCuponContainerSkeleton";
import EmptyState from "@/components/ui/EmptyState";
import { Ticket } from "lucide-react";

interface CardCuponContainerProps {
    tipo?: 'activos' | 'inactivos';
}

export default function CardCuponContainer({ tipo = 'activos' }: CardCuponContainerProps) {
    const { codigosActivos, codigosInactivos, loadingCodigos, errorCodigos } = useCodigoGenerado(null, tipo);

    const codigos = tipo === 'activos' ? codigosActivos : codigosInactivos;
    const codigosReversed = useMemo(() => [...codigos].reverse(), [codigos]);

    if (loadingCodigos || errorCodigos) {
        return <CardCuponContainerSkeleton />;
    }

    if (codigos.length === 0) {
        const mensaje = tipo === 'activos'
            ? "No tenés disponibles"
            : "No tenés utilizados";

        return <EmptyState icon={Ticket} message={mensaje} compact />;
    }

    return (
        <div className="flex w-full gap-3 overflow-hidden overflow-x-auto pb-1.5 pt-1.5">
            {codigosReversed.map((codigo) => (
                <CuponCard
                    codigo={codigo}
                    key={codigo.cod_publico ?? `${codigo.pro_id}-${codigo.suc_id}`}
                    tipo={tipo}
                />
            ))}
        </div>
    );
}
