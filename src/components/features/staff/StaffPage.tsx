'use client';

import { useCallback, useState } from 'react';
import { UserPlus, X } from 'lucide-react';
import EncargadoPageBody from '@/components/layouts/encargado/EncargadoPageBody';
import EncargadoPageHeader from '@/components/layouts/encargado/EncargadoPageHeader';
import CreateStaffForm from './CreateStaffForm';
import StaffLimitBanner from './StaffLimitBanner';
import StaffListPanel from './StaffListPanel';
import StaffSuccessPanel from './StaffSuccessPanel';
import { STAFF_PAGE, STAFF_LIST_COPY } from '@/lib/business/staff';
import { useStaffPageFlow } from '@/hooks/staff/useStaffPageFlow';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
import { FlowModalShell } from '@/components/modals/FlowModalShell';
import { PANEL_CONTROL_RADIUS, panelToolbarBtnClass } from '@/lib/ui/panelChrome';
import { cn } from '@/utils/utils';

export default function StaffPage() {
    const [altaOpen, setAltaOpen] = useState(false);
    const {
        phase,
        createdUser,
        limitGate,
        submitError,
        isSubmitting,
        submit,
        reset,
    } = useStaffPageFlow();

    const closeAlta = useCallback(() => {
        setAltaOpen(false);
        reset();
    }, [reset]);

    const { isMounted, isClosing, handleClose } = useAnimatedModal(
        altaOpen,
        closeAlta
    );

    const openAlta = () => {
        reset();
        setAltaOpen(true);
    };

    return (
        <>
            <div className="flex shrink-0 flex-wrap items-start justify-between gap-3 mb-4">
                <EncargadoPageHeader
                    title={STAFF_PAGE.title}
                    subtitle={STAFF_PAGE.subtitle}
                    className="mb-0"
                />
                <button
                    type="button"
                    onClick={openAlta}
                    disabled={!limitGate.canCreate}
                    title={
                        !limitGate.canCreate
                            ? limitGate.reason ?? undefined
                            : STAFF_LIST_COPY.tabAlta
                    }
                    className={cn(panelToolbarBtnClass('primary'), 'shrink-0 gap-1.5')}
                >
                    <UserPlus size={16} aria-hidden />
                    {STAFF_LIST_COPY.tabAlta}
                </button>
            </div>

            <EncargadoPageBody className="max-w-4xl space-y-4 pb-4">
                <StaffLimitBanner limitGate={limitGate} />
                <StaffListPanel />
            </EncargadoPageBody>

            <FlowModalShell
                isMounted={isMounted}
                isClosing={isClosing}
                onClose={handleClose}
                label="Alta de usuario"
                closeOnEscape={!isSubmitting}
            >
                <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[var(--lp-color-border)] px-4 py-3.5 sm:px-5">
                    <div className="min-w-0">
                        <h2 className="text-xl font-semibold text-[var(--lp-color-text)] md:text-2xl">
                            Nuevo usuario
                        </h2>
                        <p className="mt-1 text-sm text-[var(--lp-color-text-secondary)]">
                            Completá los datos. El usuario de acceso se genera automáticamente.
                        </p>
                    </div>
                    <button
                        type="button"
                        aria-label="Cerrar"
                        disabled={isSubmitting}
                        onClick={handleClose}
                        className={cn(
                            'flex size-9 shrink-0 items-center justify-center text-[var(--lp-color-text-secondary)] transition-colors hover:bg-[var(--lp-color-surface-subtle)] hover:text-[var(--lp-color-text)] disabled:opacity-40',
                            PANEL_CONTROL_RADIUS
                        )}
                    >
                        <X className="size-5" strokeWidth={2} />
                    </button>
                </div>

                {phase === 'success' && createdUser ? (
                    <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5">
                        <StaffSuccessPanel
                            createdUser={createdUser}
                            onAddAnother={reset}
                            onDone={handleClose}
                        />
                    </div>
                ) : (
                    <CreateStaffForm
                        onSubmit={submit}
                        isSubmitting={isSubmitting}
                        limitGate={limitGate}
                        submitError={submitError}
                        onCancel={handleClose}
                    />
                )}
            </FlowModalShell>
        </>
    );
}
