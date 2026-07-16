import type { ClienteProfileResponse } from '@loopin/api-contracts';

export type ClienteProfileViewModel = {
  photoUrl: string | null;
  displayName: string;
  initials: string;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  phone: string | null;
  dni: string | null;
  birthDate: string | null;
  location: string | null;
  completionItems: Array<{
    key: 'phone' | 'birthDate' | 'location';
    label: string;
    completed: boolean;
  }>;
};

export function mapClienteProfile(
  response: ClienteProfileResponse
): ClienteProfileViewModel {
  const user = response.usuario;
  const firstName = normalizeText(user.cli_nom);
  const lastName = normalizeText(user.cli_ape);
  const username = normalizeText(user.usu_username) ?? 'cliente';
  const displayName = [firstName, lastName].filter(Boolean).join(' ') || username;

  const phone = normalizeText(user.usu_cel);
  const birthDate = formatDate(user.cli_fec_nac);
  const location = normalizeText(user.loc_nom);

  return {
    photoUrl: null,
    displayName,
    initials: getInitials(displayName),
    firstName: firstName ?? '',
    lastName: lastName ?? '',
    username,
    email: user.usu_mail,
    phone,
    dni: normalizeText(user.usu_dni),
    birthDate,
    location,
    completionItems: [
      { key: 'phone', label: 'Teléfono', completed: Boolean(phone) },
      { key: 'birthDate', label: 'Fecha de nacimiento', completed: Boolean(birthDate) },
      { key: 'location', label: 'Localidad', completed: Boolean(location) },
    ],
  };
}

function normalizeText(value: string | null | undefined) {
  const normalized = value?.trim();
  return normalized ? normalized : null;
}

function getInitials(value: string) {
  const initials = value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  return initials || 'CL';
}

function formatDate(value: string | null | undefined) {
  const normalized = normalizeText(value);
  if (!normalized) return null;

  const dateOnly = normalized.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (dateOnly) {
    const [, year, month, day] = dateOnly;
    return `${day}/${month}/${year}`;
  }

  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return normalized;

  return new Intl.DateTimeFormat('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}
