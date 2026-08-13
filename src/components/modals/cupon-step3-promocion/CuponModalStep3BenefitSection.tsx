"use client";

import React from "react";
import { Percent, Gift } from "lucide-react";
import Input from "@/components/ui/inputs/Input";
import { cn } from "@/utils/utils";
import type {
    BenefitKind,
    BundlePreset,
    PercentPreset,
} from "@/components/modals/cupon-step3-promocion/benefitFormState";

const PERCENT_PRESETS = [10, 20, 30, 50] as const;

interface CuponModalStep3BenefitSectionProps {
    isMounted?: boolean;
    effectiveIsClosing?: boolean;
    /** Si false, no anima entrada (útil en modal de edición). Default true. */
    animate?: boolean;
    benefitKind: BenefitKind;
    percentChoice: PercentPreset;
    percentOtherStr: string;
    bundleChoice: BundlePreset;
    bundleNx1Str: string;
    onBenefitKindChange: (kind: BenefitKind) => void;
    onPercentChoiceChange: (choice: PercentPreset) => void;
    onPercentOtherStrChange: (value: string) => void;
    onBundleChoiceChange: (choice: BundlePreset) => void;
    onBundleNx1StrChange: (value: string) => void;
    onBenefitErrorClear: () => void;
    sanitizePercentDigits: (raw: string) => string;
    sanitizeNx1Digits: (raw: string) => string;
}

export const CuponModalStep3BenefitSection: React.FC<CuponModalStep3BenefitSectionProps> = ({
    isMounted = true,
    effectiveIsClosing = false,
    animate = true,
    benefitKind,
    percentChoice,
    percentOtherStr,
    bundleChoice,
    bundleNx1Str,
    onBenefitKindChange,
    onPercentChoiceChange,
    onPercentOtherStrChange,
    onBundleChoiceChange,
    onBundleNx1StrChange,
    onBenefitErrorClear,
    sanitizePercentDigits,
    sanitizeNx1Digits,
}) => {
    const show = !animate || (isMounted && !effectiveIsClosing);

    return (
        <div
            className={cn(
                "flex w-full min-w-0 flex-col gap-5",
                animate && "transition-all duration-500 delay-150",
                show ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"
            )}
        >
            <div className="w-full min-w-0 space-y-2">
                <p className="cupon-modal-section-label">Tipo de beneficio</p>
                <div className="cupon-modal-benefit-switch w-full max-w-md">
                    <button
                        type="button"
                        onClick={() => {
                            onBenefitKindChange("percent");
                            onBenefitErrorClear();
                        }}
                        className={cn("flex-1 justify-center", benefitKind === "percent" && "is-active")}
                    >
                        <Percent size={15} className="shrink-0 opacity-90" />
                        Descuento %
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            onBenefitKindChange("bundle");
                            onBenefitErrorClear();
                        }}
                        className={cn("flex-1 justify-center", benefitKind === "bundle" && "is-active")}
                    >
                        <Gift size={15} className="shrink-0 opacity-90" />
                        Por cantidad
                    </button>
                </div>
            </div>

            <div className="w-full min-w-0 space-y-2">
                {benefitKind === "percent" && (
                    <div className="w-full min-w-0">
                        <p className="cupon-modal-section-label">Porcentaje de descuento</p>
                        <div className="grid grid-cols-5 gap-2">
                            {PERCENT_PRESETS.map((p) => (
                                <button
                                    key={p}
                                    type="button"
                                    onClick={() => {
                                        onPercentChoiceChange(String(p) as PercentPreset);
                                        onBenefitErrorClear();
                                    }}
                                    className={cn(
                                        "cupon-modal-tile w-full",
                                        percentChoice === String(p) && "is-selected"
                                    )}
                                >
                                    {p}%
                                </button>
                            ))}
                            <button
                                type="button"
                                onClick={() => {
                                    onPercentChoiceChange("other");
                                    onBenefitErrorClear();
                                }}
                                className={cn(
                                    "cupon-modal-tile is-other w-full",
                                    percentChoice === "other" && "is-selected"
                                )}
                            >
                                Otro
                            </button>
                        </div>
                        {percentChoice === "other" && (
                            <div className="cupon-modal-other-panel w-full transition-opacity duration-200">
                                <Input
                                    label="Porcentaje (5–100) *"
                                    variant="desktop"
                                    compact
                                    type="text"
                                    inputMode="numeric"
                                    autoComplete="off"
                                    value={percentOtherStr}
                                    onChange={(e) => {
                                        onPercentOtherStrChange(sanitizePercentDigits(e.target.value));
                                        onBenefitErrorClear();
                                    }}
                                    icon={<Percent size={16} />}
                                />
                                <p className="cupon-modal-hint-muted mt-1.5">
                                    Se guarda como texto, ej. &quot;60%&quot;.
                                </p>
                            </div>
                        )}
                    </div>
                )}

                {benefitKind === "bundle" && (
                    <div className="w-full min-w-0">
                        <p className="cupon-modal-section-label">Promoción por cantidad</p>
                        <div className="grid grid-cols-3 gap-2">
                            {(["2x1", "3x2"] as const).map((key) => (
                                <button
                                    key={key}
                                    type="button"
                                    onClick={() => {
                                        onBundleChoiceChange(key);
                                        onBenefitErrorClear();
                                    }}
                                    className={cn(
                                        "cupon-modal-tile w-full justify-center text-center",
                                        bundleChoice === key && "is-selected"
                                    )}
                                >
                                    {key}
                                </button>
                            ))}
                            <button
                                type="button"
                                onClick={() => {
                                    onBundleChoiceChange("other");
                                    onBenefitErrorClear();
                                }}
                                className={cn(
                                    "cupon-modal-tile is-other w-full text-sm",
                                    bundleChoice === "other" && "is-selected"
                                )}
                            >
                                Otro N×1
                            </button>
                        </div>
                        {bundleChoice === "other" && (
                            <div className="cupon-modal-other-panel w-full transition-opacity duration-200">
                                <div className="cupon-modal-nx1-row flex-nowrap items-end gap-2">
                                    <div className="min-w-0 flex-1 [&>div]:w-full">
                                        <Input
                                            label="N en N×1 (2 a 5) *"
                                            variant="desktop"
                                            compact
                                            type="text"
                                            inputMode="numeric"
                                            autoComplete="off"
                                            value={bundleNx1Str}
                                            onChange={(e) => {
                                                onBundleNx1StrChange(sanitizeNx1Digits(e.target.value));
                                                onBenefitErrorClear();
                                            }}
                                        />
                                    </div>
                                    <span className="cupon-modal-nx1-suffix mb-2.5 shrink-0">×1</span>
                                </div>
                                <p className="cupon-modal-hint-muted mt-1.5">
                                    Ej. 4×1 → &quot;4x1&quot;
                                </p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};
