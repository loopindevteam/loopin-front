import { StyleSheet, View } from 'react-native';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { spacing } from '@/theme/tokens';

export default function PerfilScreen() {
  const { user, signOut, refreshSession } = useMobileAuthSession();

  return (
    <Screen>
      <View style={styles.root}>
        <AppText variant="title">Perfil</AppText>
        <AppText muted>{user?.email ?? 'Cliente validado contra API.'}</AppText>
        <Button variant="secondary" onPress={() => void refreshSession()}>
          Revalidar sesión
        </Button>
        <Button variant="danger" onPress={() => void signOut()}>
          Cerrar sesión
        </Button>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    gap: spacing.lg,
    justifyContent: 'center',
  },
});
