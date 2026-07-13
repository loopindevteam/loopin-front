import { mapStaffFormValues } from '@/lib/business/staff/mapStaffFormValues';
import type { StaffFormValues } from '@/lib/business/staff/staffFormSchema';

describe('mapStaffFormValues', () => {
    it('maps form values to API request without confirmPassword', () => {
        const values: StaffFormValues = {
            usu_username: 'operador_caja',
            usu_mail: 'caja@example.com',
            usu_password: 'Password!',
            confirmPassword: 'Password!',
            tip_id: 4,
            usu_cel: '1122334455',
            es_nom: 'Nombre',
            es_ape: 'Apellido',
        };

        expect(mapStaffFormValues(values)).toEqual({
            usu_username: 'operador_caja',
            usu_mail: 'caja@example.com',
            usu_password: 'Password!',
            tip_id: 4,
            usu_cel: '1122334455',
            es_nom: 'Nombre',
            es_ape: 'Apellido',
        });
    });
});
