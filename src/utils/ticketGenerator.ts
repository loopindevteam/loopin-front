/**
 * Genera un número de ticket aleatorio con formato T-XXXXXX
 * @returns string - Ticket en formato T-123456
 */
export const generateRandomTicket = (): string => {
    const randomNumber = Math.floor(Math.random() * 1000000)
        .toString()
        .padStart(6, '0');

    return `T-${randomNumber}`;
};

/**
 * Genera un ticket con timestamp para mayor unicidad
 * @returns string - Ticket en formato T-XXXXXX basado en timestamp
 */
export const generateUniqueTicket = (): string => {
    const timestamp = Date.now().toString();
    const last6Digits = timestamp.slice(-6);

    return `T-${last6Digits}`;
};