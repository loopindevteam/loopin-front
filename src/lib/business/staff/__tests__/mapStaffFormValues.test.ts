import { mapStaffFormValues } from '@/lib/business/staff/mapStaffFormValues';
import type { StaffFormValues } from '@/lib/business/staff/staffFormSchema';

describe('mapStaffFormValues', () => {
    it('maps form values and auto-generates username without confirmPassword', () => {
        const values: StaffFormValues = {
            usu_mail: 'caja@example.com',
            usu_password: 'Password!',
            confirmPassword: 'Password!',
            tip_id: 4,
            usu_cel: '1122334455',
            es_nom: 'Juan',
            es_ape: 'Pérez',
        };

        const mapped = mapStaffFormValues(values);

        expect(mapped).toMatchObject({
            usu_mail: 'caja@example.com',
            usu_password: 'Password!',
            tip_id: 4,
            usu_cel: '1122334455',
            es_nom: 'Juan',
            es_ape: 'Pérez',
        });
        expect(mapped.usu_username).toMatch(/^juan\.perez\.[a-z0-9]+$/i);
        expect(mapped).not.toHaveProperty('confirmPassword');
    });
});
