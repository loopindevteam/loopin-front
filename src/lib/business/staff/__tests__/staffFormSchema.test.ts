import { staffFormSchema } from '@/lib/business/staff/staffFormSchema';

const validPayload = {
    usu_username: 'operador_caja',
    usu_mail: 'caja@example.com',
    usu_password: 'Password!',
    confirmPassword: 'Password!',
    tip_id: 4 as const,
    usu_cel: '1122334455',
    es_nom: 'Nombre',
    es_ape: 'Apellido',
};

describe('staffFormSchema', () => {
    it('accepts valid staff payload', () => {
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
