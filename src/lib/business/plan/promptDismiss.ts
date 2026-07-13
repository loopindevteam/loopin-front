const DISMISS_PREFIX = 'plan_prompt:';

export function getPromptDismissKey(promptId: string): string {
    return `${DISMISS_PREFIX}${promptId}`;
}

export function readDismissedPromptIds(
    storage: Pick<Storage, 'getItem'> | null,
    promptIds: readonly string[]
): Set<string> {
    const dismissed = new Set<string>();
    if (!storage) return dismissed;

    for (const id of promptIds) {
        if (storage.getItem(getPromptDismissKey(id))) {
            dismissed.add(id);
        }
    }

    return dismissed;
}

export function dismissPrompt(
    storage: Pick<Storage, 'setItem'> | null,
    promptId: string
): void {
    if (!storage) return;
    storage.setItem(getPromptDismissKey(promptId), '1');
}
