import { AppText, Inline, Stack } from '@/components/ui';

type ProfileInfoRowProps = {
  label: string;
  value: string | null;
  placeholder?: string;
};

export function ProfileInfoRow({
  label,
  value,
  placeholder = 'Sin completar',
}: ProfileInfoRowProps) {
  return (
    <Inline justify="space-between" align="flex-start" gap="lg">
      <Stack gap="xs" style={{ flex: 1 }}>
        <AppText variant="caption" muted>
          {label}
        </AppText>
        <AppText>{value ?? placeholder}</AppText>
      </Stack>
    </Inline>
  );
}
