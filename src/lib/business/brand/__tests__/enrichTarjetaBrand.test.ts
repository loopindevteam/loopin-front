import {
  enrichTarjetaBrandFields,
  pickCommerceBrandColor,
} from '../enrichTarjetaBrand';

describe('pickCommerceBrandColor', () => {
  it('prefers a usable primary over fallback', () => {
    expect(pickCommerceBrandColor('#1AA27A', '#FFFFFF')).toBe('#1AA27A');
  });

  it('falls back when primary is neutral/missing', () => {
    expect(pickCommerceBrandColor(undefined, '#1AA27A')).toBe('#1AA27A');
    expect(pickCommerceBrandColor('#FFFFFF', '#1AA27A')).toBe('#1AA27A');
  });
});

describe('enrichTarjetaBrandFields', () => {
  it('fills suc_color from sucursal when tarjeta lacks it', () => {
    const tarjeta: {
      suc_id: number;
      neg_id: number;
      suc_nom: string;
      suc_color?: string | null;
      suc_url_foto?: string | null;
    } = { suc_id: 1, neg_id: 2, suc_nom: 'Pozzo' };
    const enriched = enrichTarjetaBrandFields(tarjeta, {
      suc_color: '#1AA27A',
      suc_url_foto: 'https://x/logo.png',
      suc_nom: 'Pozzo Crunch',
    });
    expect(enriched.suc_color).toBe('#1AA27A');
    expect(enriched.suc_url_foto).toBe('https://x/logo.png');
  });
});
