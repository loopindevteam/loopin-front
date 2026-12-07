import { describe, expect, it, vi } from 'vitest';

const initializeAuth = vi.fn(() => ({ kind: 'initialized-auth' }));
const getAuth = vi.fn(() => ({ kind: 'default-auth' }));
const getNativeAuthPersistence = vi.fn(() => 'async-storage-persistence');

vi.mock('firebase/auth', () => ({
  initializeAuth,
  getAuth,
}));

vi.mock('./nativeAuthPersistence', () => ({
  getNativeAuthPersistence,
}));

describe('createFirebaseAuth (native)', () => {
  it('uses AsyncStorage persistence', async () => {
    vi.resetModules();
    const { createFirebaseAuth } = await import('./firebaseAuth.native');

    const auth = createFirebaseAuth({ name: '[DEFAULT]' } as never);

    expect(getNativeAuthPersistence).toHaveBeenCalled();
    expect(initializeAuth).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ persistence: 'async-storage-persistence' })
    );
    expect(auth).toEqual({ kind: 'initialized-auth' });
  });

  it('falls back to getAuth when already initialized', async () => {
    vi.resetModules();
    initializeAuth.mockImplementationOnce(() => {
      const error = new Error('already initialized') as Error & { code: string };
      error.code = 'auth/already-initialized';
      throw error;
    });

    const { createFirebaseAuth } = await import('./firebaseAuth.native');
    const auth = createFirebaseAuth({ name: '[DEFAULT]' } as never);

    expect(getAuth).toHaveBeenCalled();
    expect(auth).toEqual({ kind: 'default-auth' });
  });
});

describe('createFirebaseAuth (web)', () => {
  it('uses getAuth', async () => {
    vi.resetModules();
    const getAuthWeb = vi.fn(() => ({ kind: 'web-auth' }));
    vi.doMock('firebase/auth', () => ({ getAuth: getAuthWeb }));

    const { createFirebaseAuth } = await import('./firebaseAuth');
    const auth = createFirebaseAuth({ name: '[DEFAULT]' } as never);

    expect(getAuthWeb).toHaveBeenCalled();
    expect(auth).toEqual({ kind: 'web-auth' });
  });
});
