import { Stack } from './Stack';
import { AppIcon, type AppIconName } from './AppIcon';
import { AppText } from './AppText';
import { colors } from '@/theme/tokens';

type InfoSheetRowProps = {
  icon: AppIconName;
  label: string;
  value: string;
};

export function InfoSheetRow({ icon, label, value }: InfoSheetRowProps) {
  return (
    <Stack gap="xs" style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
      <AppIcon color={colors.primary} name={icon} size={20} />
      <Stack gap="xs" style={{ flex: 1 }}>
        <AppText variant="caption" muted>
          {label}
        </AppText>
        <AppText variant="bodyMedium">{value}</AppText>
      </Stack>
    </Stack>
  );
}
