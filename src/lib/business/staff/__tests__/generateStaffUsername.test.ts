import {
    generateStaffUsername,
    slugifyStaffPart,
} from '@/lib/business/staff/generateStaffUsername';

describe('generateStaffUsername', () => {
    it('slugifies accents and builds username with suffix', () => {
        expect(slugifyStaffPart('Pérez')).toBe('perez');
        const username = generateStaffUsername('María José', 'Pérez');
        expect(username).toMatch(/^mariajose\.perez\.[a-z0-9]{4}$/);
    });

    it('falls back when names are empty of letters', () => {
        expect(generateStaffUsername('***', '!!!')).toMatch(/^user\.[a-z0-9]{4}$/);
    });
});
