import type { ReactNode } from 'react';
import { AppText } from '@/components/ui';
import { colors } from '@/theme/tokens';

type ProductPointsMetaInput = {
  neededPoints: number;
  userPoints: number | null;
  hasCredential: boolean;
  isOffline?: boolean;
  hasStock?: boolean;
  errorMessage?: string | null;
};

export function renderProductPointsMeta({
  neededPoints,
  userPoints,
  hasCredential,
  isOffline = false,
  hasStock = true,
  errorMessage,
}: ProductPointsMetaInput): ReactNode {
  if (errorMessage) {
    return (
      <AppText numberOfLines={2} variant="caption" muted>
        {errorMessage}
      </AppText>
    );
  }

  if (isOffline) {
    return (
      <AppText numberOfLines={1} variant="caption" muted>
        Sin conexión
      </AppText>
    );
  }

  if (!hasCredential) {
    return (
      <AppText numberOfLines={1} variant="caption" muted>
        Adherite y canjeá
      </AppText>
    );
  }

  if (!hasStock) {
    return (
      <AppText numberOfLines={1} variant="caption" muted>
        Sin stock
      </AppText>
    );
  }

  const canRedeem = userPoints !== null && userPoints >= neededPoints;
  if (canRedeem) {
    return null;
  }

  const missing = neededPoints - (userPoints ?? 0);
  return (
    <AppText numberOfLines={1} variant="captionMedium" style={{ color: colors.danger }}>
      Te faltan {missing.toLocaleString('es-AR')} pts
    </AppText>
  );
}
