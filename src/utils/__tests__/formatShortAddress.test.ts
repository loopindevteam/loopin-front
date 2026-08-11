import {
    formatShortAddressFromNominatim,
    shortenDisplayName,
} from '../formatShortAddress';

describe('formatShortAddressFromNominatim', () => {
    it('builds street, barrio, localidad, provincia', () => {
        expect(
            formatShortAddressFromNominatim(
                {
                    house_number: '369',
                    road: 'Rafael Sanzio',
                    suburb: 'Parque Los Molinos',
                    neighbourhood: 'Ampliación General Artigas',
                    city: 'Córdoba',
                    state: 'Córdoba',
                },
                'fallback'
            )
        ).toBe('Rafael Sanzio 369, Parque Los Molinos, Córdoba');
    });

    it('falls back to shortening display_name when address missing', () => {
        expect(
            formatShortAddressFromNominatim(
                null,
                '369, Rafael Sanzio, Parque Los Molinos, Córdoba, Córdoba, X5016, Argentina'
            )
        ).toBe('Rafael Sanzio 369, Parque Los Molinos, Córdoba');
    });
});

describe('shortenDisplayName', () => {
    it('keeps street, barrio, localidad and drops admin noise', () => {
        expect(
            shortenDisplayName(
                '369, Rafael Sanzio, Ampliación General Artigas, Parque Los Molinos, Córdoba, Municipio de Córdoba, Pedanía Capital, Departamento Capital, Córdoba, X5016, Argentina'
            )
        ).toBe('Rafael Sanzio 369, Parque Los Molinos, Córdoba');
    });

    it('handles already-short addresses', () => {
        expect(shortenDisplayName('Av. Colón 1234, Córdoba')).toBe(
            'Av. Colón 1234, Córdoba'
        );
    });

    it('returns empty for blank input', () => {
        expect(shortenDisplayName('  ')).toBe('');
        expect(shortenDisplayName(null)).toBe('');
    });
});
