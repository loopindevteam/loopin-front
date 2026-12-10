// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-02).
import type { ClienteCredentialsResponse } from '@loopin/api-contracts';
import { getEntityInitials } from '@/utils/entityAvatar';
import { normalizeImageUrl } from '@/utils/imageUrl';

export type ClienteCredentialViewModel = {
  id: number;
  negocioId: number;
  sucursalId: number;
  cardNumber: string;
  maskedCardNumber: string;
  points: number;
  pointsLabel: string;
  issuedAt: string | null;
  branchName: string;
  initials: string;
  isActive: boolean;
  /** Raw suc_color from API when present. */
  sucColor: string | null;
  imageUrl: string | null;
};

export type ClienteCredentialsViewModel = {
  credentials: ClienteCredentialViewModel[];
  message: string | null;
  totalPoints: number;
};

export function maskCredentialNumber(value: string): string {
  const trimmed = value.trim();
  if (trimmed.length <= 4) return trimmed || 'Sin número';
  return `•••• ${trimmed.slice(-4)}`;
}

export function formatCredentialDate(value: string): string | null {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat('es-AR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function mapClienteCredentials(
  response: ClienteCredentialsResponse
): ClienteCredentialsViewModel {
  const credentials = response.tarjetas.map((credential) => {
    const branchName = credential.suc_nom?.trim() || 'Comercio adherido';
    return {
      id: credential.tar_id,
      negocioId: credential.neg_id,
      sucursalId: credential.suc_id,
      cardNumber: credential.tar_nro,
      maskedCardNumber: maskCredentialNumber(credential.tar_nro),
      points: credential.tar_puntos_disponibles,
      pointsLabel: `${credential.tar_puntos_disponibles.toLocaleString('es-AR')} pts`,
      issuedAt: formatCredentialDate(credential.tar_fecha_emision),
      branchName,
      initials: getEntityInitials({ name: branchName, fallback: 'CO' }),
      isActive: credential.tar_activa,
      sucColor: normalizeOptionalText(credential.suc_color),
      imageUrl: normalizeImageUrl(credential.suc_url_foto),
    };
  });

  return {
    credentials,
    message: response.mensaje ?? null,
    totalPoints: credentials.reduce((total, credential) => total + credential.points, 0),
  };
}

function normalizeOptionalText(value?: string | null): string | null {
  const normalized = value?.trim();
  return normalized ? normalized : null;
}

