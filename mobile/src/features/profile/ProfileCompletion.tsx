import { Badge, Card, Inline, Stack, AppText } from '@/components/ui';
import type { ClienteProfileViewModel } from './profileMapper';

type ProfileCompletionProps = {
  items: ClienteProfileViewModel['completionItems'];
};

export function ProfileCompletion({ items }: ProfileCompletionProps) {
  const completed = items.filter((item) => item.completed).length;
  const total = items.length;

  return (
    <Card>
      <Stack gap="md">
        <Inline justify="space-between">
          <AppText variant="subtitle">Datos del perfil</AppText>
          <Badge tone={completed === total ? 'success' : 'warning'}>
            {completed}/{total}
          </Badge>
        </Inline>
        {items.map((item) => (
          <Inline key={item.key} justify="space-between">
            <AppText muted>{item.label}</AppText>
            <Badge tone={item.completed ? 'success' : 'neutral'}>
              {item.completed ? 'Listo' : 'Pendiente'}
            </Badge>
          </Inline>
        ))}
      </Stack>
    </Card>
  );
}
