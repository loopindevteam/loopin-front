'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
    approvePublicationAction,
    rejectPublicationAction,
} from '@/actions/business-features/publication';
import { businessQueryKeys } from '@/lib/react-query/businessQueryKeys';
import {
    ADMIN_MODERATION_COPY,
    resolveDecisionPayload,
} from '@/lib/business/adminModeration';
import { unwrapActionResult } from '@/types/api/action-result';

async function invalidateInbox(
    queryClient: ReturnType<typeof useQueryClient>
) {
    await queryClient.invalidateQueries({
        queryKey: businessQueryKeys.publication.requests(),
    });
}

export function useAdminModerationDecision() {
    const queryClient = useQueryClient();

    const approve = useMutation({
        mutationFn: async (requestId: number) =>
            unwrapActionResult(
                await approvePublicationAction(
                    requestId,
                    resolveDecisionPayload()
                )
            ),
        retry: false,
        onSuccess: async () => {
            await invalidateInbox(queryClient);
            toast.success(ADMIN_MODERATION_COPY.toasts.approved);
        },
    });

    const reject = useMutation({
        mutationFn: async ({
            requestId,
            comment,
        }: {
            requestId: number;
            comment?: string | null;
        }) =>
            unwrapActionResult(
                await rejectPublicationAction(
                    requestId,
                    resolveDecisionPayload({ comment })
                )
            ),
        retry: false,
        onSuccess: async () => {
            await invalidateInbox(queryClient);
            toast.success(ADMIN_MODERATION_COPY.toasts.rejected);
        },
    });

    return {
        approve,
        reject,
        isBusy: approve.isPending || reject.isPending,
    };
}
