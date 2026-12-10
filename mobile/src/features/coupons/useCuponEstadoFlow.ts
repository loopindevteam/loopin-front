// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-01).
import { useCallback, useState } from 'react';
import { ApiDomainError } from '@loopin/api-client';
import { CODIGO_ESTADO } from '@loopin/api-contracts';
import { useOverlay } from '@/context/OverlayContext';
import {
  canChangeCuponEstado,
  getValidEstadoTargets,
} from '@/features/coupons/cuponEstado';
import {
  useUpdateEstadoCuponPromocion,
  useUpdateEstadoCuponPuntos,
} from '@/hooks/encargado/useCupones';

export type CuponEstadoTarget = {
  codId: number;
  codigoPublico: string;
  estCodId: number;
  estCodNom: string;
  tipo: 'promocion' | 'puntos';
};

export function useCuponEstadoFlow() {
  const overlay = useOverlay();
  const updatePromocion = useUpdateEstadoCuponPromocion();
  const updatePuntos = useUpdateEstadoCuponPuntos();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [target, setTarget] = useState<CuponEstadoTarget | null>(null);
  const [selectedEstado, setSelectedEstado] = useState<number | null>(null);

  const isPending = updatePromocion.isPending || updatePuntos.isPending;
  const validTargets = target ? getValidEstadoTargets(target.estCodId) : [];

  const openChangeEstado = useCallback((next: CuponEstadoTarget) => {
    if (!canChangeCuponEstado(next.estCodId)) return;
    setTarget(next);
    setSelectedEstado(null);
    setSheetOpen(true);
  }, []);

  const closeSheet = useCallback(() => {
    setSheetOpen(false);
    setTarget(null);
    setSelectedEstado(null);
  }, []);

  const applyEstado = useCallback(
    async (nuevoEstado: number) => {
      if (!target) return;
      try {
        if (target.tipo === 'promocion') {
          await updatePromocion.mutateAsync({ codId: target.codId, nuevoEstado });
        } else {
          await updatePuntos.mutateAsync({ codId: target.codId, nuevoEstado });
        }
        closeSheet();
        overlay.toast({ message: 'Estado actualizado.', variant: 'success' });
      } catch (error) {
        const message =
          error instanceof ApiDomainError
            ? error.message
            : 'No pudimos actualizar el estado.';
        overlay.toast({ message, variant: 'error' });
        throw error;
      }
    },
    [target, updatePromocion, updatePuntos, closeSheet, overlay],
  );

  const confirmChange = useCallback(() => {
    if (!target || selectedEstado == null) return;

    if (selectedEstado === CODIGO_ESTADO.CANCELADO) {
      overlay.confirm({
        title: 'Cancelar cupón',
        message:
          'Esta acción es irreversible. El cupón no podrá volver a usarse ni reactivarse.',
        confirmLabel: 'Cancelar cupón',
        variant: 'danger',
        onConfirm: () => applyEstado(selectedEstado),
      });
      return;
    }

    void applyEstado(selectedEstado);
  }, [target, selectedEstado, overlay, applyEstado]);

  return {
    sheetOpen,
    target,
    selectedEstado,
    setSelectedEstado,
    validTargets,
    isPending,
    openChangeEstado,
    closeSheet,
    confirmChange,
  };
}
