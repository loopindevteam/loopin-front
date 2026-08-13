import type { BusinessStaffMember } from '@/types/domain/staff';

/** True si el miembro de staff es la sesión actual (uid perfil, Firebase uid o email). */
export function isStaffMemberSelf(
    member: Pick<BusinessStaffMember, 'usu_id' | 'usu_mail'>,
    opts: {
        profileUserId?: string | null;
        firebaseUid?: string | null;
        email?: string | null;
    }
): boolean {
    const memberId = String(member.usu_id ?? '').trim();
    const candidates = [opts.profileUserId, opts.firebaseUid]
        .filter((id): id is string => typeof id === 'string' && id.trim().length > 0)
        .map((id) => id.trim());

    if (memberId && candidates.some((id) => id === memberId)) {
        return true;
    }

    const sessionEmail = opts.email?.trim().toLowerCase();
    const memberEmail = member.usu_mail?.trim().toLowerCase();
    if (sessionEmail && memberEmail && sessionEmail === memberEmail) {
        return true;
    }

    return false;
}
