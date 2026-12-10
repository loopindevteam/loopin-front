// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-01, C-12).
import { mobileQueryKeys } from '@loopin/query-core';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ApiDomainError } from '@loopin/api-client';
import { usePublicationApi } from '@/api/usePublicationApi';
import { useOverlay } from '@/context/OverlayContext';

const AUTO_MODERATION_REFETCH_MS = 4_000;

export function useRequestBusinessPublication() {
  const api = usePublicationApi();
  const queryClient = useQueryClient();
  const overlay = useOverlay();

  return useMutation({
    mutationFn: async (businessName: string) => {
      return api.requestBusinessPublication({
        id_tip_sol: 1,
        id_tip_acc: 2,
        pro_id: null,
        sol_pub_content: businessName.trim() || 'Solicitud de publicación del comercio',
        moderacion_automatica: false,
      });
    },
    retry: false,
    onSuccess: async (response) => {
      await queryClient.invalidateQueries({
        queryKey: mobileQueryKeys.encargado.businessStatus.sucursal(),
      });
      await queryClient.invalidateQueries({
        queryKey: mobileQueryKeys.encargado.businessStatus.compliance(),
      });
      setTimeout(() => {
        void queryClient.invalidateQueries({
          queryKey: mobileQueryKeys.encargado.businessStatus.sucursal(),
        });
      }, AUTO_MODERATION_REFETCH_MS);
      overlay.toast({
        message: response.mensaje || 'Comercio enviado a revisión',
        variant: 'success',
      });
    },
    onError: (error) => {
      const message =
        error instanceof ApiDomainError
          ? error.message
          : 'No se pudo enviar el comercio a revisión';
      overlay.toast({ message, variant: 'error' });
    },
  });
}
