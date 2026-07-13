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

const initialBenefitFormState: BenefitFormState = {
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
    | { type: 'setHasCustomTerms'; value: boolean }
    | { type: 'setBenefitKind'; value: BenefitKind }
    | { type: 'setPercentChoice'; value: PercentPreset }
    | { type: 'setPercentOtherStr'; value: string }
    | { type: 'setBundleChoice'; value: BundlePreset }
    | { type: 'setBundleNx1Str'; value: string }
    | { type: 'setBenefitError'; value: string | null };

export function benefitFormReducer(
    state: BenefitFormState,
    action: BenefitFormAction
): BenefitFormState {
    switch (action.type) {
        case 'reset':
            return { ...initialBenefitFormState, hasCustomTerms: action.productHasTerms };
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
