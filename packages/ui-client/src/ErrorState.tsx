import { StyleSheet, Text } from "react-native";
import { colors, typography } from "@joapozzo/design-tokens";
import { Button } from "./Button";
import { Card } from "./Card";
import { Stack } from "./Stack";

// Puerto de mobile/src/components/ui/ErrorState.tsx (loopin-front).
export type ErrorStateProps = {
  title?: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void | Promise<void>;
};

export function ErrorState({
  title = "Algo no salió bien",
  message,
  actionLabel,
  onAction,
}: ErrorStateProps) {
  return (
    <Card elevated>
      <Stack gap="lg">
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.message}>{message}</Text>
        {actionLabel && onAction ? (
          <Button variant="secondary" onPress={() => void onAction()}>
            {actionLabel}
          </Button>
        ) : null}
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
