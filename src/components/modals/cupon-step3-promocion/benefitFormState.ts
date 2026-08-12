export type BenefitKind = 'percent' | 'bundle';
export type PercentPreset = '10' | '20' | '30' | '50' | 'other';
export type BundlePreset = '2x1' | '3x2' | 'other';

export type BenefitFormState = {
    hasCustomTerms: boolean;
    benefitKind: BenefitKind;
    percentChoice: PercentPreset;
    percentOtherStr: string;
    bundleChoice: BundlePreset;
    bundleNx1Str: string;
    benefitError: string | null;
};

export const initialBenefitFormState: BenefitFormState = {
    hasCustomTerms: false,
    benefitKind: 'percent',
    percentChoice: '10',
    percentOtherStr: '15',
    bundleChoice: '2x1',
    bundleNx1Str: '2',
    benefitError: null,
};

export type BenefitFormAction =
    | { type: 'reset'; productHasTerms: boolean }
    | { type: 'hydrateFromDesc'; desc: string | null | undefined }
    | { type: 'setHasCustomTerms'; value: boolean }
    | { type: 'setBenefitKind'; value: BenefitKind }
    | { type: 'setPercentChoice'; value: PercentPreset }
    | { type: 'setPercentOtherStr'; value: string }
    | { type: 'setBundleChoice'; value: BundlePreset }
    | { type: 'setBundleNx1Str'; value: string }
    | { type: 'setBenefitError'; value: string | null };

function benefitFieldsFromDesc(desc: string | null | undefined): Pick<
    BenefitFormState,
    'benefitKind' | 'percentChoice' | 'percentOtherStr' | 'bundleChoice' | 'bundleNx1Str'
> {
    const raw = (desc ?? '').trim();
    const percentMatch = /^(\d{1,3})\s*%$/.exec(raw);
    if (percentMatch) {
        const n = percentMatch[1];
        if (n === '10' || n === '20' || n === '30' || n === '50') {
            return {
                benefitKind: 'percent',
                percentChoice: n,
                percentOtherStr: '15',
                bundleChoice: '2x1',
                bundleNx1Str: '2',
            };
        }
        return {
            benefitKind: 'percent',
            percentChoice: 'other',
            percentOtherStr: n,
            bundleChoice: '2x1',
            bundleNx1Str: '2',
        };
    }

    const lower = raw.toLowerCase();
    if (lower === '2x1' || lower === '3x2') {
        return {
            benefitKind: 'bundle',
            percentChoice: '10',
            percentOtherStr: '15',
            bundleChoice: lower,
            bundleNx1Str: '2',
        };
    }

    const nx1 = /^(\d)x1$/i.exec(raw);
    if (nx1) {
        return {
            benefitKind: 'bundle',
            percentChoice: '10',
            percentOtherStr: '15',
            bundleChoice: 'other',
            bundleNx1Str: nx1[1],
        };
    }

    return {
        benefitKind: initialBenefitFormState.benefitKind,
        percentChoice: initialBenefitFormState.percentChoice,
        percentOtherStr: initialBenefitFormState.percentOtherStr,
        bundleChoice: initialBenefitFormState.bundleChoice,
        bundleNx1Str: initialBenefitFormState.bundleNx1Str,
    };
}

export function benefitFormReducer(
    state: BenefitFormState,
    action: BenefitFormAction
): BenefitFormState {
    switch (action.type) {
        case 'reset':
            return { ...initialBenefitFormState, hasCustomTerms: action.productHasTerms };
        case 'hydrateFromDesc':
            return {
                ...state,
                ...benefitFieldsFromDesc(action.desc),
                benefitError: null,
            };
        case 'setHasCustomTerms':
            return { ...state, hasCustomTerms: action.value };
        case 'setBenefitKind':
            return { ...state, benefitKind: action.value };
        case 'setPercentChoice':
            return { ...state, percentChoice: action.value };
        case 'setPercentOtherStr':
            return { ...state, percentOtherStr: action.value };
        case 'setBundleChoice':
            return { ...state, bundleChoice: action.value };
        case 'setBundleNx1Str':
            return { ...state, bundleNx1Str: action.value };
        case 'setBenefitError':
            return { ...state, benefitError: action.value };
        default:
            return state;
    }
}

export function sanitizePercentDigits(raw: string): string {
    const digits = raw.replace(/\D/g, '');
    if (digits === '') return '';
    const n = parseInt(digits, 10);
    if (Number.isNaN(n)) return '';
    return String(n);
}

export function sanitizeNx1Digits(raw: string): string {
    const digits = raw.replace(/\D/g, '');
    if (digits === '') return '';
    let n = parseInt(digits, 10);
    if (Number.isNaN(n)) return '';
    if (n > 5) n = 5;
    return String(n);
}

/** Arma `cod_prom_desc` desde el picker (chips + “otro” numérico). */
export function buildCodPromDescFromState(
    state: Pick<
        BenefitFormState,
        'benefitKind' | 'percentChoice' | 'percentOtherStr' | 'bundleChoice' | 'bundleNx1Str'
    >
): { ok: true; value: string } | { ok: false; message: string } {
    if (state.benefitKind === 'percent') {
        if (state.percentChoice === 'other') {
            const n = parseInt(state.percentOtherStr.trim(), 10);
            if (state.percentOtherStr.trim() === '' || Number.isNaN(n) || n < 5 || n > 100) {
                return { ok: false, message: 'El descuento debe ser un número entre 5 y 100' };
            }
            return { ok: true, value: `${n}%` };
        }
        return { ok: true, value: `${state.percentChoice}%` };
    }
    if (state.bundleChoice === 'other') {
        const n = parseInt(state.bundleNx1Str.trim(), 10);
        if (state.bundleNx1Str.trim() === '' || Number.isNaN(n) || n < 2 || n > 5) {
            return { ok: false, message: 'En promos Nx1, N debe ser un entero entre 2 y 5' };
        }
        return { ok: true, value: `${n}x1` };
    }
    return { ok: true, value: state.bundleChoice };
}

/**
 * Extrae el fragmento de producto para el input de edición.
 * Preferí el tramo tras `-` en formato nuevo; si no, quita el prefijo de `desc`.
 */
export function extractProductLabelFromPromoNom(
    nom: string | null | undefined,
    desc: string | null | undefined
): string {
    const name = (nom ?? '').trim();
    if (!name) return '';

    const dash = name.indexOf('-');
    if (dash > 0) {
        const after = name.slice(dash + 1).trim();
        if (after) return after;
    }

    const benefit = (desc ?? '').trim();
    if (benefit) {
        const prefix = benefit.replace(/x/g, 'X');
        const upper = name.toUpperCase();
        const upperPrefix = prefix.toUpperCase();
        if (upper.startsWith(upperPrefix)) {
            const rest = name.slice(prefix.length).replace(/^[-_\s]+/, '');
            if (rest) return rest;
        }
    }

    return name;
}
