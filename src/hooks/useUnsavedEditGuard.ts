'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useUnsavedEditRegistry } from '@/context/UnsavedEditGuardContext';

export interface UseUnsavedEditGuardArgs {
    id: string;
    /** Inline edit mode is open. */
    active: boolean;
    /** Form has unsaved field changes (e.g. RHF isDirty). */
    dirty: boolean;
    /**
     * Persist changes. Resolves on success.
     * Throw / reject to keep the dialog open (e.g. deferred confirm modal).
     */
    onSave: () => void | Promise<void>;
    /** Reset form and exit edit mode. */
    onDiscard: () => void;
}

export function useUnsavedEditGuard({
    id,
    active,
    dirty,
    onSave,
    onDiscard,
}: UseUnsavedEditGuardArgs) {
    const { register } = useUnsavedEditRegistry();
    const blocked = active && dirty;

    const [dialogOpen, setDialogOpen] = useState(false);
    const [saving, setSaving] = useState(false);
    const pendingProceedRef = useRef<(() => void) | null>(null);

    const openDialog = useCallback((proceed: (() => void) | null) => {
        pendingProceedRef.current = proceed;
        setDialogOpen(true);
    }, []);

    const requestLeave = useCallback(
        (proceed: () => void) => {
            if (!blocked) {
                proceed();
                return;
            }
            openDialog(proceed);
        },
        [blocked, openDialog]
    );

    const confirmExitEdit = useCallback(() => {
        if (!active) return;
        if (!dirty) {
            onDiscard();
            return;
        }
        openDialog(null);
    }, [active, dirty, onDiscard, openDialog]);

    useEffect(() => {
        return register({ id, blocked, requestLeave });
    }, [blocked, id, register, requestLeave]);

    useEffect(() => {
        if (!blocked) return;
        const onBeforeUnload = (event: BeforeUnloadEvent) => {
            event.preventDefault();
            event.returnValue = '';
        };
        window.addEventListener('beforeunload', onBeforeUnload);
        return () => window.removeEventListener('beforeunload', onBeforeUnload);
    }, [blocked]);

    const stay = useCallback(() => {
        pendingProceedRef.current = null;
        setDialogOpen(false);
    }, []);

    const discard = useCallback(() => {
        const proceed = pendingProceedRef.current;
        pendingProceedRef.current = null;
        setDialogOpen(false);
        onDiscard();
        proceed?.();
    }, [onDiscard]);

    const save = useCallback(async () => {
        setSaving(true);
        try {
            await onSave();
            const proceed = pendingProceedRef.current;
            pendingProceedRef.current = null;
            setDialogOpen(false);
            proceed?.();
        } catch (error) {
            if (
                error instanceof Error &&
                error.message === 'RELACION_CONFIRM_REQUIRED'
            ) {
                pendingProceedRef.current = null;
                setDialogOpen(false);
            }
            // Keep dialog open for validation / save errors.
        } finally {
            setSaving(false);
        }
    }, [onSave]);

    return {
        blocked,
        requestLeave,
        confirmExitEdit,
        dialog: {
            open: dialogOpen,
            saving,
            onStay: stay,
            onDiscard: discard,
            onSave: save,
        },
    };
}
