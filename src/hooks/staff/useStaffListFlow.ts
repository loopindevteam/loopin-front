'use client';

import { useCallback, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
    useStaffList,
    useUpdateBusinessUserStatus,
} from '@/hooks/business/useStaff';
import { usePlanEcosystem } from '@/components/business/plan';
import { useAuthStore } from '@/stores/useAuthStore';
import {
    findStaffLimitUsage,
    isStaffMemberSelf,
    resolveStaffLimitGate,
    STAFF_LIST_COPY,
} from '@/lib/business/staff';
import { resolvePlanLimitMutationMessage } from '@/lib/business/plan';
import { ApiDomainError } from '@/types/api/domain-error';
import type { BusinessStaffMember } from '@/types/domain/staff';

function resolveStatusError(error: unknown, activating: boolean): string {
    if (error instanceof ApiDomainError) {
        if (error.status === 502 || error.status === 503) {
            return STAFF_LIST_COPY.syncRetry;
        }
        if (error.status === 409) {
            if (activating) {
                return (
                    resolvePlanLimitMutationMessage(error, 'staff') ??
                    error.message
                );
            }
            return error.message || STAFF_LIST_COPY.lastEncargado;
        }
        return error.message;
    }
    if (error instanceof Error) return error.message;
    return 'No se pudo actualizar el usuario';
}

export function useStaffListFlow() {
    const listQuery = useStaffList(true);
    const updateMutation = useUpdateBusinessUserStatus();
    const { limitUsage, refreshCompliance } = usePlanEcosystem();
    const profile = useAuthStore((state) => {
        const authState = state.state;
        return authState.type === 'AUTHENTICATED' ? authState.profile : null;
    });
    const firebaseUid = useAuthStore((state) => state.getUser()?.uid ?? null);
    const sessionEmail =
        useAuthStore((state) => {
            const authState = state.state;
            const profileMail =
                authState.type === 'AUTHENTICATED'
                    ? authState.profile?.usuario?.usu_mail
                    : null;
            return profileMail ?? state.getUser()?.email ?? null;
        });
    const currentUserId = profile?.usuario?.usu_id ?? firebaseUid;
    const [pendingId, setPendingId] = useState<string | null>(null);

    const staffLimit = useMemo(
        () => findStaffLimitUsage(limitUsage),
        [limitUsage]
    );
    const limitGate = useMemo(
        () => resolveStaffLimitGate(staffLimit),
        [staffLimit]
    );

    const members = listQuery.data?.data ?? [];

    const isSelfMember = useCallback(
        (member: BusinessStaffMember) =>
            isStaffMemberSelf(member, {
                profileUserId: profile?.usuario?.usu_id,
                firebaseUid,
                email: sessionEmail,
            }),
        [firebaseUid, profile?.usuario?.usu_id, sessionEmail]
    );

    const setActive = useCallback(
        async (member: BusinessStaffMember, usu_activo: boolean) => {
            if (isSelfMember(member) && !usu_activo) {
                toast.error(STAFF_LIST_COPY.selfDeactivate);
                return;
            }
            if (usu_activo && !limitGate.canCreate) {
                toast.error(limitGate.reason ?? 'Límite de staff alcanzado');
                return;
            }

            setPendingId(member.usu_id);
            try {
                await updateMutation.mutateAsync({
                    usuId: member.usu_id,
                    request: { usu_activo },
                });
                toast.success(
                    usu_activo
                        ? 'Usuario reactivado'
                        : 'Usuario desactivado'
                );
                await refreshCompliance?.();
            } catch (error) {
                toast.error(resolveStatusError(error, usu_activo));
            } finally {
                setPendingId(null);
            }
        },
        [
            isSelfMember,
            limitGate.canCreate,
            limitGate.reason,
            refreshCompliance,
            updateMutation,
        ]
    );

    return {
        members,
        isLoading: listQuery.isLoading,
        isError: listQuery.isError,
        error: listQuery.error,
        refetch: listQuery.refetch,
        pendingId,
        limitGate,
        setActive,
        currentUserId,
        isSelfMember,
    };
}
