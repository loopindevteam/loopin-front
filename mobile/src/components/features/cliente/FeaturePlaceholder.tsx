import { Badge, Card, ScreenHeader, Stack, AppText } from '@/components/ui';

type FeaturePlaceholderProps = {
  title: string;
  eyebrow: string;
  description: string;
  items: string[];
  statusLabel?: string;
};

export function FeaturePlaceholder({
  title,
  eyebrow,
  description,
  items,
  statusLabel = 'Headless listo',
}: FeaturePlaceholderProps) {
  return (
    <Stack gap="lg">
      <ScreenHeader title={title} eyebrow={eyebrow} description={description} />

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
