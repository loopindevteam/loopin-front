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
                usu_dni: '20123456786',
                usu_loc_id: 9999,
                acceptedTerms: true,
            })
        ).toMatchObject({
            es_nom: 'Diego',
            es_ape: 'Gomez',
            usu_doc_tipo: 'cuil',
            usu_dni: '20123456786',
        });
    });

    describe('documento (CUIL / CUIT)', () => {
        const base = {
            es_nom: 'Diego',
            es_ape: 'Gomez',
            usu_cel: '3516854111',
            usu_loc_id: 9999,
            acceptedTerms: true,
        };
        const parse = (usu_doc_tipo: 'cuil' | 'cuit', usu_dni: string) =>
            encargadoManagerFormSchema.safeParse({ ...base, usu_doc_tipo, usu_dni });

        it('accepts a CUIL of a person with a correct check digit', () => {
            expect(parse('cuil', '20123456786').success).toBe(true);
        });

        it('rejects a company prefix as CUIL but accepts it as CUIT', () => {
            expect(parse('cuil', '30500010912').success).toBe(false);
            expect(parse('cuit', '30500010912').success).toBe(true);
        });

        it('accepts a CUIT with a correct check digit', () => {
            expect(parse('cuit', '20123456786').success).toBe(true);
            expect(parse('cuit', '30123456781').success).toBe(true);
        });

        it.each(['20123456787', '99123456786', '2012345678', '201234567860', '20-12345678-6', ''])(
            'rejects "%s" for both types',
            (value) => {
                expect(parse('cuit', value).success).toBe(false);
                expect(parse('cuil', value).success).toBe(false);
            }
        );

        it('no longer accepts a DNI', () => {
            expect(parse('cuil', '12345678').success).toBe(false);
            expect(parse('cuit', '12345678').success).toBe(false);
        });
    });
});
