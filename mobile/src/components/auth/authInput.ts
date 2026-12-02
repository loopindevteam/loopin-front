export function normalizeEmailInput(value: string) {
  return value.replace(/\s/g, '');
}

export function hasMeaningfulPassword(value: string) {
  return value.trim().length > 0;
}
