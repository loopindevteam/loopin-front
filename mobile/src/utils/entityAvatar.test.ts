import { describe, expect, it } from 'vitest';
import { getEntityInitials } from './entityAvatar';

describe('getEntityInitials', () => {
  it('prefers nombre + apellido (máx. 2)', () => {
    expect(getEntityInitials({ nombre: 'Joaquín', apellido: 'Pozzo' })).toBe('JP');
  });

  it('uses email local-part when there is no name (register step)', () => {
    expect(
      getEntityInitials({
        email: 'tacini5242@koboywin.com',
        fallback: 'CL',
      })
    ).toBe('TA');
  });

  it('falls back to username after email', () => {
    expect(getEntityInitials({ username: 'cliente_1', fallback: '?' })).toBe('CL');
  });

  it('prefers real name over email', () => {
    expect(
      getEntityInitials({
        nombre: 'Ana',
        apellido: 'López',
        email: 'tacini5242@koboywin.com',
      })
    ).toBe('AL');
  });
});
