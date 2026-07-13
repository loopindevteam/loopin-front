import { STAFF_ROLE_ENCARGADO, STAFF_ROLE_OPERATIVO } from './staffConstants';
import type { BusinessUserRole } from '@/types/domain/staff';

export const STAFF_PAGE = {
    title: 'Equipo',
    subtitle: 'Agregá usuarios para operar tu comercio',
    emptyState:
        'Todavía no agregaste usuarios. Creá operativos para caja y canjes, o encargados con acceso completo.',
    noListNote:
        'Por ahora solo podés dar de alta usuarios. Edición y baja estarán disponibles en una próxima versión.',
} as const;

export const STAFF_ROLE_COPY: Record<
    BusinessUserRole,
    { label: string; description: string }
> = {
    [STAFF_ROLE_OPERATIVO]: {
        label: 'Operativo',
        description:
            'Puede registrar ventas, confirmar canjes y consultar clientes, productos y cupones. No puede crear productos, cupones ni gestionar el plan.',
    },
    [STAFF_ROLE_ENCARGADO]: {
        label: 'Encargado',
        description:
            'Acceso completo al panel: productos, cupones, configuración, plan y puede agregar más usuarios del equipo.',
    },
};

export const STAFF_FORM = {
    submit: 'Crear usuario',
    submitting: 'Creando usuario...',
    generatePassword: 'Generar contraseña',
    confirmPassword: 'Confirmar contraseña',
    passwordHint:
        'Mínimo 6 caracteres, una mayúscula y un carácter especial.',
} as const;

export const STAFF_SUCCESS = {
    title: 'Usuario creado',
    emailVerification:
        'El usuario debe verificar su email antes de ingresar a Loopin.',
    loginSteps:
        'Indicale que inicie sesión con el email y la contraseña que definiste, y que complete la verificación desde el correo.',
    addAnother: 'Agregar otro usuario',
    backToForm: 'Volver al formulario',
} as const;

export const STAFF_LIMIT = {
    notIncluded: 'Tu plan no incluye usuarios del equipo.',
    exceeded: 'Alcanzaste el límite de usuarios del equipo de tu plan.',
    atLimit: 'Estás en el límite de usuarios del equipo. Actualizá tu plan para agregar más.',
    viewPlans: 'Ver planes',
} as const;

export function staffRoleLabel(tipId: BusinessUserRole): string {
    return STAFF_ROLE_COPY[tipId]?.label ?? 'Usuario';
}
