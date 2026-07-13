import { StyleSheet, View } from 'react-native';
import { spacing } from '@/theme/tokens';
import { AppText } from './AppText';
import { Button } from './Button';

type ErrorStateProps = {
  title?: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void | Promise<void>;
};

export function ErrorState({
  title = 'Algo no salió bien',
  message,
  actionLabel,
  onAction,
}: ErrorStateProps) {
  return (
    <View style={styles.root}>
      <AppText variant="subtitle">{title}</AppText>
      <AppText muted>{message}</AppText>
      {actionLabel && onAction ? (
        <Button variant="secondary" onPress={() => void onAction()}>
          {actionLabel}
        </Button>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.lg,
  },
});
