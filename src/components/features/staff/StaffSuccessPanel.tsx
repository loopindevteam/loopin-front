'use client';

import { CheckCircle2 } from 'lucide-react';
import { STAFF_SUCCESS, staffRoleLabel } from '@/lib/business/staff';
import type { CreateBusinessUserResponse } from '@/types/domain/staff';
import { PANEL_CONTROL_RADIUS, panelToolbarBtnClass } from '@/lib/ui/panelChrome';
import { cn } from '@/utils/utils';

interface StaffSuccessPanelProps {
    createdUser: CreateBusinessUserResponse;
    onAddAnother: () => void;
    onDone?: () => void;
}

export default function StaffSuccessPanel({
    createdUser,
    onAddAnother,
    onDone,
}: StaffSuccessPanelProps) {
    const { data } = createdUser;

    return (
        <div className="space-y-4">
            <div
                className={cn(
                    'border border-[var(--lp-color-success-border)] bg-[var(--lp-color-success-surface)] p-4',
                    PANEL_CONTROL_RADIUS
                )}
            >
                <div className="flex items-start gap-3">
                    <CheckCircle2
                        className="mt-0.5 size-5 shrink-0 text-[var(--lp-color-success)]"
                        aria-hidden
                    />
                    <div className="space-y-1">
                        <h2 className="text-base font-semibold text-[var(--lp-color-text)]">
                            {STAFF_SUCCESS.title}
                        </h2>
                        <p className="text-sm text-[var(--lp-color-text-secondary)]">
                            {createdUser.mensaje}
                        </p>
                    </div>
                </div>
            </div>

            <dl className="grid gap-3 text-sm sm:grid-cols-2">
                <div>
                    <dt className="font-medium text-[var(--lp-color-text-secondary)]">Email</dt>
                    <dd className="text-[var(--lp-color-text)]">{data.usu_mail}</dd>
                </div>
                <div>
                    <dt className="font-medium text-[var(--lp-color-text-secondary)]">Usuario</dt>
                    <dd className="font-mono text-[var(--lp-color-text)]">{data.usu_username}</dd>
                </div>
                <div>
                    <dt className="font-medium text-[var(--lp-color-text-secondary)]">Rol</dt>
                    <dd className="text-[var(--lp-color-text)]">{staffRoleLabel(data.tip_id)}</dd>
                </div>
            </dl>

            {data.email_verification_required ? (
                <div
                    className={cn(
                        'border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)] p-3.5 text-sm text-[var(--lp-color-text-secondary)] space-y-2',
                        PANEL_CONTROL_RADIUS
                    )}
                >
                    <p>{STAFF_SUCCESS.emailVerification}</p>
                    <p>{STAFF_SUCCESS.loginSteps}</p>
                </div>
            ) : null}

            <div className="flex flex-wrap justify-end gap-2 border-t border-[var(--lp-color-border)] pt-3">
                {onDone ? (
                    <button type="button" onClick={onDone} className={panelToolbarBtnClass('quiet')}>
                        Listo
                    </button>
                ) : null}
                <button
                    type="button"
                    onClick={onAddAnother}
                    className={panelToolbarBtnClass('primary')}
                >
                    {STAFF_SUCCESS.addAnother}
                </button>
            </div>
        </div>
    );
}
