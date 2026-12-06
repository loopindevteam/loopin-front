import {
    PRODUCT_POINTS_REQUIRED_MESSAGE,
    PRODUCT_STOCK_REQUIRED_MESSAGE,
    productoSchema,
} from '../schema';

const base = {
    pro_nom: 'Café',
    pro_tip_id: 1,
    pro_puntos_canje: 10,
    pro_cantidad_disp: 5,
    pro_tyc: '',
    pro_activo: 1,
};

describe('productoSchema', () => {
    it('pide al menos 1 punto en un producto común', () => {
        const result = productoSchema.safeParse({ ...base, pro_puntos_canje: 0 });
        expect(result.success).toBe(false);
        expect(result.error?.issues).toEqual([
            expect.objectContaining({
                path: ['pro_puntos_canje'],
                message: PRODUCT_POINTS_REQUIRED_MESSAGE,
            }),
        ]);
    });

    it('marca el stock por separado', () => {
        const result = productoSchema.safeParse({ ...base, pro_cantidad_disp: undefined });
        expect(result.success).toBe(false);
        expect(result.error?.issues.map((issue) => issue.path)).toEqual([['pro_cantidad_disp']]);
    });

    it('un input vacío (NaN de valueAsNumber) muestra el mensaje en castellano', () => {
        const result = productoSchema.safeParse({
            ...base,
            pro_puntos_canje: NaN,
            pro_cantidad_disp: NaN,
        });
        expect(result.success).toBe(false);
        expect(result.error?.issues).toEqual([
            expect.objectContaining({
                path: ['pro_puntos_canje'],
                message: PRODUCT_POINTS_REQUIRED_MESSAGE,
            }),
            expect.objectContaining({
                path: ['pro_cantidad_disp'],
                message: PRODUCT_STOCK_REQUIRED_MESSAGE,
            }),
        ]);
    });

    it('deja el de cumpleaños en 0 puntos', () => {
        expect(productoSchema.safeParse({ ...base, pro_tip_id: 3, pro_puntos_canje: 0 }).success).toBe(true);
    });
});
