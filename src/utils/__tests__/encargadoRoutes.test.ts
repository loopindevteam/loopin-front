import { getEncargadoActiveItemFromPath } from '@/utils/imageUrl';

describe('getEncargadoActiveItemFromPath', () => {
    it('maps equipo route to equipo nav item', () => {
        expect(getEncargadoActiveItemFromPath('/res/equipo')).toBe('equipo');
    });
});
