import { generateUsernameFromName } from '@/lib/auth/generateUsername';
import { encargadoManagerFormSchema } from '@/types/domain/encargado-register';

describe('generateUsernameFromName', () => {
    it('builds username from nombre and apellido with suffix', () => {
        const username = generateUsernameFromName('Juan', 'Perez');
        expect(username).toMatch(/^juanperez\d{3}$/);
    });
});

describe('encargadoManagerFormSchema', () => {
    it('accepts step2 form with profile fields', () => {
        expect(
            encargadoManagerFormSchema.parse({
                es_nom: 'Juan',
                es_ape: 'Perez',
                usu_username: 'juanperez123',
                usu_cel: '1122334455',
                usu_dni: '20300111222',
                usu_loc_id: 9999,
                acceptedTerms: true,
            })
        ).toMatchObject({
            es_nom: 'Juan',
            es_ape: 'Perez',
            usu_username: 'juanperez123',
        });
    });
});
