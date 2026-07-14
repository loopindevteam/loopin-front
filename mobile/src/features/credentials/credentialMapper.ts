import type { ClienteCredentialsResponse } from '@loopin/api-contracts';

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
  isActive: boolean;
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
  const credentials = response.tarjetas.map((credential) => ({
    id: credential.tar_id,
    negocioId: credential.neg_id,
    sucursalId: credential.suc_id,
    cardNumber: credential.tar_nro,
    maskedCardNumber: maskCredentialNumber(credential.tar_nro),
    points: credential.tar_puntos_disponibles,
    pointsLabel: `${credential.tar_puntos_disponibles.toLocaleString('es-AR')} pts`,
    issuedAt: formatCredentialDate(credential.tar_fecha_emision),
    branchName: credential.suc_nom?.trim() || 'Comercio adherido',
    isActive: credential.tar_activa,
  }));

  return {
    credentials,
    message: response.mensaje ?? null,
    totalPoints: credentials.reduce((total, credential) => total + credential.points, 0),
  };
}
