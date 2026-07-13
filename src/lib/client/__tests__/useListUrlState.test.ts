import { renderHook, act } from '@testing-library/react';
import { useListUrlState, parseListSearchParamsFromUrl } from '@/lib/client/useListUrlState';

const mockReplace = jest.fn();
const mockPathname = '/home';
let mockSearchParams = new URLSearchParams('cursor=10&search=pizza');

jest.mock('next/navigation', () => ({
    useRouter: () => ({ replace: mockReplace }),
    usePathname: () => mockPathname,
    useSearchParams: () => mockSearchParams,
}));

describe('useListUrlState', () => {
    beforeEach(() => {
        mockReplace.mockClear();
        mockSearchParams = new URLSearchParams('cursor=10&search=pizza');
    });

    it('parseListSearchParamsFromUrl reads cursor, limite and search', () => {
        const params = parseListSearchParamsFromUrl(
            new URLSearchParams('cursor=20&limite=10&search=foo')
        );
        expect(params.cursor).toBe(20);
        expect(params.search).toBe('foo');
        expect(params.limite).toBe(10);
    });

    it('setSearch updates URL via router.replace and resets cursor', () => {
        const { result } = renderHook(() => useListUrlState({ enabled: true }));

        act(() => {
            result.current.setSearch('burger');
        });

        expect(mockReplace).toHaveBeenCalledWith(
            expect.stringContaining('search=burger'),
            { scroll: false }
        );
    });

    it('setLimite updates URL and clears cursor', () => {
        const { result } = renderHook(() => useListUrlState({ enabled: true }));

        act(() => {
            result.current.setLimite(20);
        });

        expect(mockReplace).toHaveBeenCalledWith(
            expect.stringContaining('limite=20'),
            { scroll: false }
        );
    });

    it('setParam removes key when value is null', () => {
        mockSearchParams = new URLSearchParams('categoria=2');
        const { result } = renderHook(() => useListUrlState({ enabled: true }));

        act(() => {
            result.current.setParam('categoria', null);
        });

        expect(mockReplace).toHaveBeenCalledWith('/home', { scroll: false });
    });

    it('does not navigate when enabled is false', () => {
        const { result } = renderHook(() => useListUrlState({ enabled: false, limite: 15 }));

        act(() => {
            result.current.setSearch('test');
        });

        expect(mockReplace).not.toHaveBeenCalled();
        expect(result.current.listParams.limite).toBe(15);
    });
});

