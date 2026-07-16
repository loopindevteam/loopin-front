import { Badge, Card, ClienteHeader, Stack, AppText } from '@/components/ui';

type FeaturePlaceholderProps = {
  title: string;
  items: string[];
  statusLabel?: string;
};

export function FeaturePlaceholder({
  title,
  items,
  statusLabel = 'Headless listo',
}: FeaturePlaceholderProps) {
  return (
    <Stack gap="lg">
      <ClienteHeader showBack={false} title={title} />

      <Card elevated>
        <Stack gap="md">
          <Badge tone="primary">{statusLabel}</Badge>
          {items.map((item) => (
            <AppText key={item} muted>
              • {item}
            </AppText>
          ))}
        </Stack>
      </Card>
    </Stack>
  );
}
