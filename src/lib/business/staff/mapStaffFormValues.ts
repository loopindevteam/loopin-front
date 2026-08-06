import type { CreateBusinessUserRequest } from '@/types/domain/staff';
import type { StaffFormValues } from './staffFormSchema';
import { generateStaffUsername } from './generateStaffUsername';

export function mapStaffFormValues(values: StaffFormValues): CreateBusinessUserRequest {
    return {
        usu_username: generateStaffUsername(values.es_nom, values.es_ape),
        usu_mail: values.usu_mail,
        usu_password: values.usu_password,
        tip_id: values.tip_id,
        usu_cel: values.usu_cel ?? '',
        es_nom: values.es_nom,
        es_ape: values.es_ape,
    };
}
