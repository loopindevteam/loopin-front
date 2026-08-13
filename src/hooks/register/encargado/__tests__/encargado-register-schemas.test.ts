import { managerRegistrationRequestSchema } from '@/types/domain/business';
import { businessGenerationRequestSchema } from '@/types/domain/business';

describe('encargado register schemas', () => {
    it('accepts manager registration payload from registro-automatico.md', () => {
        expect(
            managerRegistrationRequestSchema.parse({
                usu_username: 'nombre_usuario',
                usu_cel: '1122334455',
                usu_dni: '20300111222',
                usu_loc_id: 9999,
            })
        ).toEqual({
            usu_username: 'nombre_usuario',
            usu_cel: '1122334455',
            usu_dni: '20300111222',
            usu_loc_id: 9999,
        });
    });

    it('accepts business generation payload from registro-automatico.md', () => {
        expect(
            businessGenerationRequestSchema.parse({
                negocio: { neg_nom: 'Nombre del negocio' },
                sucursal: {
                    suc_nom: 'Sucursal Centro',
                    suc_dir: 'Direccion 123',
                    suc_cel: '1122334455',
                    rub_id: 1,
                    loc_id: 1,
                },
                encargado: {
                    es_nom: 'Nombre',
                    es_ape: 'Apellido',
                },
            })
        ).toMatchObject({
            negocio: { neg_nom: 'Nombre del negocio' },
            sucursal: { suc_nom: 'Sucursal Centro' },
        });
    });
});
