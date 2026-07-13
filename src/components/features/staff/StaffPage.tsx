'use client';

import { useState } from 'react';
import EncargadoPageBody from '@/components/layouts/encargado/EncargadoPageBody';
import EncargadoPageHeader from '@/components/layouts/encargado/EncargadoPageHeader';
import CreateStaffForm from './CreateStaffForm';
import StaffLimitBanner from './StaffLimitBanner';
import StaffListPanel from './StaffListPanel';
import StaffSuccessPanel from './StaffSuccessPanel';
import { STAFF_PAGE } from '@/lib/business/staff';
import { STAFF_LIST_COPY } from '@/lib/business/staff/staffListConstants';
import { useStaffPageFlow } from '@/hooks/staff/useStaffPageFlow';

type StaffTab = 'alta' | 'equipo';

export default function StaffPage() {
    const [tab, setTab] = useState<StaffTab>('alta');
    const {
        phase,
        createdUser,
        limitGate,
        submitError,
        isSubmitting,
        submit,
        reset,
    } = useStaffPageFlow();

    return (
        <>
            <EncargadoPageHeader
                title={STAFF_PAGE.title}
                subtitle={STAFF_PAGE.subtitle}
            />

            <EncargadoPageBody className="max-w-2xl space-y-6 pb-4">
                <div className="flex gap-2 border-b border-gray-200">
                    <button
                        type="button"
                        onClick={() => setTab('alta')}
                        className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px ${
                            tab === 'alta'
                                ? 'border-[var(--violet)] text-[var(--violet)]'
                                : 'border-transparent text-gray-500 hover:text-gray-700'
                        }`}
                    >
                        {STAFF_LIST_COPY.tabAlta}
                    </button>
                    <button
                        type="button"
                        onClick={() => setTab('equipo')}
                        className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px ${
                            tab === 'equipo'
                                ? 'border-[var(--violet)] text-[var(--violet)]'
                                : 'border-transparent text-gray-500 hover:text-gray-700'
                        }`}
                    >
                        {STAFF_LIST_COPY.tabEquipo}
                    </button>
                </div>

                {tab === 'equipo' ? (
                    <StaffListPanel />
                ) : (
                    <>
                        <StaffLimitBanner limitGate={limitGate} />

                        {phase === 'success' && createdUser ? (
                            <StaffSuccessPanel
                                createdUser={createdUser}
                                onAddAnother={reset}
                            />
                        ) : (
                            <>
                                {submitError ? (
                                    <p className="text-sm text-red-600">{submitError}</p>
                                ) : null}
                                <CreateStaffForm
                                    onSubmit={submit}
                                    isSubmitting={isSubmitting}
                                    limitGate={limitGate}
                                    submitError={submitError}
                                />
                            </>
                        )}
                    </>
                )}
            </EncargadoPageBody>
        </>
    );
}
