import {
    BIRTH_DATE_FUTURE_MESSAGE,
    BIRTH_DATE_INVALID_MESSAGE,
    BIRTH_DATE_REQUIRED_MESSAGE,
    BIRTH_DATE_TOO_OLD_MESSAGE,
    getBirthDateError,
} from '../birthDate';
import { DNI_INVALID_MESSAGE, DNI_REQUIRED_MESSAGE, getDniError } from '../documento';
import { maxLengthMessage } from '../limits';
import { personNameField } from '../persona';
import {
    PHONE_INVALID_MESSAGE,
    PHONE_REQUIRED_MESSAGE,
    getPhoneError,
    normalizePhoneAr,
    phoneField,
} from '../phone';

describe('normalizePhoneAr', () => {
    // Mismos casos que tests/core/test_validaciones.py del back.
    it.each([
        '1123456789',
        '11 2345-6789',
        '(011) 2345-6789',
        '+54 9 11 2345 6789',
        '54 11 2345 6789',
        '+54 011 2345 6789',
    ])('lleva %s a 10 dígitos', (raw) => {
        expect(normalizePhoneAr(raw)).toBe('1123456789');
    });

    it.each(['12345', '0351 15 555 5555', '11 15 2345 6789', 'abc'])('rechaza %s', (raw) => {
        expect(normalizePhoneAr(raw)).toBeNull();
        expect(getPhoneError(raw)).toBe(PHONE_INVALID_MESSAGE);
    });

    it('acepta vacío solo si el campo es opcional', () => {
        expect(normalizePhoneAr('  ')).toBe('');
        expect(getPhoneError('')).toBeNull();
        expect(getPhoneError('', { required: true })).toBe(PHONE_REQUIRED_MESSAGE);
    });
});

describe('phoneField', () => {
    it('entrega el número normalizado', () => {
        expect(phoneField({ required: true }).parse('+54 9 351 555-5555')).toBe('3515555555');
    });

    it('usa el mensaje propio del formulario cuando falta', () => {
        const result = phoneField({ required: true, requiredMessage: 'Ingresá tu celular' }).safeParse('');
        expect(result.success).toBe(false);
        expect(result.error?.issues[0].message).toBe('Ingresá tu celular');
    });
});

describe('getDniError', () => {
    it('acepta 7 u 8 números', () => {
        expect(getDniError('1234567')).toBeNull();
        expect(getDniError(' 30111222 ')).toBeNull();
    });

    it.each(['123456', '123456789', '30.111.222', '12a45678'])('rechaza %s', (raw) => {
        expect(getDniError(raw)).toBe(DNI_INVALID_MESSAGE);
    });

    it('pide el DNI si está vacío', () => {
        expect(getDniError('')).toBe(DNI_REQUIRED_MESSAGE);
    });
});

describe('getBirthDateError', () => {
    const today = new Date(2026, 5, 15);

    it('acepta hoy y hasta 130 años atrás', () => {
        expect(getBirthDateError('2026-06-15', today)).toBeNull();
        expect(getBirthDateError('1896-06-15', today)).toBeNull();
    });

    it('rechaza fechas futuras o de hace más de 130 años', () => {
        expect(getBirthDateError('2026-06-16', today)).toBe(BIRTH_DATE_FUTURE_MESSAGE);
        expect(getBirthDateError('1896-06-14', today)).toBe(BIRTH_DATE_TOO_OLD_MESSAGE);
    });

    it('rechaza fechas vacías o que no existen', () => {
        expect(getBirthDateError('', today)).toBe(BIRTH_DATE_REQUIRED_MESSAGE);
        expect(getBirthDateError('2026-02-30', today)).toBe(BIRTH_DATE_INVALID_MESSAGE);
        expect(getBirthDateError('15/06/2000', today)).toBe(BIRTH_DATE_INVALID_MESSAGE);
    });

    it('el 29 de febrero no rompe el límite', () => {
        expect(getBirthDateError('1898-02-28', new Date(2028, 1, 29))).toBeNull();
    });
});

describe('personNameField', () => {
    it('limita al largo de la columna', () => {
        const result = personNameField('El nombre').safeParse('a'.repeat(51));
        expect(result.success).toBe(false);
        expect(result.error?.issues[0].message).toBe(maxLengthMessage('El nombre', 50));
    });
});
