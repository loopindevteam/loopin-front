'use client';

import toast from 'react-hot-toast';
import { useQueryClient } from '@tanstack/react-query';
import AccountStatusStrip from '@/components/business/status/AccountStatusStrip';
import { useRequestBusinessPublication } from '@/hooks/business/usePublication';
import { useComercioData } from '@/hooks/useComercioEncargado';
import { ApiDomainError } from '@/types/api/domain-error';

export default function AccountStatusStripContainer() {
    const queryClient = useQueryClient();
    const { comercioData, refetchComercio } = useComercioData();
    const requestPublication = useRequestBusinessPublication();

    const handleRepublishCommerce = () => {
        const toastId = toast.loading('Enviando comercio a revisión...');
        void requestPublication
            .mutateAsync({
                id_tip_sol: 1,
                id_tip_acc: 2,
                pro_id: null,
                sol_pub_content:
                    comercioData?.suc_nom?.trim() ||
                    'Solicitud de publicación del comercio',
                moderacion_automatica: false,
            })
            .then(async (response) => {
                await Promise.all([
                    refetchComercio(),
                    queryClient.invalidateQueries({
                        queryKey: ['sucursal-encargado'],
                    }),
                ]);
                toast.success(
                    response.mensaje || 'Comercio enviado a revisión',
                    { id: toastId }
                );
            })
            .catch((error: unknown) => {
                const message =
                    error instanceof ApiDomainError
                        ? error.message
                        : 'No se pudo enviar el comercio a revisión';
                toast.error(message, { id: toastId });
            });
    };

    return (
        <AccountStatusStrip onRepublishCommerce={handleRepublishCommerce} />
    );
}
