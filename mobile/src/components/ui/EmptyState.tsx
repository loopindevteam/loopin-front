import { Card } from './Card';
import { AppText } from './AppText';
import { Stack } from './Stack';

type EmptyStateProps = {
  title: string;
  message: string;
};

export function EmptyState({ title, message }: EmptyStateProps) {
  return (
    <Card>
      <Stack gap="sm">
        <AppText variant="subtitle">{title}</AppText>
        <AppText muted>{message}</AppText>
      </Stack>
    </Card>
  );
}
