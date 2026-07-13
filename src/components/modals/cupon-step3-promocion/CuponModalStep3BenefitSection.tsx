"use client";

import React from "react";
import { Percent, Gift } from "lucide-react";
import Input from "@/components/ui/inputs/Input";
import { cn } from "@/utils/utils";

type BenefitKind = "percent" | "bundle";
type PercentPreset = "10" | "20" | "30" | "50" | "other";
type BundlePreset = "2x1" | "3x2" | "other";

const PERCENT_PRESETS = [10, 20, 30, 50] as const;

interface CuponModalStep3BenefitSectionProps {
    isMounted: boolean;
    effectiveIsClosing: boolean;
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
    isMounted,
    effectiveIsClosing,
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
}) => (
    <>
        <div className={`col-span-1 space-y-2 lg:col-span-2 transition-all duration-500 delay-150 ${isMounted && !effectiveIsClosing ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"}`}>
            <p className="cupon-modal-section-label">Tipo de beneficio</p>
            <div className="cupon-modal-benefit-switch">
                <button
                    type="button"
                    onClick={() => {
                        onBenefitKindChange("percent");
                        onBenefitErrorClear();
                    }}
                    className={cn(benefitKind === "percent" && "is-active")}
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
                    className={cn(benefitKind === "bundle" && "is-active")}
                >
                    <Gift size={15} className="shrink-0 opacity-90" />
                    Por cantidad
                </button>
            </div>
        </div>

        <div className={`space-y-4 transition-all duration-500 delay-200 ${isMounted && !effectiveIsClosing ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"}`}>
            {benefitKind === "percent" && (
                <div>
                    <p className="cupon-modal-section-label">Porcentaje de descuento</p>
                    <div className="flex flex-wrap gap-2">
                        {PERCENT_PRESETS.map((p) => (
                            <button
                                key={p}
                                type="button"
                                onClick={() => {
                                    onPercentChoiceChange(String(p) as PercentPreset);
                                    onBenefitErrorClear();
                                }}
                                className={cn(
                                    "cupon-modal-tile",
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
                                "cupon-modal-tile is-other",
                                percentChoice === "other" && "is-selected"
                            )}
                        >
                            Otro
                        </button>
                    </div>
                    {percentChoice === "other" && (
                        <div className="cupon-modal-other-panel transition-opacity duration-200">
                            <Input
                                label="Porcentaje (5–100) *"
                                variant="modal"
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
                <div>
                    <p className="cupon-modal-section-label">Promoción por cantidad</p>
                    <div className="flex flex-wrap items-center gap-2">
                        {(["2x1", "3x2"] as const).map((key) => (
                            <button
                                key={key}
                                type="button"
                                onClick={() => {
                                    onBundleChoiceChange(key);
                                    onBenefitErrorClear();
                                }}
                                className={cn(
                                    "cupon-modal-tile min-w-[4.25rem] justify-center text-center",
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
                                "cupon-modal-tile is-other text-sm",
                                bundleChoice === "other" && "is-selected"
                            )}
                        >
                            Otro N×1
                        </button>
                    </div>
                    {bundleChoice === "other" && (
                        <div className="cupon-modal-other-panel transition-opacity duration-200">
                            <div className="cupon-modal-nx1-row flex-nowrap items-center gap-2">
                                <div className="w-[4.75rem] shrink-0 [&>div]:w-full">
                                    <Input
                                        label="N en N×1 (2 a 5) *"
                                        variant="modal"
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
                                <span className="cupon-modal-nx1-suffix shrink-0">×1</span>
                                <span className="cupon-modal-hint-muted min-w-0 flex-1 text-left">
                                    Ej. 4×1 → &quot;4x1&quot;
                                </span>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    </>
);
