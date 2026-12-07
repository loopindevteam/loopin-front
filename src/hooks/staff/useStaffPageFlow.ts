'use client';

import { useCallback, useMemo, useState } from 'react';
import { useCreateBusinessUser } from '@/hooks/business/useStaff';
import { usePlanEcosystem } from '@/components/business/plan';
import {
    findStaffLimitUsage,
    mapStaffFormValues,
    resolveStaffLimitGate,
    STAFF_SERVER_FIELDS,
    type StaffFormValues,
} from '@/lib/business/staff';
import { isFullyMarked } from '@/lib/forms/applyServerErrors';
import { resolvePlanLimitMutationMessage } from '@/lib/business/plan';
import { ApiDomainError } from '@/types/api/domain-error';
import type { CreateBusinessUserResponse } from '@/types/domain/staff';

export type StaffPagePhase = 'form' | 'success';

function resolveSubmitErrorMessage(error: unknown): string {
    const planLimitMessage = resolvePlanLimitMutationMessage(error, 'staff');
    if (planLimitMessage) return planLimitMessage;
    if (error instanceof ApiDomainError) return error.message;
    if (error instanceof Error) return error.message;
    return 'No se pudo crear el usuario';
}

export function useStaffPageFlow() {
    const { limitUsage } = usePlanEcosystem();
    const createMutation = useCreateBusinessUser();
    const [phase, setPhase] = useState<StaffPagePhase>('form');
    const [createdUser, setCreatedUser] = useState<CreateBusinessUserResponse | null>(
        null
    );
    const [submitError, setSubmitError] = useState<string | null>(null);

    const staffLimit = useMemo(
        () => findStaffLimitUsage(limitUsage),
        [limitUsage]
    );

    const limitGate = useMemo(
        () => resolveStaffLimitGate(staffLimit),
        [staffLimit]
    );

    const submit = useCallback(
        async (values: StaffFormValues) => {
            setSubmitError(null);
            try {
                const response = await createMutation.mutateAsync(
                    mapStaffFormValues(values)
                );
                setCreatedUser(response);
                setPhase('success');
            } catch (error) {
                // Si el formulario marca todos los campos rechazados, sin aviso arriba.
                if (!isFullyMarked(error, STAFF_SERVER_FIELDS)) {
                    setSubmitError(resolveSubmitErrorMessage(error));
                }
                throw error;
            }
        },
        [createMutation]
    );

    const reset = useCallback(() => {
        setPhase('form');
        setCreatedUser(null);
        setSubmitError(null);
    }, []);

    return {
        phase,
        createdUser,
        limitGate,
        staffLimit,
        submitError,
        isSubmitting: createMutation.isPending,
        submit,
        reset,
    };
}
