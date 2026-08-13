import { StyleSheet, Text } from "react-native";
import { colors, typography } from "@joapozzo/design-tokens";
import { Card } from "./Card";
import { Stack } from "./Stack";

// Puerto de mobile/src/components/ui/EmptyState.tsx (loopin-front). Web no
// tenía un equivalente en uso dentro de src/app/(user)/ al momento de
// portar este componente — se resuelve el lado web al cerrar las brechas
// de contenido por página (Fase C del plan), no acá.
export type EmptyStateProps = {
  title: string;
  message: string;
};

export function EmptyState({ title, message }: EmptyStateProps) {
  return (
    <Card>
      <Stack gap="sm">
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.message}>{message}</Text>
      </Stack>
    </Card>
  );
}

const styles = StyleSheet.create({
  title: {
    ...typography.subtitle,
    color: colors.text,
  },
  message: {
    ...typography.body,
    color: colors.textMuted,
  },
});
