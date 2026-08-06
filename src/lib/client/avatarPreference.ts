/** Frontend-only avatar image preference (localStorage). No gender labels — just photos. */

export const AVATAR_STORAGE_KEY = "loopin-avatar-photo";

export const AVATAR_PHOTOS = {
    default: "/imgs/foto-perfil.jpg",
    alt: "/imgs/foto-perfil-alt.jpg",
} as const;

export type AvatarPhotoId = keyof typeof AVATAR_PHOTOS;

export const AVATAR_PHOTO_OPTIONS: AvatarPhotoId[] = ["default", "alt"];

export function isAvatarPhotoId(value: string | null): value is AvatarPhotoId {
    return value === "default" || value === "alt";
}

export function readAvatarPhotoId(): AvatarPhotoId {
    if (typeof window === "undefined") return "default";
    try {
        const raw = window.localStorage.getItem(AVATAR_STORAGE_KEY);
        return isAvatarPhotoId(raw) ? raw : "default";
    } catch {
        return "default";
    }
}

export function writeAvatarPhotoId(id: AvatarPhotoId) {
    if (typeof window === "undefined") return;
    try {
        window.localStorage.setItem(AVATAR_STORAGE_KEY, id);
        window.dispatchEvent(
            new CustomEvent("loopin-avatar-photo", { detail: id })
        );
    } catch {
        /* ignore quota / private mode */
    }
}

export function avatarSrcFor(id: AvatarPhotoId): string {
    return AVATAR_PHOTOS[id];
}
