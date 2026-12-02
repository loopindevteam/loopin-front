/** Palette compartida (web + mobile); reservada si se vuelve a un estilo solid. */
export const ENTITY_AVATAR_PALETTE = [
  '#6847F1',
  '#5B3CC4',
  '#7B5CF0',
  '#4C35C7',
  '#6E4AE8',
  '#5539D4',
] as const;

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

/** Color de fondo determinístico (mismo seed → mismo color). */
export function getEntityAvatarColor(seed: string): string {
  const key = seed.trim().toLowerCase() || '?';
  return ENTITY_AVATAR_PALETTE[hashString(key) % ENTITY_AVATAR_PALETTE.length];
}

export type EntityInitialsInput = {
  /** Nombre de comercio o display name completo. */
  name?: string | null;
  /** Preferido para usuarios: primera letra de cada uno. */
  nombre?: string | null;
  apellido?: string | null;
  /** Fallback al registrar / sin perfil: local-part del email. */
  email?: string | null;
  /** Fallback si no hay nombre ni email útil. */
  username?: string | null;
  fallback?: string;
};

/** Letras A–Z / acentos desde un handle o local-part de email. */
function initialsFromHandle(value: string): string | null {
  const local = value.includes('@') ? value.split('@')[0] ?? value : value;
  const letters = local.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑ]/g, '');
  if (letters.length >= 2) return letters.slice(0, 2).toUpperCase();
  if (letters.length === 1) return letters.toUpperCase();
  const trimmed = local.trim();
  if (trimmed.length >= 2) return trimmed.slice(0, 2).toUpperCase();
  if (trimmed.length === 1) return trimmed.toUpperCase();
  return null;
}

/** Iniciales en mayúsculas, máximo 2. */
export function getEntityInitials(input: EntityInitialsInput): string {
  const nom = (input.nombre ?? '').trim();
  const ape = (input.apellido ?? '').trim();
  if (nom || ape) {
    const initials = [nom, ape]
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase())
      .join('')
      .slice(0, 2);
    if (initials) return initials;
  }

  const name = (input.name ?? '').trim();
  if (name && !name.includes('@')) {
    const fromWords = name
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => word.charAt(0).toUpperCase())
      .join('')
      .slice(0, 2);
    if (fromWords) return fromWords;
  }

  const email = (input.email ?? '').trim();
  if (email) {
    const fromEmail = initialsFromHandle(email);
    if (fromEmail) return fromEmail;
  }

  if (name.includes('@')) {
    const fromNameEmail = initialsFromHandle(name);
    if (fromNameEmail) return fromNameEmail;
  }

  const username = (input.username ?? '').trim();
  if (username) {
    const fromUser = initialsFromHandle(username);
    if (fromUser) return fromUser;
  }

  return input.fallback ?? '?';
}
