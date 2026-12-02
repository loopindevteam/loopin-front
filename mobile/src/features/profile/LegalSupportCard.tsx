import { Pressable, StyleSheet, View } from 'react-native';
import type { LegalResource } from '@/config/legalResources';
import { AppIcon, AppText, Card, Divider, Stack } from '@/components/ui';
import { colors, radius, spacing } from '@/theme/tokens';

type LegalSupportCardProps = {
  resources: LegalResource[];
  onPress: (resource: LegalResource) => void;
};

export function LegalSupportCard({ resources, onPress }: LegalSupportCardProps) {
  return (
    <Card elevated>
      <Stack gap="xs">
        <AppText variant="subtitle">Legal y soporte</AppText>
        <AppText muted>Información importante y canales de ayuda.</AppText>
      </Stack>

      <View style={styles.list}>
        {resources.map((resource, index) => (
          <View key={resource.key}>
            {index > 0 ? <Divider /> : null}
            <Pressable
              accessibilityRole="link"
              accessibilityLabel={resource.label}
              accessibilityHint={
                resource.url
                  ? 'Abre este recurso fuera de Loopin'
                  : 'Este recurso estará disponible próximamente'
              }
              onPress={() => onPress(resource)}
              style={({ pressed }) => [styles.row, pressed ? styles.pressed : null]}
            >
              <View style={styles.iconBox}>
                <AppIcon name={resource.icon} color={colors.primary} size={21} />
              </View>
              <View style={styles.copy}>
                <AppText variant="bodyMedium">{resource.label}</AppText>
                <AppText variant="caption" muted>{resource.description}</AppText>
              </View>
              <AppIcon
                name={resource.url ? 'chevron-forward' : 'time-outline'}
                color={colors.textMuted}
                size={20}
              />
            </Pressable>
          </View>
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  list: { marginTop: spacing.md },
  row: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
  },
  pressed: { opacity: 0.72 },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  copy: { flex: 1, gap: 2 },
});
