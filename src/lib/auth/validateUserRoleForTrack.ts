import { logger } from '@/utils/logger';
import type { AuthRoleResult } from '@/hooks/auth/types';
import { apiFetchSignal } from '@/lib/api/fetchTimeout';
import type { RegisterTrack } from '@/lib/auth/registerTrack';

async function fetchRoleValidation(
    apiBaseUrl: string,
    token: string,
    endpoint: string
): Promise<boolean> {
    try {
        const response = await fetch(`${apiBaseUrl}${endpoint}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
            },
            signal: apiFetchSignal(),
        });

        if (!response.ok) {
            return false;
        }

        const data = await response.json();
        return data === true;
    } catch (error) {
        logger.warn('Role validation endpoint failed; continuing', error, {
            category: 'auth',
        });
        return false;
    }
}

export async function validateUserRoleForTrack(
    token: string,
    track: RegisterTrack | null,
    apiBaseUrl: string
): Promise<AuthRoleResult> {
    try {
        if (track === 'encargado') {
            if (await fetchRoleValidation(apiBaseUrl, token, '/usuarios/validate_encargado')) {
                return 'encargado';
            }
            if (await fetchRoleValidation(apiBaseUrl, token, '/usuarios/validate_negocio')) {
                return 'operativo';
            }
            return null;
        }

        if (track === 'cliente') {
            if (await fetchRoleValidation(apiBaseUrl, token, '/usuarios/validate_cliente')) {
                return 'cliente';
            }
            return null;
        }

        if (await fetchRoleValidation(apiBaseUrl, token, '/usuarios/validate_admin')) {
            return 'admin';
        }
        if (await fetchRoleValidation(apiBaseUrl, token, '/usuarios/validate_cliente')) {
            return 'cliente';
        }
        if (await fetchRoleValidation(apiBaseUrl, token, '/usuarios/validate_encargado')) {
            return 'encargado';
        }
        if (await fetchRoleValidation(apiBaseUrl, token, '/usuarios/validate_negocio')) {
            return 'operativo';
        }

        return null;
    } catch (error) {
        logger.error('Error validando rol por track', error, { category: 'auth' });
        return null;
    }
}
