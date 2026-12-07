import { apiProblemError } from '@/test-utils/apiProblem';
import {
    toActionResult,
    unwrapActionResult,
} from '@/types/api/action-result';
import { ApiDomainError } from '@/types/api/domain-error';

describe('server action results', () => {
    it('serializes and restores domain error semantics', async () => {
        const result = await toActionResult(async () => {
            throw apiProblemError(409, 'PLAN_LIMIT_REACHED', 'Alcanzaste el límite de tu plan.');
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

