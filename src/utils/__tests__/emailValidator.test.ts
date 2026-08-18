import { validateEmailDomain } from '@/utils/emailValidator';

describe('validateEmailDomain', () => {
    it('allows gmail, hotmail and yahoo including regional domains', () => {
        expect(validateEmailDomain('stribouley@yahoo.com.ar').isValid).toBe(true);
        expect(validateEmailDomain('leonardo28mag@hotmail.com').isValid).toBe(true);
        expect(validateEmailDomain('user@gmail.com').isValid).toBe(true);
    });

    it('trims dead spaces before validating', () => {
        expect(validateEmailDomain('  user@gmail.com  ')).toEqual({
            isValid: true,
            domain: 'gmail.com',
        });
    });

    it('rejects disposable domains only', () => {
        expect(validateEmailDomain('a@mailinator.com')).toEqual({
            isValid: false,
            error: 'No se permiten emails temporales o desechables',
            domain: 'mailinator.com',
        });
    });

    it('rejects invalid format', () => {
        expect(validateEmailDomain('not-an-email').isValid).toBe(false);
        expect(validateEmailDomain('').isValid).toBe(false);
    });
});
