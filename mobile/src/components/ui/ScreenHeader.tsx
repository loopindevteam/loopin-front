import { StyleSheet } from 'react-native';
import { AppText } from './AppText';
import { Stack } from './Stack';

type ScreenHeaderProps = {
  title: string;
  eyebrow?: string;
  description?: string;
};

export function ScreenHeader({ title, eyebrow, description }: ScreenHeaderProps) {
  return (
    <Stack gap="xs" style={styles.root}>
      {eyebrow ? (
        <AppText variant="caption" muted style={styles.eyebrow}>
          {eyebrow}
        </AppText>
      ) : null}
      <AppText variant="title">{title}</AppText>
      {description ? <AppText muted>{description}</AppText> : null}
    </Stack>
  );
}

const styles = StyleSheet.create({
  root: {
    flexShrink: 0,
  },
  eyebrow: {
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
});
