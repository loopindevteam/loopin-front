import { managerRegistrationRequestSchema } from '@/types/domain/business';
import { businessGenerationRequestSchema } from '@/types/domain/business';
import { encargadoManagerFormSchema } from '@/types/domain/encargado-register';

describe('encargado register schemas', () => {
    it('accepts manager registration payload from registro-automatico.md', () => {
        expect(
            managerRegistrationRequestSchema.parse({
                usu_username: 'nombre_usuario',
                usu_cel: '1122334455',
                usu_dni: '20300111222',
                usu_loc_id: 9999,
                tyc_version: '1.0',
            })
        ).toEqual({
            usu_username: 'nombre_usuario',
            usu_cel: '1122334455',
            usu_dni: '20300111222',
            usu_loc_id: 9999,
            tyc_version: '1.0',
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

    it('accepts step2 form without usu_username', () => {
        expect(
            encargadoManagerFormSchema.parse({
                es_nom: 'Diego',
                es_ape: 'Gomez',
                usu_cel: '3516854111',
                usu_dni: '11375283',
                usu_loc_id: 9999,
                acceptedTerms: true,
            })
        ).toMatchObject({
            es_nom: 'Diego',
            es_ape: 'Gomez',
            usu_dni: '11375283',
        });
    });
});
