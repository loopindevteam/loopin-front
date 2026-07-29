import { validatedServerFetch } from '@/lib/server/api/serverFetch';
import { requireAuth } from '@/lib/server/auth/requireAuth';
import {
    terminosEstadoResponseSchema,
    type TerminosEstadoResponse,
} from '@/types/domain/terminos';

/** GET — permitido sin aceptación vigente. */
export async function getTerminosEstadoServer(
    token?: string
): Promise<TerminosEstadoResponse> {
    const sessionToken = token ?? (await requireAuth()).token;
    return validatedServerFetch(
        '/usuarios/terminos/estado',
        terminosEstadoResponseSchema,
        {
            token: sessionToken,
            // Siempre fresco: el gate no debe cachear entre versiones.
            revalidate: 0,
        }
    );
}
