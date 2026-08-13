'use client';

import EncargadoPageShell from '@/components/layouts/encargado/EncargadoPageShell';
import { StaffPage } from '@/components/features/staff';

export default function EquipoPageClient() {
    return (
        <EncargadoPageShell scroll="viewport">
            <StaffPage />
        </EncargadoPageShell>
    );
}
