import { renderHook } from '@testing-library/react';
import { useAuth } from '../useAuth';
import { useUserProfile } from '../userProfile';

jest.mock('../useAuth', () => ({
  useAuth: jest.fn(),
}));

const mockUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;

describe('useUserProfile', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseAuth.mockReturnValue({
      user: { uid: 'test-user-123' },
      userProfile: null,
      isLoading: false,
      isAuthenticated: true,
      loading: false,
      login: jest.fn(),
      logout: jest.fn(),
      register: jest.fn(),
    } as unknown as ReturnType<typeof useAuth>);
  });

  test('userData es null cuando no hay perfil en auth', () => {
    const { result } = renderHook(() => useUserProfile());

    expect(result.current.userData).toBeNull();
    expect(result.current.error).toBeNull();
  });

  test('expone datos del perfil desde useAuth', () => {
    mockUseAuth.mockReturnValue({
      user: { uid: 'test-user-123' },
      userProfile: {
        mensaje: 'ok',
        usuario: {
          usu_id: '1',
          usu_activo: 1,
          usu_username: 'jperez',
          usu_mail: 'juan@test.com',
          usu_cel: '',
          usu_fecha_alta: '',
          usu_fecha_baja: '',
          usu_fecha_ultimo_login: '',
          usu_login_count: 0,
          usu_dni: '12345678',
          usu_loc_id: 1,
          tip_id: 1,
        },
        cliente: {
          cli_id: 1,
          cli_nom: 'Juan',
          cli_ape: 'Pérez',
          cli_fec_nac: '1990-01-01',
        },
      },
      isLoading: false,
      isAuthenticated: true,
      loading: false,
      login: jest.fn(),
      logout: jest.fn(),
      register: jest.fn(),
    } as unknown as ReturnType<typeof useAuth>);

    const { result } = renderHook(() => useUserProfile());

    expect(result.current.userData).toMatchObject({
      cli_nom: 'Juan',
      cli_ape: 'Pérez',
      usu_username: 'jperez',
    });
    expect(result.current.nombreCompleto).toBe('Juan Pérez');
    expect(result.current.nombre).toBe('Juan');
    expect(result.current.apellido).toBe('Pérez');
    expect(result.current.cliId).toBe(1);
    expect(result.current.usuId).toBe('1');
    expect(result.current.error).toBeNull();
  });

  test('lee cli_* planos de ver_perfil y cli_id cuando viene; sin cli_id no inventa tag', () => {
    mockUseAuth.mockReturnValue({
      user: { uid: 'firebase-uid-abc' },
      userProfile: {
        mensaje: 'Usuario obtenido correctamente',
        usuario: {
          cli_id: 99,
          usu_username: 'joaquin',
          usu_mail: 'joaquin@test.com',
          usu_cel: '',
          usu_dni: '',
          cli_nom: 'Joaquin',
          cli_ape: 'Pozzo',
          cli_fec_nac: null,
          loc_nom: 'CABA',
        },
      },
      isLoading: false,
      isAuthenticated: true,
      loading: false,
      login: jest.fn(),
      logout: jest.fn(),
      register: jest.fn(),
    } as unknown as ReturnType<typeof useAuth>);

    const { result } = renderHook(() => useUserProfile());

    expect(result.current.nombre).toBe('Joaquin');
    expect(result.current.apellido).toBe('Pozzo');
    expect(result.current.nombreCompleto).toBe('Joaquin Pozzo');
    expect(result.current.cliId).toBe(99);
    expect(result.current.usuId).toBe('firebase-uid-abc');
    expect(result.current.userData).toMatchObject({
      cli_nom: 'Joaquin',
      cli_ape: 'Pozzo',
      cli_id: 99,
    });
  });

  test('cliId es null si ver_perfil no manda cli_id', () => {
    mockUseAuth.mockReturnValue({
      user: { uid: 'firebase-uid-abc' },
      userProfile: {
        mensaje: 'ok',
        usuario: {
          usu_username: 'joaquin',
          usu_mail: 'joaquin@test.com',
          cli_nom: 'Joaquin',
          cli_ape: 'Pozzo',
        },
      },
      isLoading: false,
      isAuthenticated: true,
      loading: false,
      login: jest.fn(),
      logout: jest.fn(),
      register: jest.fn(),
    } as unknown as ReturnType<typeof useAuth>);

    const { result } = renderHook(() => useUserProfile());

    expect(result.current.cliId).toBeNull();
  });

  test('no trata unauth/logout como error de carga', () => {
    mockUseAuth.mockReturnValue({
      user: null,
      userProfile: null,
      isLoading: false,
      isAuthenticated: false,
      isLoggingOut: true,
      loading: false,
      login: jest.fn(),
      logout: jest.fn(),
      register: jest.fn(),
    } as unknown as ReturnType<typeof useAuth>);

    const { result } = renderHook(() => useUserProfile());

    expect(result.current.userData).toBeNull();
    expect(result.current.error).toBeNull();
    expect(result.current.isLoading).toBe(true);
  });
});
