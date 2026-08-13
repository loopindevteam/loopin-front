/**
 * Genera un número de ticket aleatorio con formato T-XXXXXX
 */
export const generateRandomTicket = (): string => {
    const randomNumber = Math.floor(Math.random() * 1000000)
        .toString()
        .padStart(6, '0');

    return `T-${randomNumber}`;
};
