'use client';

import { useMemo } from 'react';
import { useCodigoGenerado } from '@/hooks/useCodigoGenerado';
import Section from '@/components/Section';
import CuponCard from '@/components/features/coupons/CuponCard';
import CardCuponContainerSkeleton from '@/components/skeletons/CardCuponContainerSkeleton';

type ComercioActiveCouponsSectionProps = {
  sucursalId: number;
  negocioId: number;
  comercioNombre: string;
};

/**
 * Active client coupons for a single commerce.
 * Hidden when the filtered list is empty (no empty state).
 */
export default function ComercioActiveCouponsSection({
  sucursalId,
  negocioId,
  comercioNombre,
}: ComercioActiveCouponsSectionProps) {
  const { codigosActivos, loadingCodigos, errorCodigos } = useCodigoGenerado(null, 'activos');

  const cupones = useMemo(
    () =>
      [...codigosActivos]
        .filter(
          (codigo) =>
            Number(codigo.suc_id) === Number(sucursalId) &&
            Number(codigo.neg_id) === Number(negocioId)
        )
        .reverse(),
    [codigosActivos, sucursalId, negocioId]
  );

  if (!loadingCodigos && !errorCodigos && cupones.length === 0) {
    return null;
  }

  const nombre = comercioNombre.trim() || 'este comercio';

  return (
    <Section title={`Tus cupones en ${nombre}`}>
      {loadingCodigos || errorCodigos ? (
        <CardCuponContainerSkeleton />
      ) : (
        <div className="flex w-full gap-3 overflow-x-auto overflow-hidden pb-1.5 pt-1.5">
          {cupones.map((codigo) => (
            <CuponCard
              codigo={codigo}
              key={codigo.cod_publico ?? `${codigo.pro_id}-${codigo.suc_id}`}
              tipo="activos"
            />
          ))}
        </div>
      )}
    </Section>
  );
}
