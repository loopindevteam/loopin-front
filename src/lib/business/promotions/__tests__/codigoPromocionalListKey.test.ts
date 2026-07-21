import { codigoPromocionalListKey } from '../codigoPromocionalListKey';
import type { CodigoPromocional } from '@/types/domain/codigos';

describe('codigoPromocionalListKey', () => {
    it('uses composite key when neg_id and suc_id are present', () => {
        const codigo: CodigoPromocional = {
            cod_prom_publico: 'PROMO10',
            cod_prom_fecha_emision: '2026-01-01',
            cod_prom_fecha_expiracion: '2026-12-31',
            cod_prom_uso_max: 1,
            pro_nom: 'Café',
            est_cod_nom: 'Activo',
            pro_url_foto: '',
            suc_nom: 'Centro',
            pro_tyc: '',
            cod_prom_tyc: null,
            neg_id: 10,
            suc_id: 1,
        };

        expect(codigoPromocionalListKey(codigo)).toBe('10:1:PROMO10');
    });

    it('falls back to code when branch ids are missing', () => {
        const codigo: CodigoPromocional = {
            cod_prom_publico: 'PROMO10',
            cod_prom_fecha_emision: '2026-01-01',
            cod_prom_fecha_expiracion: '2026-12-31',
            cod_prom_uso_max: 1,
            pro_nom: 'Café',
            est_cod_nom: 'Activo',
            pro_url_foto: '',
            suc_nom: 'Centro',
            pro_tyc: '',
            cod_prom_tyc: null,
        };

        expect(codigoPromocionalListKey(codigo)).toBe('PROMO10');
    });
});
