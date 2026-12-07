import { generateUsernameFromName } from '@/lib/auth/generateUsername';
import { encargadoManagerFormSchema } from '@/types/domain/encargado-register';

describe('generateUsernameFromName', () => {
    it('builds username from nombre and apellido with suffix', () => {
        const username = generateUsernameFromName('Juan', 'Perez');
        expect(username).toMatch(/^juanperez\d{3}$/);
    });

    it('no pasa los 100 caracteres que guarda el back', () => {
        const username = generateUsernameFromName('a'.repeat(50), 'b'.repeat(50));
        expect(username).toHaveLength(100);
        expect(username).toMatch(/^a{50}b{47}\d{3}$/);
    });
});

describe('encargadoManagerFormSchema', () => {
    it('accepts step2 form with profile fields', () => {
        expect(
            encargadoManagerFormSchema.parse({
                es_nom: 'Juan',
                es_ape: 'Perez',
                usu_cel: '1122334455',
                usu_dni: '20123456786',
                usu_loc_id: 9999,
                acceptedTerms: true,
            })
        ).toMatchObject({
            es_nom: 'Juan',
            es_ape: 'Perez',
            usu_dni: '20123456786',
        });
    });
});
