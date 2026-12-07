/** El back guarda hasta 100 caracteres: la base deja lugar para el sufijo de 3 dígitos. */
const USERNAME_MAX = 100;
const SUFFIX_LENGTH = 3;

export function generateUsernameFromName(nombre: string, apellido: string): string {
    const baseUsername = `${nombre}${apellido}`
        .toLowerCase()
        .replace(/\s+/g, '')
        .replace(/[^a-zA-Z0-9_]/g, '')
        .slice(0, USERNAME_MAX - SUFFIX_LENGTH);
    const randomNumbers = Math.floor(Math.random() * 900) + 100;
    return `${baseUsername}${randomNumbers}`;
}
