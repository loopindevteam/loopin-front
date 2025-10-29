// Lista de dominios públicos conocidos
const PUBLIC_EMAIL_DOMAINS = [
    'gmail.com',
    'yahoo.com',
    'hotmail.com',
    'outlook.com',
    'icloud.com',
    'live.com',
    'msn.com',
    'aol.com',
    'protonmail.com',
    'zoho.com',
    'mail.com',
    'gmx.com',
    'yandex.com',
    'tutanota.com',
    // Agregar más según necesites
];

// Lista de dominios temporales/desechables comunes
const DISPOSABLE_DOMAINS = [
    'tempmail.com',
    'guerrillamail.com',
    '10minutemail.com',
    'mailinator.com',
    'trashmail.com',
    // Agregar más según necesites
];

export const validateEmailDomain = (email: string): {
    isValid: boolean;
    error?: string;
    domain?: string;
} => {
    // Validación básica de formato
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return { isValid: false, error: 'Formato de email inválido' };
    }

    // Extraer dominio
    const domain = email.split('@')[1]?.toLowerCase();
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

    // Verificar si es un dominio público válido
    if (!PUBLIC_EMAIL_DOMAINS.includes(domain)) {
        return {
            isValid: false,
            error: 'Por favor usa un email de un proveedor reconocido (Gmail, Yahoo, Outlook, etc.)',
            domain
        };
    }

    return { isValid: true, domain };
};