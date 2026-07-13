import {
    isEncargadoRegisterIntent,
    isClienteRegisterTrack,
    setEncargadoRegisterIntent,
    setClienteRegisterTrack,
    clearEncargadoRegisterIntent,
    getRegisterTrack,
    ENCARGADO_REGISTER_INTENT_KEY,
} from '@/lib/auth/registerIntent';

describe('registerTrack', () => {
    beforeEach(() => {
        sessionStorage.clear();
        document.cookie = `${ENCARGADO_REGISTER_INTENT_KEY}=; path=/; max-age=0`;
    });

    it('persists encargado track in sessionStorage and cookie', () => {
        setEncargadoRegisterIntent();
        expect(getRegisterTrack()).toBe('encargado');
        expect(sessionStorage.getItem(ENCARGADO_REGISTER_INTENT_KEY)).toBe('encargado');
        expect(document.cookie).toContain(`${ENCARGADO_REGISTER_INTENT_KEY}=encargado`);
    });

    it('persists cliente track', () => {
        setClienteRegisterTrack();
        expect(getRegisterTrack()).toBe('cliente');
        expect(isClienteRegisterTrack()).toBe(true);
        expect(isEncargadoRegisterIntent()).toBe(false);
    });

    it('reads track from cookie when sessionStorage is empty', () => {
        document.cookie = `${ENCARGADO_REGISTER_INTENT_KEY}=encargado; path=/`;
        expect(isEncargadoRegisterIntent()).toBe(true);
        expect(sessionStorage.getItem(ENCARGADO_REGISTER_INTENT_KEY)).toBe('encargado');
    });

    it('clears track from sessionStorage and cookie', () => {
        setEncargadoRegisterIntent();
        clearEncargadoRegisterIntent();
        expect(isEncargadoRegisterIntent()).toBe(false);
        expect(document.cookie).not.toContain(`${ENCARGADO_REGISTER_INTENT_KEY}=encargado`);
    });
});
