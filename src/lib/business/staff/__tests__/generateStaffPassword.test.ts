import {
    generateStaffPassword,
    isStaffPasswordValid,
} from '@/lib/business/staff/generateStaffPassword';

describe('generateStaffPassword', () => {
    it('generates passwords that satisfy backend rules', () => {
        for (let i = 0; i < 20; i += 1) {
            const password = generateStaffPassword();
            expect(isStaffPasswordValid(password)).toBe(true);
        }
    });

    it('respects minimum requested length', () => {
        const password = generateStaffPassword(14);
        expect(password.length).toBeGreaterThanOrEqual(14);
    });
});
