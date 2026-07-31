'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Coins } from 'lucide-react';
import Input from '@/components/ui/inputs/Input';
import {
    pesosYPuntosToRelacion,
    relacionToUiPair,
} from '@/lib/business/commerce/relacionPuntos';

interface RelacionPuntosInputProps {
    value: number | null | undefined;
    onChange?: (relacion: number) => void;
    onBlur?: () => void;
    disabled?: boolean;
    readOnly?: boolean;
    error?: string;
    label?: string;
    helpText?: string;
    className?: string;
    name?: string;
}

function parsePositive(raw: string): number | null {
    const normalized = raw.trim().replace(',', '.');
    if (!normalized) return null;
    const n = Number(normalized);
    if (!Number.isFinite(n) || n <= 0) return null;
    return n;
}

function nearlyEqual(a: number, b: number): boolean {
    return Math.abs(a - b) < 1e-12;
}

export default function RelacionPuntosInput({
    value,
    onChange,
    onBlur,
    disabled = false,
    readOnly = false,
    error,
    label = 'Relación de puntos',
    helpText = 'Ejemplo: $1000 = 1 punto',
    className = '',
    name,
}: RelacionPuntosInputProps) {
    const baseId = useId();
    const locked = disabled || readOnly;
    const lastEmittedRef = useRef<number | null>(null);
    const pair = relacionToUiPair(Number(value) || 0);

    const [pesosText, setPesosText] = useState(
        pair.pesos > 0 ? String(pair.pesos) : ''
    );
    const [puntosText, setPuntosText] = useState(
        pair.pesos > 0 ? String(pair.puntos) : '1'
    );

    useEffect(() => {
        const nextValue = Number(value) || 0;
        if (
            lastEmittedRef.current != null &&
            nearlyEqual(lastEmittedRef.current, nextValue)
        ) {
            return;
        }
        const next = relacionToUiPair(nextValue);
        if (!(next.pesos > 0)) return;
        setPesosText(String(next.pesos));
        setPuntosText(String(next.puntos));
    }, [value]);

    const emit = (pesosRaw: string, puntosRaw: string) => {
        if (!onChange || locked) return;
        const pesos = parsePositive(pesosRaw);
        const puntos = parsePositive(puntosRaw);
        if (pesos == null || puntos == null) return;
        const relacion = pesosYPuntosToRelacion(pesos, puntos);
        lastEmittedRef.current = relacion;
        onChange(relacion);
    };

    return (
        <div className={`w-full ${className}`}>
            {label ? (
                <label
                    htmlFor={`${baseId}-pesos`}
                    className={`mb-2 flex items-center gap-1.5 text-sm font-light ${
                        locked ? 'text-gray-400' : 'text-[var(--black)]'
                    }`}
                >
                    <Coins className="h-4 w-4 shrink-0" aria-hidden />
                    {label}
                </label>
            ) : null}

            <div className="flex flex-wrap items-end gap-2 sm:gap-3">
                <div className="min-w-[7.5rem] flex-1">
                    <Input
                        id={`${baseId}-pesos`}
                        name={name ? `${name}_pesos` : undefined}
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step="any"
                        label="Pesos ($)"
                        value={pesosText}
                        disabled={locked}
                        readOnly={readOnly}
                        onChange={(event) => {
                            const next = event.target.value;
                            setPesosText(next);
                            emit(next, puntosText);
                        }}
                        onBlur={onBlur}
                        aria-invalid={Boolean(error)}
                    />
                </div>

                <span
                    className={`mb-3 shrink-0 text-sm font-semibold ${
                        locked ? 'text-gray-400' : 'text-gray-600'
                    }`}
                    aria-hidden
                >
                    =
                </span>

                <div className="min-w-[7.5rem] flex-1">
                    <Input
                        id={`${baseId}-puntos`}
                        name={name ? `${name}_puntos` : undefined}
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step="any"
                        label="Puntos"
                        value={puntosText}
                        disabled={locked}
                        readOnly={readOnly}
                        onChange={(event) => {
                            const next = event.target.value;
                            setPuntosText(next);
                            emit(pesosText, next);
                        }}
                        onBlur={onBlur}
                        aria-invalid={Boolean(error)}
                    />
                </div>
            </div>

            {error && !locked ? (
                <p className="mt-1 text-sm text-red-500">{error}</p>
            ) : null}
            {helpText && !error ? (
                <p className={`mt-1 text-sm ${locked ? 'text-gray-400' : 'text-gray-500'}`}>
                    {helpText}
                </p>
            ) : null}
        </div>
    );
}
