import {
    complianceJobFinishedWithin,
    complianceJobProgressLabel,
    complianceJobSummary,
    sucursalRefreshOutcome,
} from '../complianceRefresh';
import type { AdminComplianceJob } from '@/types/domain/adminAnalytics';
import type {
    AdminComplianceResponse,
    ExceededPlanLimit,
} from '@/types/domain/compliance';

const EXCEEDED: ExceededPlanLimit[] = [
    { limite_codigo: 'productos_publicados_max', limite_valor: 5, uso_actual: 8, exceso: 3 },
];

const compliance = (
    status: 'ok' | 'suspended',
    previous: 'ok' | 'suspended',
    exceeded: ExceededPlanLimit[] = []
): AdminComplianceResponse => ({
    mensaje: 'ok',
    data: {
        neg_id: 4,
        suc_id: 1,
        has_access: false,
        is_compliant: status === 'ok',
        suc_billing_status: status,
        suc_billing_status_previo: previous,
        plan: {
            pla_id: 1,
            pla_codigo: 'loopin_plan_gratis',
            pla_nombre: 'Gratis',
            source: 'free_plan',
            sus_id: null,
        },
        limites_uso: [],
        limites_excedidos: exceeded,
    },
});

describe('sucursalRefreshOutcome', () => {
    it('announces a lifted suspension', () => {
        expect(sucursalRefreshOutcome(compliance('ok', 'suspended'))).toEqual({
            tone: 'success',
            message:
                'Suspensión levantada: la sucursal ya no está bloqueada por billing.',
        });
    });

    it('confirms a sucursal that was already up to date', () => {
        expect(sucursalRefreshOutcome(compliance('ok', 'ok')).message).toMatch(/está al día/);
    });

    it('lists the exceeded limits of a sucursal that stays or becomes suspended', () => {
        expect(sucursalRefreshOutcome(compliance('suspended', 'suspended', EXCEEDED))).toEqual({
            tone: 'warning',
            message:
                'Sigue suspendida: excede Productos publicados (usa 8, el plan permite 5).',
        });
        expect(sucursalRefreshOutcome(compliance('suspended', 'ok', EXCEEDED)).message).toMatch(
            /^Quedó suspendida: excede Productos publicados/
        );
    });
});

const job = (data: Partial<AdminComplianceJob> = {}): AdminComplianceJob => ({
    job_id: 'job-1',
    estado: 'terminado',
    total: 3,
    procesadas: 3,
    sin_cambios: 3,
    levantadas: [],
    suspendidas: [],
    errores: [],
    iniciado_at: '2026-11-10T15:27:45-03:00',
    actualizado_at: '2026-11-10T15:31:00-03:00',
    terminado_at: '2026-11-10T15:31:00-03:00',
    ...data,
});

describe('complianceJobProgressLabel', () => {
    it('shows how many sucursales were processed', () => {
        expect(complianceJobProgressLabel(job({ estado: 'en_curso', procesadas: 12, total: 64 }))).toBe(
            'Recalculando sucursales: 12 de 64'
        );
    });
});

describe('complianceJobProgressLabel while starting', () => {
    it('says it is preparing before the total is known', () => {
        expect(complianceJobProgressLabel(job({ estado: 'en_curso', procesadas: 0, total: 0 }))).toBe(
            'Preparando el recálculo de sucursales…'
        );
    });
});

describe('complianceJobFinishedWithin', () => {
    const now = Date.parse('2026-11-10T15:50:00-03:00');
    const window = 15 * 60 * 1000;

    it('uses terminado_at, and the last progress for an interrupted job', () => {
        expect(
            complianceJobFinishedWithin(job({ terminado_at: '2026-11-10T15:40:00-03:00' }), window, now)
        ).toBe(true);
        expect(
            complianceJobFinishedWithin(job({ terminado_at: '2026-11-10T15:30:00-03:00' }), window, now)
        ).toBe(false);
        expect(
            complianceJobFinishedWithin(
                job({
                    estado: 'interrumpido',
                    terminado_at: null,
                    actualizado_at: '2026-11-10T15:45:00.123456-03:00',
                }),
                window,
                now
            )
        ).toBe(true);
    });

    it('treats an unparseable date as not recent', () => {
        expect(complianceJobFinishedWithin(job({ terminado_at: 'ayer' }), window, now)).toBe(false);
    });
});

describe('complianceJobSummary', () => {
    it('is a success when nothing got suspended or failed', () => {
        expect(complianceJobSummary(job())).toEqual({
            tone: 'success',
            title: 'Se recalcularon 3 sucursales',
            lines: [{ key: 'sin-cambios', text: 'Sin cambios: 3.' }],
        });
    });

    it('uses the singular for a single sucursal', () => {
        expect(complianceJobSummary(job({ total: 1, procesadas: 1, sin_cambios: 1 })).title).toBe(
            'Se recalculó 1 sucursal'
        );
    });

    it('names lifted, newly suspended and failed sucursales', () => {
        const summary = complianceJobSummary(
            job({
                sin_cambios: 0,
                levantadas: [{ neg_id: 4, suc_id: 1, neg_nom: 'Burgueses', suc_nom: 'Centro' }],
                suspendidas: [
                    {
                        neg_id: 5,
                        suc_id: 1,
                        neg_nom: 'Kiosco',
                        suc_nom: 'Norte',
                        limites_excedidos: EXCEEDED,
                    },
                ],
                errores: [{ neg_id: 6, suc_id: 2, neg_nom: 'Bar', suc_nom: 'Sur' }],
            })
        );
        expect(summary.tone).toBe('warning');
        // De las 3, una dio error: el título cuenta solo las recalculadas.
        expect(summary.title).toBe('Se recalcularon 2 sucursales');
        expect(summary.lines).toEqual([
            { key: 'levantadas', text: 'Suspensión levantada (1): Burgueses · Centro.' },
            {
                key: 'suspendida-5-1',
                text: 'Quedó suspendida Kiosco · Norte: excede Productos publicados (usa 8, el plan permite 5).',
            },
            { key: 'errores', text: 'No se pudieron recalcular (1): Bar · Sur.' },
            { key: 'sin-cambios', text: 'Sin cambios: 0.' },
        ]);
    });

    it('explains an interrupted job and that the processed part was saved', () => {
        const summary = complianceJobSummary(
            job({ estado: 'interrumpido', total: 64, procesadas: 12, sin_cambios: 12 })
        );
        expect(summary.tone).toBe('warning');
        expect(summary.title).toBe('El recálculo se cortó en 12 de 64 sucursales');
        expect(summary.lines[0]).toEqual(expect.objectContaining({ key: 'interrumpido' }));
        expect(summary.lines[0].text).toMatch(/quedó guardado/);
    });

    it('keys every line uniquely even when two suspended sucursales share the name', () => {
        const twin = { neg_nom: 'Kiosco', suc_nom: 'Norte', limites_excedidos: EXCEEDED };
        const summary = complianceJobSummary(
            job({
                sin_cambios: 0,
                suspendidas: [
                    { neg_id: 5, suc_id: 1, ...twin },
                    { neg_id: 9, suc_id: 3, ...twin },
                ],
            })
        );
        const keys = summary.lines.map((line) => line.key);
        expect(new Set(keys).size).toBe(keys.length);
        expect(summary.lines[0].text).toBe(summary.lines[1].text);
    });
});
