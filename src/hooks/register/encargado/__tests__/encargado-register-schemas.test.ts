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

    describe('documento (DNI / CUIT)', () => {
        const base = {
            es_nom: 'Diego',
            es_ape: 'Gomez',
            usu_cel: '3516854111',
            usu_loc_id: 9999,
            acceptedTerms: true,
        };
        const parse = (usu_doc_tipo: 'dni' | 'cuit', usu_dni: string) =>
            encargadoManagerFormSchema.safeParse({ ...base, usu_doc_tipo, usu_dni });

        it.each(['1234567', '12345678'])('accepts DNI %s', (dni) => {
            expect(parse('dni', dni).success).toBe(true);
        });

        it.each(['123456', '123456789', '1234567a', '00000000', ''])('rejects DNI "%s"', (dni) => {
            expect(parse('dni', dni).success).toBe(false);
        });

        it('accepts a CUIT with a correct check digit', () => {
            expect(parse('cuit', '20123456786').success).toBe(true);
            expect(parse('cuit', '30500010912').success).toBe(true);
        });

        it.each(['20123456787', '99123456786', '2012345678', '201234567860', '20-12345678-6'])(
            'rejects CUIT "%s"',
            (cuit) => {
                expect(parse('cuit', cuit).success).toBe(false);
            }
        );

        it('does not accept a DNI-length value as CUIT nor a CUIT as DNI', () => {
            expect(parse('cuit', '12345678').success).toBe(false);
            expect(parse('dni', '20123456786').success).toBe(false);
        });
    });
});
