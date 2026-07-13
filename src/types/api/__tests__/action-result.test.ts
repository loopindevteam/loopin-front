import { ApiHttpError } from '@/types/api-error';
import {
    toActionResult,
    unwrapActionResult,
} from '@/types/api/action-result';
import { ApiDomainError } from '@/types/api/domain-error';

describe('server action results', () => {
    it('serializes and restores domain error semantics', async () => {
        const result = await toActionResult(async () => {
            throw new ApiHttpError(
                'Se alcanzo el limite de tu plan',
                409,
                { detail: 'Se alcanzo el limite de tu plan' }
            );
        });

        expect(result.ok).toBe(false);
        expect(() => unwrapActionResult(result)).toThrow(ApiDomainError);

        try {
            unwrapActionResult(result);
        } catch (error) {
            expect((error as ApiDomainError).code).toBe('PLAN_LIMIT_REACHED');
            expect((error as ApiDomainError).status).toBe(409);
        }
    });
});

