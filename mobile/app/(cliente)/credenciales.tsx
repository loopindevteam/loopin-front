import { AppText } from '@/components/ui/AppText';
import { Screen } from '@/components/ui/Screen';

export default function CredencialesScreen() {
  return (
    <Screen>
      <AppText variant="title">Credenciales</AppText>
      <AppText muted>Fase futura: tarjetas, historial y pull-to-refresh.</AppText>
    </Screen>
  );
}
