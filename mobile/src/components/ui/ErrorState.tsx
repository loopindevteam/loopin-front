import { AppText } from './AppText';
import { Button } from './Button';
import { Card } from './Card';
import { Stack } from './Stack';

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
    <Card elevated>
      <Stack gap="lg">
        <AppText variant="subtitle">{title}</AppText>
        <AppText muted>{message}</AppText>
        {actionLabel && onAction ? (
          <Button variant="secondary" onPress={() => void onAction()}>
            {actionLabel}
          </Button>
        ) : null}
      </Stack>
    </Card>
  );
}
