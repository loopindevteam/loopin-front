import { useCallback } from 'react';
import { getRegisterTrack } from '@/lib/auth/registerTrack';
import { validateUserRoleForTrack } from '@/lib/auth/validateUserRoleForTrack';
import type { AuthRoleResult } from './types';

export function useAuthRoleValidation(apiBaseUrl: string) {
    return useCallback(async (token: string): Promise<AuthRoleResult> => {
        const track = typeof window !== 'undefined' ? getRegisterTrack() : null;
        return validateUserRoleForTrack(token, track, apiBaseUrl);
    }, [apiBaseUrl]);
}
