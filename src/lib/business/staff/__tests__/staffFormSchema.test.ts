import { staffFormSchema } from '@/lib/business/staff/staffFormSchema';

const validPayload = {
    usu_mail: 'caja@example.com',
    usu_password: 'Password!',
    confirmPassword: 'Password!',
    tip_id: 4 as const,
    usu_cel: '1122334455',
    es_nom: 'Nombre',
    es_ape: 'Apellido',
};

describe('staffFormSchema', () => {
    it('accepts valid staff payload without username', () => {
        expect(() => staffFormSchema.parse(validPayload)).not.toThrow();
    });

    it('rejects weak password', () => {
        expect(() =>
            staffFormSchema.parse({
                ...validPayload,
                usu_password: 'weak',
                confirmPassword: 'weak',
            })
        ).toThrow();
    });

    it('avisa en castellano el largo de la contraseña', () => {
        const short = staffFormSchema.safeParse({
            ...validPayload,
            usu_password: 'Ab!',
            confirmPassword: 'Ab!',
        });
        expect(short.error?.issues[0].message).toBe('La contraseña debe tener al menos 6 caracteres');

        const long = 'A!' + 'a'.repeat(127);
        const tooLong = staffFormSchema.safeParse({
            ...validPayload,
            usu_password: long,
            confirmPassword: long,
        });
        expect(tooLong.error?.issues[0].message).toBe('La contraseña puede tener hasta 128 caracteres');
    });

    it('normaliza el celular y valida su formato', () => {
        expect(staffFormSchema.parse({ ...validPayload, usu_cel: '+54 9 11 2233-4455' }).usu_cel).toBe(
            '1122334455'
        );
        expect(staffFormSchema.safeParse({ ...validPayload, usu_cel: '1234' }).success).toBe(false);
    });

    it('rejects invalid role', () => {
        expect(() =>
            staffFormSchema.parse({
                ...validPayload,
                tip_id: 1,
            })
        ).toThrow();
    });

    it('rejects password mismatch', () => {
        expect(() =>
            staffFormSchema.parse({
                ...validPayload,
                confirmPassword: 'OtherPass1!',
            })
        ).toThrow(/no coinciden/i);
    });
});
