import { step1Schema } from '../useRegisterStep1Form';

const validPassword = 'Prueba123-';

describe('step1Schema', () => {
    it('trims and lowercases email', () => {
        const parsed = step1Schema.parse({
            email: '  Stribouley@Yahoo.com.ar  ',
            password: validPassword,
            confirmPassword: validPassword,
        });

        expect(parsed.email).toBe('stribouley@yahoo.com.ar');
    });

    it('accepts hotmail and yahoo.com.ar', () => {
        expect(
            step1Schema.safeParse({
                email: 'leonardo28mag@hotmail.com',
                password: validPassword,
                confirmPassword: validPassword,
            }).success
        ).toBe(true);
    });

    it('rejects disposable emails', () => {
        const result = step1Schema.safeParse({
            email: 'a@tempmail.com',
            password: validPassword,
            confirmPassword: validPassword,
        });

        expect(result.success).toBe(false);
        if (!result.success) {
            expect(result.error.issues[0]?.message).toBe(
                'No se permiten emails temporales o desechables'
            );
        }
    });
});
