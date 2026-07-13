'use client';

import { CheckCircle2 } from 'lucide-react';
import Button from '@/components/ui/buttons/Button';
import { STAFF_SUCCESS, staffRoleLabel } from '@/lib/business/staff';
import type { CreateBusinessUserResponse } from '@/types/domain/staff';

interface StaffSuccessPanelProps {
    createdUser: CreateBusinessUserResponse;
    onAddAnother: () => void;
}

export default function StaffSuccessPanel({
    createdUser,
    onAddAnother,
}: StaffSuccessPanelProps) {
    const { data } = createdUser;

    return (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 space-y-4">
            <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                <div className="space-y-1">
                    <h2 className="text-lg font-semibold text-emerald-900">
                        {STAFF_SUCCESS.title}
                    </h2>
                    <p className="text-sm text-emerald-800">{createdUser.mensaje}</p>
                </div>
            </div>

            <dl className="grid gap-3 text-sm text-emerald-900 sm:grid-cols-2">
                <div>
                    <dt className="font-medium text-emerald-700">Email</dt>
                    <dd>{data.usu_mail}</dd>
                </div>
                <div>
                    <dt className="font-medium text-emerald-700">Usuario</dt>
                    <dd>{data.usu_username}</dd>
                </div>
                <div>
                    <dt className="font-medium text-emerald-700">Rol</dt>
                    <dd>{staffRoleLabel(data.tip_id)}</dd>
                </div>
            </dl>

            {data.email_verification_required ? (
                <div className="rounded-lg border border-emerald-200 bg-white/70 p-4 text-sm text-emerald-900 space-y-2">
                    <p>{STAFF_SUCCESS.emailVerification}</p>
                    <p>{STAFF_SUCCESS.loginSteps}</p>
                </div>
            ) : null}

            <Button type="button" variant="primary" onClick={onAddAnother}>
                {STAFF_SUCCESS.addAnother}
            </Button>
        </div>
    );
}
