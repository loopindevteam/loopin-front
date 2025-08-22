import React from "react";
import { ProgressIndicator } from "./ProgressIndicator";
import Image from "next/image";

interface StepHeaderProps {
    title: string;
    subtitle?: string;
    currentStep: number;
    totalSteps: number;
    logo?: string;
}

export function StepHeader({
    title,
    subtitle,
    currentStep,
    totalSteps,
    logo = "/logos/logo.svg"
}: StepHeaderProps) {
    return (
        <div className="text-center mb-2 mt-20">
            <div className="flex items-center justify-center mb-2 sm:pt-10 pt-15">
                <Image
                    src="/logos/logo.svg"
                    alt="Logo Loopin"
                    className="h-7 w-auto text-[var(--violet)]"
                    width={90}
                    height={40}
                />
            </div>
            <h2 className="text-xl font-semibold text-[var(--violet)] mb-1">Unite a Loopin</h2>
            <p className="text-sm text-gray-600 mb-2">
                {subtitle || "Completá tus datos para registrarte"}
            </p>

            <ProgressIndicator
                currentStep={currentStep}
                totalSteps={totalSteps}
                className="mb-4"
            />

            <div className="text-center">
                <h3 className="text-lg font-semibold text-gray-700">{title}</h3>
                <p className="text-sm text-gray-500">Paso {currentStep} de {totalSteps}</p>
            </div>
        </div>
    );
}