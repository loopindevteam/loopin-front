"use client";

import React from 'react';
import { Search } from 'lucide-react';
import Input from '@/components/ui/inputs/Input';
import { TOOLBAR_CONTROL_INPUT_CLASS } from './tableToolbarConstants';

interface TableSearchInputProps {
    value: string;
    onChange: (value: string) => void;
    label?: string;
    placeholder?: string;
    className?: string;
}

export function TableSearchInput({
    value,
    onChange,
    label = 'Buscar',
    placeholder = 'Buscar...',
    className = 'w-full sm:w-48 sm:min-w-[180px] sm:max-w-xs',
}: TableSearchInputProps) {
    return (
        <div className={className}>
            <Input
                compact
                variant="desktop"
                icon={<Search size={16} />}
                placeholder={placeholder}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className={TOOLBAR_CONTROL_INPUT_CLASS}
                aria-label={label}
            />
        </div>
    );
}
