import {
    formatRelacionPuntosLabel,
    pesosYPuntosToRelacion,
    relacionToPesosPorPunto,
    relacionToUiPair,
} from '../relacionPuntos';

describe('relacionPuntos', () => {
    it('converts 0.001 relacion to $1000 per point', () => {
        expect(relacionToPesosPorPunto(0.001)).toBe(1000);
        expect(relacionToUiPair(0.001)).toEqual({ pesos: 1000, puntos: 1 });
        expect(pesosYPuntosToRelacion(1000, 1)).toBeCloseTo(0.001);
    });

    it('round-trips pesos/puntos to relacion', () => {
        expect(pesosYPuntosToRelacion(10, 1)).toBeCloseTo(0.1);
        expect(relacionToPesosPorPunto(0.1)).toBeCloseTo(10);
    });

    it('rejects non-positive inputs', () => {
        expect(relacionToPesosPorPunto(0)).toBe(0);
        expect(relacionToPesosPorPunto(-1)).toBe(0);
        expect(pesosYPuntosToRelacion(0, 1)).toBe(0);
        expect(pesosYPuntosToRelacion(1000, 0)).toBe(0);
    });

    it('formats human-readable label', () => {
        expect(formatRelacionPuntosLabel(0.001)).toContain('= 1 punto');
        expect(formatRelacionPuntosLabel(0.001)).toMatch(/\$/);
        expect(formatRelacionPuntosLabel(0)).toBe('—');
    });
});
