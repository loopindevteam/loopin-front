import { afterEach, describe, expect, it } from 'vitest';
import { getLegalResources } from './legalResources';

const originalEnv = { ...process.env };

afterEach(() => {
  process.env = { ...originalEnv };
});

describe('getLegalResources', () => {
  it('keeps pending legal pages unavailable without inventing URLs', () => {
    delete process.env.EXPO_PUBLIC_PRIVACY_POLICY_URL;
    delete process.env.EXPO_PUBLIC_TERMS_URL;
    delete process.env.EXPO_PUBLIC_ACCOUNT_DELETION_URL;

    const resources = getLegalResources();

    expect(resources.find((resource) => resource.key === 'privacy')?.url).toBeNull();
    expect(resources.find((resource) => resource.key === 'terms')?.url).toBeNull();
    expect(resources.find((resource) => resource.key === 'accountDeletion')?.url).toBeNull();
    expect(resources.find((resource) => resource.key === 'support')?.url).toContain('whatsapp');
  });

  it('normalizes configured public URLs', () => {
    process.env.EXPO_PUBLIC_PRIVACY_POLICY_URL = ' https://loopin.app/privacidad ';

    expect(
      getLegalResources().find((resource) => resource.key === 'privacy')?.url,
    ).toBe('https://loopin.app/privacidad');
  });
});
