const _PUBLIC_EMAIL_DOMAINS = [
    "gmail.com",
    "outlook.com",
    "hotmail.com",
    "yahoo.com",
    "icloud.com",
    "live.com",
    "msn.com",
];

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
    // if (!PUBLIC_EMAIL_DOMAINS.includes(domain)) {
    //     return {
    //         isValid: false,
    //         error: 'Proveedores permitidos: Gmail, Outlook, Hotmail, Yahoo, iCloud, Live, MSN',
    //         domain
    //     };
    // }

    return { isValid: true, domain };
};