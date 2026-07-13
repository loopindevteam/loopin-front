export function generateUsernameFromName(nombre: string, apellido: string): string {
    const baseUsername = `${nombre}${apellido}`
        .toLowerCase()
        .replace(/\s+/g, '')
        .replace(/[^a-zA-Z0-9_]/g, '');
    const randomNumbers = Math.floor(Math.random() * 900) + 100;
    return `${baseUsername}${randomNumbers}`;
}
