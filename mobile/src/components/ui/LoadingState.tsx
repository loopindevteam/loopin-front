import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { colors, spacing } from '@/theme/tokens';
import { AppText } from './AppText';

type LoadingStateProps = {
  message?: string;
};

export function LoadingState({ message = 'Cargando...' }: LoadingStateProps) {
  return (
    <View style={styles.root}>
      <ActivityIndicator color={colors.primary} size="large" />
      <AppText muted>{message}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
});
