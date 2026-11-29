"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRef } from "react";
import { useRegister } from "@/context/RegisterContext";

const step2Schema = z.object({
    nombre: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
    apellido: z.string().min(2, "El apellido debe tener al menos 2 caracteres"),
    dni: z.string().min(7, "El DNI debe tener al menos 7 dígitos").max(8, "El DNI no puede tener más de 8 dígitos"),
    celular: z.string().min(10, "El celular debe tener al menos 10 dígitos"),
    provincia: z.number().min(1, "Selecciona una provincia"),
    localidad: z.number().min(1, "Selecciona una localidad"),
    fechaNacimiento: z.string().min(1, "La fecha de nacimiento es requerida"),
});

export type Step2Data = z.infer<typeof step2Schema>;

export interface UseRegisterStep2FormReturn {
    values: Step2Data;
    errors: {
        nombre?: string;
        apellido?: string;
        dni?: string;
        celular?: string;
        provincia?: string;
        localidad?: string;
        fechaNacimiento?: string;
    };
    isFormValid: boolean;
    setNombre: (value: string) => void;
    setApellido: (value: string) => void;
    setDni: (value: string) => void;
    setCelular: (value: string) => void;
    setProvincia: (value: number) => void;
    setLocalidad: (value: number) => void;
    setFechaNacimiento: (value: string) => void;
    getFormData: () => Step2Data;
    validate: () => Promise<boolean>;
    /** Marca un campo con el error que devolvió el backend (p. ej. DNI ya registrado). */
    setServerError: (field: keyof Step2Data, message: string) => void;
}

export function useRegisterStep2Form(
    selectedProvincia: number | null,
    selectedLocalidad: number | null
): UseRegisterStep2FormReturn {
    const { data } = useRegister();

    const {
        formState: { errors, isValid },
        setValue,
        setError,
        watch,
        trigger,
    } = useForm<Step2Data>({
        resolver: zodResolver(step2Schema),
        defaultValues: {
            nombre: data.nombre || "",
            apellido: data.apellido || "",
            dni: data.dni || "",
            celular: data.celular || "",
            provincia: undefined,
            localidad: undefined,
            fechaNacimiento: data.fechaNacimiento || "",
        },
        mode: "onChange"
    });

    const watchedValues = watch();

    const prevProvinciaRef = useRef(selectedProvincia);
    if (selectedProvincia && selectedProvincia !== prevProvinciaRef.current) {
        prevProvinciaRef.current = selectedProvincia;
        setValue("provincia", selectedProvincia, { shouldValidate: true });
    }

    const prevLocalidadRef = useRef(selectedLocalidad);
    if (selectedLocalidad && selectedLocalidad !== prevLocalidadRef.current) {
        prevLocalidadRef.current = selectedLocalidad;
        setValue("localidad", selectedLocalidad, { shouldValidate: true });
    }

    const setNombre = (value: string) => {
        setValue("nombre", value, { shouldValidate: true });
    };

    const setApellido = (value: string) => {
        setValue("apellido", value, { shouldValidate: true });
    };

    const setDni = (value: string) => {
        setValue("dni", value, { shouldValidate: true });
    };

    const setCelular = (value: string) => {
        setValue("celular", value, { shouldValidate: true });
    };

    const setProvincia = (value: number) => {
        setValue("provincia", value, { shouldValidate: true });
    };

    const setLocalidad = (value: number) => {
        setValue("localidad", value, { shouldValidate: true });
    };

    const setFechaNacimiento = (value: string) => {
        setValue("fechaNacimiento", value, { shouldValidate: true });
    };

    const getFormData = (): Step2Data => {
        return watchedValues as Step2Data;
    };

    const validateForm = async (): Promise<boolean> => {
        return await trigger();
    };

    return {
        values: {
            nombre: watchedValues.nombre || "",
            apellido: watchedValues.apellido || "",
            dni: watchedValues.dni || "",
            celular: watchedValues.celular || "",
            provincia: watchedValues.provincia,
            localidad: watchedValues.localidad,
            fechaNacimiento: watchedValues.fechaNacimiento || "",
        },
        errors: {
            nombre: errors.nombre?.message,
            apellido: errors.apellido?.message,
            dni: errors.dni?.message,
            celular: errors.celular?.message,
            provincia: errors.provincia?.message,
            localidad: errors.localidad?.message,
            fechaNacimiento: errors.fechaNacimiento?.message,
        },
        isFormValid: isValid,
        setNombre,
        setApellido,
        setDni,
        setCelular,
        setProvincia,
        setLocalidad,
        setFechaNacimiento,
        getFormData,
        validate: validateForm,
        // Al editar el campo, la validación del schema reemplaza este error.
        setServerError: (field, message) => {
            setError(field, { type: "server", message });
        },
    };
}
