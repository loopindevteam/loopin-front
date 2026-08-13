import type { AuthRole, AuthUserProfile } from '@/types/auth';

interface WelcomeToastOptions {
    delay?: number;
    duration?: number;
    customMessage?: string;
    showIcon?: boolean;
}

export function showWelcomeToast(
    userProfile: AuthUserProfile | null,
    userRole: AuthRole | null,
    options: WelcomeToastOptions = {}
) {
    const {
        delay = 500,
        duration = 4000,
        customMessage,
        showIcon = true,
    } = options;

    const userName = userProfile?.usuario?.usu_username || 'Usuario';

    let welcomeMessage = customMessage;
    if (!welcomeMessage) {
        if (userRole === 'cliente') {
            welcomeMessage = `¡Bienvenido de vuelta, ${userName}! 🎉`;
        } else if (userRole === 'encargado') {
            welcomeMessage = `¡Hola ${userName}! Listo para gestionar tu negocio 🚀`;
        } else {
            welcomeMessage = `¡Bienvenido, ${userName}!`;
        }
    }

    setTimeout(() => {
        void import('react-hot-toast').then(({ default: toast }) => {
            toast.success(welcomeMessage, {
                id: 'welcome-toast',
                duration,
                icon: showIcon ? '👋' : undefined,
                style: {
                    background: '#8d76fe',
                    color: '#ffffff',
                    fontWeight: '600',
                    padding: '16px',
                    borderRadius: '12px',
                    fontSize: '16px',
                    maxWidth: '400px',
                },
            });
        });
    }, delay);
}
