import { businessStaffListResponseSchema } from '@/types/domain/staff';

describe('businessStaffListResponseSchema', () => {
    it('parses backend data[] envelope', () => {
        const parsed = businessStaffListResponseSchema.parse({
            mensaje: 'Usuarios de negocio obtenidos correctamente',
            data: [
                {
                    usu_id: 'uid-1',
                    usu_username: 'caja',
                    usu_mail: 'caja@example.com',
                    usu_cel: '111',
                    es_nom: 'Ana',
                    es_ape: 'Lopez',
                    tip_id: 4,
                    usu_activo: true,
                    usu_fecha_alta: '2026-07-13T10:00:00',
                    usu_fecha_baja: null,
                },
            ],
        });

        expect(parsed.data).toHaveLength(1);
        expect(parsed.data[0]?.es_nom).toBe('Ana');
    });
});
