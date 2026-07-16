import { View } from 'react-native';
import { AppIcon, type AppIconName, AppText, Inline, Stack } from '@/components/ui';
import { colors } from '@/theme/tokens';

type ProfileInfoRowProps = {
  label: string;
  value: string | null;
  placeholder?: string;
  icon: AppIconName;
};

export function ProfileInfoRow({
  label,
  value,
  placeholder = 'Sin completar',
  icon,
}: ProfileInfoRowProps) {
  return (
    <Inline align="flex-start" gap="md">
      <View style={{ marginTop: 2 }}>
        <AppIcon color={colors.textMuted} name={icon} size={20} />
      </View>
      <Stack gap="xs" style={{ flex: 1 }}>
        <AppText variant="caption" muted>
          {label}
        </AppText>
        <AppText>{value ?? placeholder}</AppText>
      </Stack>
    </Inline>
  );
}
