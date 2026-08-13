"use client";

import { Badge, Card, Inline, Stack } from "@joapozzo/ui-client";

// Puerto de mobile/src/features/profile/ProfileCompletion.tsx (loopin-front)
// — no tenía equivalente en web. Usa los primitivos de @joapozzo/ui-client
// directamente (no Tailwind) para que se vea igual en las dos plataformas.
export type ProfileCompletionItem = {
    key: string;
    label: string;
    completed: boolean;
};

type ProfileCompletionCardProps = {
    items: ProfileCompletionItem[];
};

export default function ProfileCompletionCard({ items }: ProfileCompletionCardProps) {
    const completed = items.filter((item) => item.completed).length;
    const total = items.length;

    return (
        <Card>
            <Stack gap="md">
                <Inline justify="space-between">
                    <span className="text-lg font-semibold text-[var(--lp-color-text)]">
                        Datos del perfil
                    </span>
                    <Badge tone={completed === total ? "success" : "warning"}>
                        {completed}/{total}
                    </Badge>
                </Inline>
                {items.map((item) => (
                    <Inline key={item.key} justify="space-between">
                        <span className="text-sm text-[var(--lp-color-text-secondary)]">
                            {item.label}
                        </span>
                        <Badge tone={item.completed ? "success" : "neutral"}>
                            {item.completed ? "Listo" : "Pendiente"}
                        </Badge>
                    </Inline>
                ))}
            </Stack>
        </Card>
    );
}
