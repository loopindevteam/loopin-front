'use client';

import { useMemo, useState } from 'react';
import { UserPlus, Users } from 'lucide-react';
import EncargadoPageBody from '@/components/layouts/encargado/EncargadoPageBody';
import EncargadoPageHeader from '@/components/layouts/encargado/EncargadoPageHeader';
import { TableViewTabs } from '@/components/table/TableViewTabs';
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

    const tabOptions = useMemo(
        () =>
            [
                {
                    value: 'alta' as const,
                    label: STAFF_LIST_COPY.tabAlta,
                    icon: UserPlus,
                },
                {
                    value: 'equipo' as const,
                    label: STAFF_LIST_COPY.tabEquipo,
                    icon: Users,
                },
            ] as const,
        []
    );

    return (
        <>
            <EncargadoPageHeader
                title={STAFF_PAGE.title}
                subtitle={STAFF_PAGE.subtitle}
            />

            <EncargadoPageBody className="max-w-4xl space-y-6 pb-4">
                <div className="flex flex-wrap gap-2">
                    <TableViewTabs
                        value={tab}
                        onChange={setTab}
                        options={tabOptions}
                    />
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
                                    <p className="text-sm text-red-600">
                                        {submitError}
                                    </p>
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
