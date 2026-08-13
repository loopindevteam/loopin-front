import { renderHook, act } from '@testing-library/react';
import { useTabUrlState } from '../useTabUrlState';
import { parseConfigTabParam } from '@/lib/business/plan';

const mockReplace = jest.fn();
const mockPathname = '/res/config';
let mockSearchParams = new URLSearchParams('');

jest.mock('next/navigation', () => ({
    useRouter: () => ({ replace: mockReplace }),
    usePathname: () => mockPathname,
    useSearchParams: () => mockSearchParams,
}));

describe('useTabUrlState', () => {
    beforeEach(() => {
        mockReplace.mockClear();
        mockSearchParams = new URLSearchParams('');
    });

    it('reads tab from search params', () => {
        mockSearchParams = new URLSearchParams('tab=perfil');
        const { result } = renderHook(() =>
            useTabUrlState({
                defaultValue: 'negocio' as const,
                parse: parseConfigTabParam,
            })
        );
        expect(result.current.tab).toBe('perfil');
    });

    it('setTab updates URL via router.replace', () => {
        const { result } = renderHook(() =>
            useTabUrlState({
                defaultValue: 'negocio' as const,
                parse: parseConfigTabParam,
            })
        );

        act(() => {
            result.current.setTab('planes');
        });

        expect(mockReplace).toHaveBeenCalledWith(
            '/res/config?tab=planes',
            { scroll: false }
        );
    });

    it('removes param when setting default tab', () => {
        mockSearchParams = new URLSearchParams('tab=perfil');
        const { result } = renderHook(() =>
            useTabUrlState({
                defaultValue: 'negocio' as const,
                parse: parseConfigTabParam,
            })
        );

        act(() => {
            result.current.setTab('negocio');
        });

        expect(mockReplace).toHaveBeenCalledWith('/res/config', { scroll: false });
    });
});
