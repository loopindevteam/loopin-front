'use client';

import { Users } from 'lucide-react';
import { STAFF_LIST_COPY } from '@/lib/business/staff/staffListConstants';

export default function StaffListPanel() {
    return (
        <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-8 text-center">
            <Users className="mx-auto mb-3 h-10 w-10 text-gray-400" />
            <h3 className="text-lg font-semibold text-gray-900">
                {STAFF_LIST_COPY.emptyTitle}
            </h3>
            <p className="mt-2 text-sm text-gray-600">{STAFF_LIST_COPY.emptyBody}</p>
        </div>
    );
}
