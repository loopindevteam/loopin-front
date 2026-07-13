const LOWER = 'abcdefghijkmnopqrstuvwxyz';
const UPPER = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const DIGITS = '23456789';
const SPECIAL = '!@#$%&*';

function pick(source: string): string {
    return source[Math.floor(Math.random() * source.length)] ?? 'A';
}

function shuffle(value: string): string {
    const chars = value.split('');
    for (let i = chars.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    return chars.join('');
}

/** Genera una contraseña que cumple las reglas de POST /usuarios/negocio. */
export function generateStaffPassword(length = 12): string {
    const bodyLength = Math.max(length - 3, 6);
    let password = pick(UPPER) + pick(SPECIAL) + pick(DIGITS);

    for (let i = 0; i < bodyLength; i += 1) {
        password += pick(LOWER);
    }

    return shuffle(password);
}

export function isStaffPasswordValid(password: string): boolean {
    return (
        password.length >= 6 &&
        /[A-Z]/.test(password) &&
        /[^a-zA-Z0-9]/.test(password)
    );
}
