import { CuponService } from '@/api/endpoints/cupon';

jest.mock('@/api/client', () => ({
    ApiClient: jest.fn().mockImplementation(() => ({
        get: jest.fn(),
        post: jest.fn(),
        put: jest.fn(),
        delete: jest.fn(),
    })),
}));

type CuponServiceTestApi = {
    api: {
        get: jest.Mock;
    };
};

function getServiceApi(service: CuponService): CuponServiceTestApi['api'] {
    return (service as unknown as CuponServiceTestApi).api;
}

describe('cupon contracts', () => {
    it('uses the ASCII birthday coupons key from the testing API contract', async () => {
        const service = new CuponService();
        const api = getServiceApi(service);
        api.get.mockResolvedValue({
            cupones_cumpleanos: [{
                cod_prom_publico: 'CUMPLE-1',
                cod_prom_fecha_emision: '2026-06-01',
                cod_prom_fecha_expiracion: '2026-06-30',
                cod_prom_uso_max: 1,
                pro_nom: 'Regalo',
                pro_url_foto: '',
                suc_nom: 'Centro',
                pro_tyc: '',
                cod_prom_tyc: '',
            }],
            mensaje: 'Cupones de cumpleanos obtenidos correctamente',
        });

        await expect(service.getCuponesCumpleanosArray()).resolves.toEqual([
            expect.objectContaining({ cod_prom_publico: 'CUMPLE-1' }),
        ]);
        expect(api.get).toHaveBeenCalledWith('/codigos_promocion/cumple');
    });

    it('keeps temporary compatibility with the previous birthday coupons key', async () => {
        const service = new CuponService();
        getServiceApi(service).get.mockResolvedValue({
            cupones_cumpleaños: [],
            mensaje: 'ok',
        });

        await expect(service.getCuponesCumpleanosArray()).resolves.toEqual([]);
    });
});
