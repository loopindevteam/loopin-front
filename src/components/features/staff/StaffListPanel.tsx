'use client';

import { Loader2, UserMinus, UserPlus, Users } from 'lucide-react';
import Button from '@/components/ui/buttons/Button';
import PlanLimitBanner from '@/components/business/plan/PlanLimitBanner';
import { useStaffListFlow } from '@/hooks/staff/useStaffListFlow';
import {
    STAFF_LIST_COPY,
    STAFF_ROLE_ENCARGADO,
    staffRoleLabel,
} from '@/lib/business/staff';
import type { BusinessStaffMember } from '@/types/domain/staff';

function memberInitials(member: BusinessStaffMember): string {
    const first = member.es_nom?.trim().charAt(0) ?? '';
    const last = member.es_ape?.trim().charAt(0) ?? '';
    const initials = `${first}${last}`.toUpperCase();
    return initials || member.usu_username.slice(0, 2).toUpperCase();
}

function StaffMemberCard({
    member,
    isPending,
    isSelf,
    canReactivate,
    onToggle,
}: {
    member: BusinessStaffMember;
    isPending: boolean;
    isSelf: boolean;
    canReactivate: boolean;
    onToggle: (active: boolean) => void;
}) {
    const isEncargado = member.tip_id === STAFF_ROLE_ENCARGADO;

    return (
        <li
            className={`flex flex-col gap-4 rounded-xl border bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:flex-row sm:items-center sm:justify-between ${
                isSelf
                    ? 'border-[var(--violet-200)] bg-[var(--violet-50)]/50'
                    : 'border-gray-200'
            }`}
        >
            <div className="flex min-w-0 items-start gap-3">
                <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                        isSelf
                            ? 'bg-[var(--violet)] text-white'
                            : 'bg-[var(--violet-100)] text-[var(--violet)]'
                    }`}
                    aria-hidden
                >
                    {memberInitials(member)}
                </span>
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-gray-900 truncate">
                            {member.es_nom} {member.es_ape}
                        </p>
                        {isSelf ? (
                            <span className="rounded-full bg-[var(--violet)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                                {STAFF_LIST_COPY.you}
                            </span>
                        ) : null}
                    </div>
                    <p className="mt-0.5 text-sm text-gray-500 truncate">
                        @{member.usu_username} · {member.usu_mail}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                        <span
                            className={`rounded-full px-2.5 py-0.5 font-medium ${
                                isEncargado
                                    ? 'bg-[var(--violet-100)] text-[var(--violet)]'
                                    : 'bg-sky-50 text-sky-800'
                            }`}
                        >
                            {staffRoleLabel(member.tip_id)}
                        </span>
                        <span
                            className={`rounded-full px-2.5 py-0.5 font-medium ${
                                member.usu_activo
                                    ? 'bg-emerald-50 text-emerald-800'
                                    : 'bg-red-50 text-red-700'
                            }`}
                        >
                            {member.usu_activo
                                ? STAFF_LIST_COPY.active
                                : STAFF_LIST_COPY.inactive}
                        </span>
                    </div>
                </div>
            </div>

            <div className="flex shrink-0 items-center sm:pl-2">
                {isSelf ? (
                    <span className="text-xs font-medium text-[var(--violet)]">
                        {STAFF_LIST_COPY.yourAccount}
                    </span>
                ) : member.usu_activo ? (
                    <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        disabled={isPending}
                        title={STAFF_LIST_COPY.deactivate}
                        onClick={() => {
                            if (
                                window.confirm(STAFF_LIST_COPY.deactivateConfirm)
                            ) {
                                onToggle(false);
                            }
                        }}
                    >
                        {isPending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <UserMinus className="h-4 w-4" />
                        )}
                        <span className="ml-1">{STAFF_LIST_COPY.deactivate}</span>
                    </Button>
                ) : (
                    <Button
                        type="button"
                        size="sm"
                        disabled={isPending || !canReactivate}
                        title={
                            !canReactivate
                                ? 'Límite de staff alcanzado'
                                : STAFF_LIST_COPY.reactivate
                        }
                        onClick={() => {
                            if (
                                window.confirm(STAFF_LIST_COPY.reactivateConfirm)
                            ) {
                                onToggle(true);
                            }
                        }}
                    >
                        {isPending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <UserPlus className="h-4 w-4" />
                        )}
                        <span className="ml-1">{STAFF_LIST_COPY.reactivate}</span>
                    </Button>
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
            <div className="rounded-xl border border-gray-200 bg-white p-8 flex justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
            </div>
        );
    }

    if (isError) {
        return (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 space-y-2">
                <p>No se pudo cargar el equipo.</p>
                <Button type="button" size="sm" variant="secondary" onClick={() => void refetch()}>
                    Reintentar
                </Button>
            </div>
        );
    }

    if (members.length === 0) {
        return (
            <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-8 text-center">
                <Users className="mx-auto mb-3 h-10 w-10 text-gray-400" />
                <h3 className="text-lg font-semibold text-gray-900">
                    {STAFF_LIST_COPY.emptyTitle}
                </h3>
                <p className="mt-2 text-sm text-gray-600">{STAFF_LIST_COPY.emptyBody}</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <PlanLimitBanner
                limitGate={{
                    canProceed: limitGate.canCreate,
                    reason: limitGate.reason,
                    ctaHref: limitGate.ctaHref,
                    ctaLabel: limitGate.ctaLabel,
                }}
            />
            <ul className="grid gap-3">
                {members.map((member) => (
                    <StaffMemberCard
                        key={member.usu_id}
                        member={member}
                        isPending={pendingId === member.usu_id}
                        isSelf={member.usu_id === currentUserId}
                        canReactivate={limitGate.canCreate}
                        onToggle={(active) => void setActive(member, active)}
                    />
                ))}
            </ul>
        </div>
    );
}
