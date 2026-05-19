import { logger } from "./logger";

interface AuthCookieData {
    token: string;
    role?: 'cliente' | 'encargado';
    profile?: any;
    isGoogleUser?: boolean;
    userEmail?: string;
}

export const authCookies = {
    // 🔥 KEYS UNIFICADAS - usar las mismas que en AuthContext
    setAuthData(data: AuthCookieData) {
        try {
            if (typeof window !== 'undefined') {
                // ✅ USAR LAS MISMAS KEYS QUE EN AUTHCONTEXT
                sessionStorage.setItem('auth_token', data.token);
                if (data.role) sessionStorage.setItem('auth_role', data.role);
                if (data.profile) sessionStorage.setItem('auth_profile', JSON.stringify(data.profile));
                if (data.userEmail) sessionStorage.setItem('auth_userEmail', data.userEmail); // ✅ Unificado
                if (data.isGoogleUser) sessionStorage.setItem('auth_is_google', 'true');
                
<<<<<<< Updated upstream
                logger.log('🔥 AuthCookies guardado:', {
=======
                console.log('🔥 AuthCookies guardado:', {
>>>>>>> Stashed changes
                    token: data.token ? 'EXISTS' : 'NULL',
                    role: data.role,
                    userEmail: data.userEmail,
                    isGoogle: data.isGoogleUser
                });
            }
        } catch (error) {
            console.error('Error guardando en sessionStorage:', error);
        }
    },

    getAuthData(): Partial<AuthCookieData> {
        try {
            if (typeof window !== 'undefined') {
                // ✅ USAR LAS MISMAS KEYS QUE EN AUTHCONTEXT
                const token = sessionStorage.getItem('auth_token');
                const role = sessionStorage.getItem('auth_role') as 'cliente' | 'encargado' | null;
                const profileStr = sessionStorage.getItem('auth_profile');
                const userEmail = sessionStorage.getItem('auth_userEmail'); // ✅ Unificado
                const isGoogleUser = sessionStorage.getItem('auth_is_google') === 'true';

                const result = {
                    token: token || undefined,
                    role: role || undefined,
                    profile: profileStr ? JSON.parse(profileStr) : undefined,
                    userEmail: userEmail || undefined,
                    isGoogleUser
                };

<<<<<<< Updated upstream
                logger.log('🔥 AuthCookies leído:', {
=======
                console.log('🔥 AuthCookies leído:', {
>>>>>>> Stashed changes
                    token: result.token ? 'EXISTS' : 'NULL',
                    role: result.role,
                    userEmail: result.userEmail,
                    isGoogle: result.isGoogleUser
                });

                return result;
            }
        } catch (error) {
            console.error('Error leyendo sessionStorage:', error);
        }
        return {};
    },

    clearAuth() {
        try {
            if (typeof window !== 'undefined') {
<<<<<<< Updated upstream
                logger.log('🧹 Limpiando sessionStorage...');
=======
                console.log('🧹 Limpiando sessionStorage...');
>>>>>>> Stashed changes
                
                // ✅ LIMPIAR TODAS LAS KEYS POSIBLES (viejas y nuevas)
                sessionStorage.removeItem('auth_token');
                sessionStorage.removeItem('auth_role');
                sessionStorage.removeItem('auth_profile');
                sessionStorage.removeItem('auth_userEmail'); // ✅ Unificado
                sessionStorage.removeItem('auth_is_google');
                
                // 🧹 LIMPIAR KEYS VIEJAS POR SI ACASO
                sessionStorage.removeItem('auth_user_email'); // Vieja key
                
<<<<<<< Updated upstream
                logger.log('✅ SessionStorage limpiado');
=======
                console.log('✅ SessionStorage limpiado');
>>>>>>> Stashed changes
            }
        } catch (error) {
            console.error('Error limpiando sessionStorage:', error);
        }
    },

    // 🆕 MÉTODO DE DEBUG PARA VER QUÉ HAY EN SESSIONSTORAGE
    debugSessionStorage() {
        if (typeof window !== 'undefined') {
<<<<<<< Updated upstream
            logger.log('🔍 Debug SessionStorage:');
            logger.log('auth_token:', sessionStorage.getItem('auth_token'));
            logger.log('auth_role:', sessionStorage.getItem('auth_role'));
            logger.log('auth_userEmail:', sessionStorage.getItem('auth_userEmail'));
            logger.log('auth_user_email (vieja):', sessionStorage.getItem('auth_user_email'));
            logger.log('auth_profile:', sessionStorage.getItem('auth_profile'));
            logger.log('auth_is_google:', sessionStorage.getItem('auth_is_google'));
=======
            console.log('🔍 Debug SessionStorage:');
            console.log('auth_token:', sessionStorage.getItem('auth_token'));
            console.log('auth_role:', sessionStorage.getItem('auth_role'));
            console.log('auth_userEmail:', sessionStorage.getItem('auth_userEmail'));
            console.log('auth_user_email (vieja):', sessionStorage.getItem('auth_user_email'));
            console.log('auth_profile:', sessionStorage.getItem('auth_profile'));
            console.log('auth_is_google:', sessionStorage.getItem('auth_is_google'));
>>>>>>> Stashed changes
        }
    }
};