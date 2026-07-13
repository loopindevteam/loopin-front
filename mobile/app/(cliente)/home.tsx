import { AppText } from '@/components/ui/AppText';
import { Screen } from '@/components/ui/Screen';

export default function ClienteHomeScreen() {
  return (
    <Screen>
      <AppText variant="title">Inicio</AppText>
      <AppText muted>Shell cliente listo para conectar queries cacheadas.</AppText>
    </Screen>
  );
}
