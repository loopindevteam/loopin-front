"use client";

import { useCallback, useEffect, useState } from "react";
import {
    type AvatarPhotoId,
    AVATAR_STORAGE_KEY,
    avatarSrcFor,
    readAvatarPhotoId,
    writeAvatarPhotoId,
} from "@/lib/client/avatarPreference";

/**
 * Shared avatar photo preference (localStorage + cross-tab/component sync).
 */
export function useAvatarPreference() {
    const [photoId, setPhotoId] = useState<AvatarPhotoId>("default");
    const [ready, setReady] = useState(false);

    useEffect(() => {
        setPhotoId(readAvatarPhotoId());
        setReady(true);

        const onStorage = (event: StorageEvent) => {
            if (event.key !== AVATAR_STORAGE_KEY) return;
            setPhotoId(readAvatarPhotoId());
        };
        const onCustom = (event: Event) => {
            const detail = (event as CustomEvent<AvatarPhotoId>).detail;
            if (detail === "default" || detail === "alt") {
                setPhotoId(detail);
            }
        };

        window.addEventListener("storage", onStorage);
        window.addEventListener("loopin-avatar-photo", onCustom);
        return () => {
            window.removeEventListener("storage", onStorage);
            window.removeEventListener("loopin-avatar-photo", onCustom);
        };
    }, []);

    const setAvatarPhoto = useCallback((id: AvatarPhotoId) => {
        writeAvatarPhotoId(id);
        setPhotoId(id);
    }, []);

    return {
        photoId,
        avatarSrc: avatarSrcFor(photoId),
        setAvatarPhoto,
        ready,
    };
}
