'use client';

import { Loader2, UserMinus, UserPlus, Users } from 'lucide-react';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useStaffListFlow } from '@/hooks/staff/useStaffListFlow';
import {
    STAFF_LIST_COPY,
    STAFF_ROLE_ENCARGADO,
    staffRoleLabel,
} from '@/lib/business/staff';
import type { BusinessStaffMember } from '@/types/domain/staff';
import { PANEL_CONTROL_RADIUS, panelToolbarBtnClass } from '@/lib/ui/panelChrome';
import { cn } from '@/utils/utils';
import { PageRevealItem } from '@/components/ui/PageReveal';

function StaffMemberCard({
    member,
    index,
    isPending,
    isSelf,
    canReactivate,
    onToggle,
}: {
    member: BusinessStaffMember;
    index: number;
    isPending: boolean;
    isSelf: boolean;
    canReactivate: boolean;
    onToggle: (active: boolean) => void;
}) {
    const isEncargado = member.tip_id === STAFF_ROLE_ENCARGADO;

    return (
        <li
            className={cn(
                'flex flex-col gap-4 border bg-[var(--lp-color-surface-raised)] p-4 sm:flex-row sm:items-center sm:justify-between',
                PANEL_CONTROL_RADIUS,
                isSelf
                    ? 'border-[var(--lp-brand-200)] bg-[var(--lp-color-action-secondary)]/40'
                    : 'border-[var(--lp-color-border)]'
            )}
        >
            <div className="flex min-w-0 items-start gap-3">
                <span
                    className={cn(
                        'flex size-11 shrink-0 items-center justify-center text-sm font-semibold tabular-nums',
                        PANEL_CONTROL_RADIUS,
                        isSelf
                            ? 'bg-[var(--lp-color-action-primary)] text-[var(--lp-color-action-on-primary)]'
                            : 'bg-[var(--lp-color-action-secondary)] text-[var(--lp-color-action-primary)]'
                    )}
                    aria-hidden
                >
                    {index}
                </span>
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate font-semibold text-[var(--lp-color-text)]">
                            {member.es_nom} {member.es_ape}
                        </p>
                        {isSelf ? (
                            <StatusBadge tone="info">{STAFF_LIST_COPY.you}</StatusBadge>
                        ) : null}
                    </div>
                    <p className="mt-0.5 truncate text-sm text-[var(--lp-color-text-secondary)]">
                        @{member.usu_username} · {member.usu_mail}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2.5">
                        <StatusBadge tone={isEncargado ? 'info' : 'neutral'}>
                            {staffRoleLabel(member.tip_id)}
                        </StatusBadge>
                        <StatusBadge tone={member.usu_activo ? 'success' : 'danger'}>
                            {member.usu_activo
                                ? STAFF_LIST_COPY.active
                                : STAFF_LIST_COPY.inactive}
                        </StatusBadge>
                    </div>
                </div>
            </div>

            <div className="flex shrink-0 items-center sm:pl-2">
                {isSelf ? (
                    <span className="text-xs font-medium text-[var(--lp-color-action-primary)]">
                        {STAFF_LIST_COPY.yourAccount}
                    </span>
                ) : member.usu_activo ? (
                    <button
                        type="button"
                        disabled={isPending}
                        title={STAFF_LIST_COPY.deactivate}
                        className={cn(panelToolbarBtnClass('quiet'), 'gap-1.5')}
                        onClick={() => {
                            if (window.confirm(STAFF_LIST_COPY.deactivateConfirm)) {
                                onToggle(false);
                            }
                        }}
                    >
                        {isPending ? (
                            <Loader2 className="size-4 animate-spin" />
                        ) : (
                            <UserMinus className="size-4" />
                        )}
                        {STAFF_LIST_COPY.deactivate}
                    </button>
                ) : (
                    <button
                        type="button"
                        disabled={isPending || !canReactivate}
                        title={
                            !canReactivate
                                ? 'Límite de staff alcanzado'
                                : STAFF_LIST_COPY.reactivate
                        }
                        className={cn(panelToolbarBtnClass('quiet'), 'gap-1.5')}
                        onClick={() => {
                            if (window.confirm(STAFF_LIST_COPY.reactivateConfirm)) {
                                onToggle(true);
                            }
                        }}
                    >
                        {isPending ? (
                            <Loader2 className="size-4 animate-spin" />
                        ) : (
                            <UserPlus className="size-4" />
                        )}
                        {STAFF_LIST_COPY.reactivate}
                    </button>
                )}
            </div>
        </li>
    );
}

export default function StaffListPanel() {
    const {
        members,
        isLoading,
        isError,
        refetch,
        pendingId,
        limitGate,
        setActive,
        currentUserId,
    } = useStaffListFlow();

    if (isLoading) {
        return (
            <PageRevealItem
                className={cn(
                    'flex justify-center border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] p-8',
                    PANEL_CONTROL_RADIUS
                )}
            >
                <Loader2 className="size-6 animate-spin text-[var(--lp-color-text-secondary)]" />
            </PageRevealItem>
        );
    }

    if (isError) {
        return (
            <PageRevealItem
                className={cn(
                    'space-y-2 border border-[var(--lp-color-danger-border)] bg-[var(--lp-color-danger-surface)] p-4 text-sm text-[var(--lp-color-danger)]',
                    PANEL_CONTROL_RADIUS
                )}
            >
                <p>No se pudo cargar el equipo.</p>
                <button
                    type="button"
                    className={panelToolbarBtnClass('quiet')}
                    onClick={() => void refetch()}
                >
                    Reintentar
                </button>
            </PageRevealItem>
        );
    }

    if (members.length === 0) {
        return (
            <PageRevealItem
                className={cn(
                    'border border-dashed border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)] p-8 text-center',
                    PANEL_CONTROL_RADIUS
                )}
            >
                <Users className="mx-auto mb-3 size-10 text-[var(--lp-color-text-secondary)]" />
                <h3 className="text-lg font-semibold text-[var(--lp-color-text)]">
                    {STAFF_LIST_COPY.emptyTitle}
                </h3>
                <p className="mt-2 text-sm text-[var(--lp-color-text-secondary)]">
                    {STAFF_LIST_COPY.emptyBody}
                </p>
            </PageRevealItem>
        );
    }

    return (
        <PageRevealItem>
            <ul className="grid gap-3">
                {members.map((member, i) => (
                    <StaffMemberCard
                        key={member.usu_id}
                        member={member}
                        index={i + 1}
                        isPending={pendingId === member.usu_id}
                        isSelf={member.usu_id === currentUserId}
                        canReactivate={limitGate.canCreate}
                        onToggle={(active) => void setActive(member, active)}
                    />
                ))}
            </ul>
        </PageRevealItem>
    );
}
