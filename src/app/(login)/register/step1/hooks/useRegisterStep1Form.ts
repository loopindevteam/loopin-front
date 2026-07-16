import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { validateEmailDomain } from "@/utils/emaiValidator";

const step1Schema = z.object({
    email: z
        .string()
        .email('Email inválido')
        .refine(
            (email) => validateEmailDomain(email).isValid,
            (email) => ({
                message: validateEmailDomain(email).error || 'Email no válido'
            })
        ),
    password: z.string()
        .min(8, "La contraseña debe tener al menos 8 caracteres")
        .regex(/[a-z]/, "La contraseña debe contener al menos una letra minúscula")
        .regex(/[A-Z]/, "La contraseña debe contener al menos una letra mayúscula")
        .regex(/[^a-zA-Z0-9]/, "La contraseña debe contener al menos un carácter especial"),
    confirmPassword: z.string().min(8, "Confirma tu contraseña"),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
});

export type Step1Data = z.infer<typeof step1Schema>;

export function useRegisterStep1Form() {
    const form = useForm<Step1Data>({
        resolver: zodResolver(step1Schema),
        mode: "onChange"
    });

    return {
        ...form,
        register: form.register,
        watch: form.watch,
        handleSubmit: form.handleSubmit,
        errors: form.formState.errors,
        isValid: form.formState.isValid,
    };
}

