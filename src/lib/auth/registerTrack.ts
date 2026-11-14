export type RegisterTrack = 'cliente' | 'encargado';

export const REGISTER_TRACK_KEY = 'loopin_register_intent';
export const ENCARGADO_REGISTER_FLOW_QUERY = 'encargado';
export const CLIENTE_REGISTER_FLOW_QUERY = 'cliente';
/** Login que conserva el registro de negocio: sin `flow`, el login borra la marca. */
export const ENCARGADO_REGISTER_LOGIN_PATH = `/login?flow=${ENCARGADO_REGISTER_FLOW_QUERY}`;

/** @deprecated use REGISTER_TRACK_KEY */
export const ENCARGADO_REGISTER_INTENT_KEY = REGISTER_TRACK_KEY;
/** @deprecated use RegisterTrack */
export const ENCARGADO_REGISTER_INTENT_VALUE = 'encargado' as const;

const TRACK_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24;

function readTrackCookie(): string | null {
    if (typeof document === 'undefined') return null;
    const match = document.cookie.match(
        new RegExp(`(?:^|; )${REGISTER_TRACK_KEY}=([^;]*)`)
    );
    return match ? decodeURIComponent(match[1]) : null;
}

function writeTrackCookie(track: RegisterTrack): void {
    if (typeof document === 'undefined') return;
    document.cookie = `${REGISTER_TRACK_KEY}=${track}; path=/; max-age=${TRACK_COOKIE_MAX_AGE_SECONDS}; SameSite=Lax`;
}

function eraseTrackCookie(): void {
    if (typeof document === 'undefined') return;
    document.cookie = `${REGISTER_TRACK_KEY}=; path=/; max-age=0; SameSite=Lax`;
}

function isRegisterTrack(value: string | null): value is RegisterTrack {
    return value === 'cliente' || value === 'encargado';
}

export function setRegisterTrack(track: RegisterTrack): void {
    if (typeof window === 'undefined') return;
    sessionStorage.setItem(REGISTER_TRACK_KEY, track);
    writeTrackCookie(track);
}

export function clearRegisterTrack(): void {
    if (typeof window === 'undefined') return;
    sessionStorage.removeItem(REGISTER_TRACK_KEY);
    eraseTrackCookie();
}

export function getRegisterTrack(): RegisterTrack | null {
    if (typeof window === 'undefined') return null;

    const fromSession = sessionStorage.getItem(REGISTER_TRACK_KEY);
    const fromCookie = readTrackCookie();
    const track = isRegisterTrack(fromSession)
        ? fromSession
        : isRegisterTrack(fromCookie)
          ? fromCookie
          : null;

    if (track && fromSession !== track) {
        sessionStorage.setItem(REGISTER_TRACK_KEY, track);
    }

    return track;
}

export function setEncargadoRegisterIntent(): void {
    setRegisterTrack('encargado');
}

export function setClienteRegisterTrack(): void {
    setRegisterTrack('cliente');
}

export function clearEncargadoRegisterIntent(): void {
    clearRegisterTrack();
}

export function isEncargadoRegisterIntent(): boolean {
    return getRegisterTrack() === 'encargado';
}

export function isClienteRegisterTrack(): boolean {
    return getRegisterTrack() === 'cliente';
}
