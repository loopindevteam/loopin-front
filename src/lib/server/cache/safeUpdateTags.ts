import { updateTag } from 'next/cache';
import { logger } from '@/utils/logger';

/**
 * Marca tags de cache como stale sin tumbar la Server Action si falla.
 * Así un POST exitoso no se convierte en error de UX por revalidación.
 */
export function safeUpdateTags(...tags: string[]): void {
    for (const tag of tags) {
        try {
            updateTag(tag);
        } catch (error) {
            logger.error('No se pudo revalidar cache tag', error, {
                category: 'api',
            });
        }
    }
}
