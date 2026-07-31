import type { AuthRole } from '@loopin/api-contracts';

export const CLIENT_HOME_ROUTE = '/home';
export const MOBILE_CLIENT_HOME_ROUTE = '/(cliente)/(tabs)/home';

export {
  APP_ROLE_WHITELIST,
  assertClienteRole,
  assertRoleAllowed,
  getRoleAccessDeniedMessage,
  getWhitelistedRoles,
  isClienteRole,
  isRoleAllowed,
  type AppSurface,
  type WhitelistedRole,
} from './roleWhitelist';

export type { AuthRole };

export {
  PASSWORD_RULES,
  evaluatePasswordRules,
  getFirstPasswordError,
  getPasswordStrength,
  isPasswordValid,
  passwordsMatch,
  type PasswordRuleDefinition,
  type PasswordRuleId,
  type PasswordRuleState,
  type PasswordStrength,
} from './passwordPolicy';

export {
  isAccountInactiveReason,
  isEmailNotVerifiedReason,
  isIncompleteClienteOnboardingReason,
} from './onboarding';
