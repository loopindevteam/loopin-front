'use client';

import React, { useState } from 'react';
import LegalDocumentsModal from '@/components/business/terminos/LegalDocumentsModal';
import { TERMINOS_COPY } from '@/lib/business/terminos/terminosCopy';

export interface TermsAcceptanceCheckboxProps {
    checked: boolean;
    onChange: (checked: boolean) => void;
    termsUrl: string | null;
    termsVersion?: string | null;
    disabled?: boolean;
    error?: string | null;
    id?: string;
}

export default function TermsAcceptanceCheckbox({
    checked,
    onChange,
    termsUrl,
    termsVersion,
    disabled = false,
    error = null,
    id = 'accept-terms',
}: TermsAcceptanceCheckboxProps) {
    const [modalOpen, setModalOpen] = useState(false);

    const openDocument = (e: React.MouseEvent) => {
        e.preventDefault();
        setModalOpen(true);
    };

    return (
        <div className="space-y-1.5">
            <label
                htmlFor={id}
                className={`flex cursor-pointer items-start gap-2.5 text-sm text-gray-700 ${
                    disabled ? 'opacity-60' : ''
                }`}
            >
                <input
                    id={id}
                    type="checkbox"
                    checked={checked}
                    disabled={disabled}
                    onChange={(e) => onChange(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-gray-300 text-[var(--violet)] focus:ring-[var(--violet)]"
                />
                <span>
                    {TERMINOS_COPY.checkboxPrefix}{' '}
                    <button
                        type="button"
                        className="font-semibold text-[var(--violet)] underline-offset-2 hover:underline"
                        onClick={openDocument}
                    >
                        {TERMINOS_COPY.termsLabel}
                    </button>{' '}
                    {TERMINOS_COPY.checkboxMiddle}{' '}
                    <button
                        type="button"
                        className="font-semibold text-[var(--violet)] underline-offset-2 hover:underline"
                        onClick={openDocument}
                    >
                        {TERMINOS_COPY.privacyLabel}
                    </button>
                </span>
            </label>
            {error ? <p className="text-xs text-red-500">{error}</p> : null}

            <LegalDocumentsModal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                termsUrl={termsUrl}
                termsVersion={termsVersion}
            />
        </div>
    );
}
