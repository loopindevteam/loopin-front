import { EntityAvatar } from '@/components/ui/EntityAvatar';

type ProfileAvatarProps = {
  initials: string;
  name?: string;
  size?: number;
};

/** Avatar de perfil: siempre iniciales circulares (nombre + apellido). */
export function ProfileAvatar({ initials, name, size = 64 }: ProfileAvatarProps) {
  return (
    <EntityAvatar
      name={name || initials}
      initials={initials}
      shape="circle"
      size={size}
      label={`Iniciales ${initials}`}
    />
  );
}
