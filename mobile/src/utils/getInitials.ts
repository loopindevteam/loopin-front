import { getEntityInitials } from '@/utils/entityAvatar';

export function getInitials(nombre: string | null | undefined, apellido?: string | null): string {
  return getEntityInitials({ nombre, apellido, fallback: '?' });
}
