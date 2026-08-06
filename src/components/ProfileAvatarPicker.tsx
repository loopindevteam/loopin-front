"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { m, AnimatePresence } from "framer-motion";
import { Check, Images } from "lucide-react";
import {
    AVATAR_PHOTO_OPTIONS,
    AVATAR_PHOTOS,
    type AvatarPhotoId,
} from "@/lib/client/avatarPreference";
import { useAvatarPreference } from "@/hooks/useAvatarPreference";

type ProfileAvatarPickerProps = {
    /** Accessible name for the control (user display name). */
    label: string;
    size?: number;
    className?: string;
    /** Ring / border classes on the main avatar. */
    ringClassName?: string;
    /** When false, only displays current photo (no picker). */
    editable?: boolean;
};

/**
 * Tap the avatar → fan of photo thumbs expands from it (no modal, no copy).
 */
export default function ProfileAvatarPicker({
    label,
    size = 72,
    className = "",
    ringClassName = "ring-2 ring-white/40",
    editable = true,
}: ProfileAvatarPickerProps) {
    const { photoId, avatarSrc, setAvatarPhoto } = useAvatarPreference();
    const [open, setOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);
    const listId = useId();

    useEffect(() => {
        if (!open) return;

        const onPointerDown = (event: PointerEvent) => {
            if (!rootRef.current?.contains(event.target as Node)) {
                setOpen(false);
            }
        };
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") setOpen(false);
        };

        document.addEventListener("pointerdown", onPointerDown);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("pointerdown", onPointerDown);
            document.removeEventListener("keydown", onKey);
        };
    }, [open]);

    const pick = (id: AvatarPhotoId) => {
        setAvatarPhoto(id);
        setOpen(false);
    };

    if (!editable) {
        return (
            <div
                className={`relative shrink-0 overflow-hidden rounded-full ${ringClassName} ${className}`}
                style={{ width: size, height: size }}
            >
                <Image
                    src={avatarSrc}
                    alt=""
                    width={size}
                    height={size}
                    className="size-full object-cover"
                />
            </div>
        );
    }

    return (
        <div ref={rootRef} className={`relative shrink-0 ${className}`}>
            <button
                type="button"
                aria-label={label}
                aria-expanded={open}
                aria-controls={listId}
                onClick={() => setOpen((v) => !v)}
                className="relative block border-0 bg-transparent p-0 transition-transform active:scale-95"
                style={{ width: size, height: size }}
            >
                <span
                    className={`block size-full overflow-hidden rounded-full ${ringClassName}`}
                >
                    <Image
                        src={avatarSrc}
                        alt=""
                        width={size}
                        height={size}
                        className="size-full object-cover"
                    />
                </span>
                {/* Always-visible affordance: photos can be switched */}
                <span
                    aria-hidden
                    className={`absolute -right-0.5 -bottom-0.5 flex size-6 items-center justify-center rounded-full border-2 border-white bg-[var(--violet)] text-white shadow-md transition-transform ${
                        open ? "scale-110" : ""
                    }`}
                >
                    <Images className="size-3" strokeWidth={2.4} />
                </span>
            </button>

            <AnimatePresence>
                {open ? (
                    <m.div
                        id={listId}
                        role="listbox"
                        aria-label={label}
                        className="absolute top-1/2 left-full z-50 ml-2 flex -translate-y-1/2 items-center gap-2"
                        initial={{ opacity: 0, x: -8, scale: 0.85 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: -8, scale: 0.9 }}
                        transition={{ type: "spring", stiffness: 420, damping: 28 }}
                    >
                        {AVATAR_PHOTO_OPTIONS.map((id, index) => {
                            const selected = id === photoId;
                            const src = AVATAR_PHOTOS[id];
                            return (
                                <m.button
                                    key={id}
                                    type="button"
                                    role="option"
                                    aria-selected={selected}
                                    aria-label={`Opción ${index + 1}`}
                                    onClick={() => pick(id)}
                                    className={`relative size-14 shrink-0 overflow-hidden rounded-full border-2 bg-white p-0 shadow-lg transition-transform active:scale-95 ${
                                        selected
                                            ? "border-white ring-2 ring-[var(--violet)]"
                                            : "border-white/80"
                                    }`}
                                    initial={{ opacity: 0, scale: 0.6, x: -6 }}
                                    animate={{ opacity: 1, scale: 1, x: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                >
                                    <Image
                                        src={src}
                                        alt=""
                                        width={56}
                                        height={56}
                                        className="size-full object-cover"
                                    />
                                    {selected ? (
                                        <span className="absolute inset-x-0 bottom-0 flex justify-center bg-black/40 py-0.5">
                                            <Check
                                                className="size-3 text-white"
                                                strokeWidth={3}
                                                aria-hidden
                                            />
                                        </span>
                                    ) : null}
                                </m.button>
                            );
                        })}
                    </m.div>
                ) : null}
            </AnimatePresence>
        </div>
    );
}
