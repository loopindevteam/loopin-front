const DISPOSABLE_DOMAINS = [
    'tempmail.com',
    'guerrillamail.com',
    '10minutemail.com',
    'mailinator.com',
    'trashmail.com',
];

export const validateEmailDomain = (email: string): {
    isValid: boolean;
    error?: string;
    domain?: string;
} => {
    const normalized = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalized)) {
        return { isValid: false, error: 'Formato de email inválido' };
    }

    const domain = normalized.split('@')[1];
    if (!domain) {
        return { isValid: false, error: 'Dominio de email inválido' };
    }

    // Verificar si es un dominio desechable
    if (DISPOSABLE_DOMAINS.includes(domain)) {
        return {
            isValid: false,
            error: 'No se permiten emails temporales o desechables',
            domain
        };
    }

    return { isValid: true, domain };
};
