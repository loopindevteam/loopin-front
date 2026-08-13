import { getEncargadoActiveItemFromPath } from '@/utils/imageUrl';

describe('getEncargadoActiveItemFromPath', () => {
    it('maps equipo route to equipo nav item', () => {
        expect(getEncargadoActiveItemFromPath('/res/equipo')).toBe('equipo');
    });

    it('maps payment result routes to plan nav item', () => {
        expect(getEncargadoActiveItemFromPath('/pagos/resultado')).toBe('plan');
        expect(getEncargadoActiveItemFromPath('/pagos')).toBe('plan');
    });
});
