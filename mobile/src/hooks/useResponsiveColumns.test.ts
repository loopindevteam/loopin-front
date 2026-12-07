import { describe, expect, it } from 'vitest';
import { resolveResponsiveColumns } from './responsiveColumns';

describe('resolveResponsiveColumns', () => {
  it('keeps a single column (rail horizontal) below 768px', () => {
    expect(resolveResponsiveColumns(320)).toEqual({ isWideScreen: false, columns: 1 });
    expect(resolveResponsiveColumns(767)).toEqual({ isWideScreen: false, columns: 1 });
  });

  it('switches to a 2-column grid from 768px', () => {
    expect(resolveResponsiveColumns(768)).toEqual({ isWideScreen: true, columns: 2 });
    expect(resolveResponsiveColumns(1023)).toEqual({ isWideScreen: true, columns: 2 });
  });

  it('switches to a 3-column grid from 1024px', () => {
    expect(resolveResponsiveColumns(1024)).toEqual({ isWideScreen: true, columns: 3 });
    expect(resolveResponsiveColumns(1440)).toEqual({ isWideScreen: true, columns: 3 });
  });
});
