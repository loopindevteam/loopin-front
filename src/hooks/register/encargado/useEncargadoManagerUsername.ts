"use client";

import { useCallback, useEffect, useState } from 'react';
import type { UseFormSetValue, UseFormWatch } from 'react-hook-form';
import { generateUsernameFromName } from '@/lib/auth/generateUsername';
import type { EncargadoManagerFormValues } from '@/types/domain/encargado-register';

const AUTO_GENERATE_DELAY_MS = 1000;
const REGENERATE_DELAY_MS = 200;

export function useEncargadoManagerUsername(
    watch: UseFormWatch<EncargadoManagerFormValues>,
    setValue: UseFormSetValue<EncargadoManagerFormValues>
) {
    const [usernameGenerated, setUsernameGenerated] = useState(false);
    const [isGeneratingUsername, setIsGeneratingUsername] = useState(false);
    const nombre = watch('es_nom');
    const apellido = watch('es_ape');
    const currentUsername = watch('usu_username');
    const canRegenerateUsername = Boolean(nombre?.trim() && apellido?.trim());

    const applyGeneratedUsername = useCallback(
        (nom: string, ape: string) => {
            setValue('usu_username', generateUsernameFromName(nom, ape), {
                shouldValidate: true,
            });
            setUsernameGenerated(true);
        },
        [setValue]
    );

    useEffect(() => {
        if (!canRegenerateUsername || (usernameGenerated && currentUsername)) {
            return;
        }

        setIsGeneratingUsername(true);
        const timer = setTimeout(() => {
            applyGeneratedUsername(nombre.trim(), apellido.trim());
            setIsGeneratingUsername(false);
        }, AUTO_GENERATE_DELAY_MS);

        return () => {
            clearTimeout(timer);
            setIsGeneratingUsername(false);
        };
    }, [
        nombre,
        apellido,
        usernameGenerated,
        currentUsername,
        canRegenerateUsername,
        applyGeneratedUsername,
    ]);

    useEffect(() => {
        if (!currentUsername && usernameGenerated) {
            setUsernameGenerated(false);
        }
    }, [currentUsername, usernameGenerated]);

    const regenerateUsername = useCallback(() => {
        if (!canRegenerateUsername) return;

        setIsGeneratingUsername(true);
        setTimeout(() => {
            applyGeneratedUsername(nombre.trim(), apellido.trim());
            setIsGeneratingUsername(false);
        }, REGENERATE_DELAY_MS);
    }, [canRegenerateUsername, nombre, apellido, applyGeneratedUsername]);

    return {
        isGeneratingUsername,
        regenerateUsername,
        canRegenerateUsername,
    };
}
