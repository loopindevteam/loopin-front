export type PasswordRuleId =
  | 'minLength'
  | 'uppercase'
  | 'lowercase'
  | 'special'
  | 'noSpaces';

export type PasswordRuleDefinition = {
  id: PasswordRuleId;
  label: string;
  test: (value: string) => boolean;
  errorMessage: string;
};

export const PASSWORD_RULES: readonly PasswordRuleDefinition[] = [
  {
    id: 'minLength',
    label: 'Mínimo 8 caracteres',
    test: (value) => value.length >= 8,
    errorMessage: 'La contraseña debe tener al menos 8 caracteres.',
  },
  {
    id: 'uppercase',
    label: '1 mayúscula',
    test: (value) => /[A-Z]/.test(value),
    errorMessage: 'La contraseña debe incluir una mayúscula.',
  },
  {
    id: 'lowercase',
    label: '1 minúscula',
    test: (value) => /[a-z]/.test(value),
    errorMessage: 'La contraseña debe incluir una minúscula.',
  },
  {
    id: 'special',
    label: '1 carácter especial',
    test: (value) => /[^a-zA-Z0-9]/.test(value),
    errorMessage: 'La contraseña debe incluir un carácter especial.',
  },
  {
    id: 'noSpaces',
    label: 'Sin espacios',
    test: (value) => value.length === 0 || /^\S+$/.test(value),
    errorMessage: 'La contraseña no puede contener espacios.',
  },
] as const;

export type PasswordRuleState = PasswordRuleDefinition & {
  passed: boolean;
};

export type PasswordStrength = 'empty' | 'weak' | 'regular' | 'strong';

export function evaluatePasswordRules(password: string): PasswordRuleState[] {
  return PASSWORD_RULES.map((rule) => ({
    ...rule,
    passed: rule.test(password),
  }));
}

export function getPasswordStrength(password: string, rules = evaluatePasswordRules(password)): PasswordStrength {
  if (!password) return 'empty';

  const passedCount = rules.filter((rule) => rule.passed).length;
  if (rules.every((rule) => rule.passed)) return 'strong';
  if (passedCount >= 2) return 'regular';
  return 'weak';
}

export function isPasswordValid(password: string): boolean {
  return evaluatePasswordRules(password).every((rule) => rule.passed);
}

export function getFirstPasswordError(password: string): string | null {
  const failedRule = evaluatePasswordRules(password).find((rule) => !rule.passed);
  return failedRule?.errorMessage ?? null;
}

export function passwordsMatch(password: string, confirmPassword: string): boolean {
  return confirmPassword.length > 0 && password === confirmPassword;
}
