import { afterEach, describe, expect, it } from 'vitest';
import { getEncargadoRegisterUrl } from './webAppResources';

const originalEnv = { ...process.env };

afterEach(() => {
  process.env = { ...originalEnv };
});

describe('getEncargadoRegisterUrl', () => {
  it('returns null when no web URLs are configured', () => {
    delete process.env.EXPO_PUBLIC_ENCARGADO_REGISTER_URL;
    delete process.env.EXPO_PUBLIC_WEB_APP_URL;

    expect(getEncargadoRegisterUrl()).toBeNull();
  });

  it('builds the encargado path from the web app base URL', () => {
    delete process.env.EXPO_PUBLIC_ENCARGADO_REGISTER_URL;
    process.env.EXPO_PUBLIC_WEB_APP_URL = ' https://loopin.com.ar/ ';

    expect(getEncargadoRegisterUrl()).toBe('https://loopin.com.ar/register/encargado/step1');
  });

  it('prefers an explicit encargado register URL', () => {
    process.env.EXPO_PUBLIC_WEB_APP_URL = 'https://loopin.com.ar';
    process.env.EXPO_PUBLIC_ENCARGADO_REGISTER_URL = ' https://staging.example/register/encargado/step1 ';

    expect(getEncargadoRegisterUrl()).toBe('https://staging.example/register/encargado/step1');
  });
});
