import { createCumpleanosFromTemplateAction } from '../cumpleanos';
import { serverFetch } from '@/lib/server/api/serverFetch';

jest.mock('@/lib/server/api/serverFetch', () => ({ serverFetch: jest.fn() }));
jest.mock('@/lib/server/auth/requireAuth', () => ({
    requireRole: jest.fn().mockResolvedValue({ token: 'enc-token' }),
}));
jest.mock('@/lib/server/cache/safeUpdateTags', () => ({ safeUpdateTags: jest.fn() }));

const INPUT = {
    template: { pro_nom: 'Hamburguesa', pro_url_foto: 'https://img.test/h.jpg', pro_tyc: null },
    coupon: {
        cod_prom_publico: 'cumple',
        cod_prom_uso_max: 10,
        cod_prom_nom: 'Regalo',
        cod_prom_desc: 'Una hamburguesa',
        cod_prom_tyc: '',
    },
};

describe('createCumpleanosFromTemplateAction', () => {
    const fetchSpy = jest.fn();

    beforeEach(() => {
        jest.mocked(serverFetch).mockReset();
        fetchSpy.mockReset();
        global.fetch = fetchSpy as unknown as typeof fetch;
    });

    it('reuses the birthday product left by a failed previous attempt', async () => {
        jest.mocked(serverFetch).mockImplementation(async (path: string) => {
            if (path === '/productos/cumple/encargado') {
                return { data: { pro_id: 77, tiene_cupon: false } };
            }
            return {};
        });

        const result = await createCumpleanosFromTemplateAction(INPUT);

        expect(result.ok).toBe(true);
        if (result.ok) {
            expect(result.data.reusoProducto).toBe(true);
            expect(result.data.mensaje).toContain(
                'si querés otra foto, cambiala desde este panel'
            );
        }
        // Ni la foto ni el alta del producto: se usa el que ya existe.
        expect(fetchSpy).not.toHaveBeenCalled();
        expect(serverFetch).toHaveBeenCalledWith(
            '/codigos_promocion',
            expect.objectContaining({
                method: 'POST',
                body: expect.stringContaining('"pro_id":77'),
            })
        );
    });

    it('explains that the coupon already exists instead of creating another product', async () => {
        jest.mocked(serverFetch).mockResolvedValueOnce({ data: { pro_id: 77, tiene_cupon: true } });

        const result = await createCumpleanosFromTemplateAction(INPUT);

        expect(result.ok).toBe(false);
        if (!result.ok) {
            expect(result.error.message).toBe(
                'Ya tenés un cupón de cumpleaños. Recargá la página para verlo.'
            );
        }
        expect(fetchSpy).not.toHaveBeenCalled();
        expect(serverFetch).toHaveBeenCalledTimes(1);
    });
});
