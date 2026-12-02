import { Badge } from './Badge';
import { Card } from './Card';
import { AppText } from './AppText';
import { Stack } from './Stack';

type NetworkNoticeProps = {
  mode: 'offline-cache' | 'offline-blocked';
};

export function NetworkNotice({ mode }: NetworkNoticeProps) {
  if (mode === 'offline-cache') {
    return (
      <Card>
        <Stack gap="sm">
          <Badge tone="warning">Sin conexión</Badge>
          <AppText muted>Mostrando datos guardados. Vamos a actualizar cuando vuelva internet.</AppText>
        </Stack>
      </Card>
    );
  }

  return (
    <Card>
      <Stack gap="sm">
        <Badge tone="danger">Conexión requerida</Badge>
        <AppText muted>Necesitás conexión para realizar esta acción.</AppText>
      </Stack>
    </Card>
  );
}
