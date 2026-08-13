"use client";

import { ArrowDown } from "lucide-react";
import { useEffect, useRef, useState, type ReactElement } from "react";

interface SelectOption {
    value: string | number;
    label: string;
}

interface HeroRestaurantSelectProps {
    label?: string;
    options: SelectOption[];
    placeholder?: string;
    value: string;
    icon?: ReactElement;
    onChange: (value: string | number) => void;
}

export default function HeroRestaurantSelect({
    label,
    options,
    placeholder = "Seleccionar",
    value,
    icon,
    onChange,
}: HeroRestaurantSelectProps) {
    const [open, setOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    const selectedOption = options.find((o) => String(o.value) === String(value));
    const displayLabel = selectedOption?.label ?? placeholder;

    useEffect(() => {
        if (!open) return;

        const handleClickOutside = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };

        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === "Escape") setOpen(false);
        };

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleEscape);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, [open]);

    return (
        <div ref={containerRef} className="relative flex w-full min-w-0 flex-col gap-2">
            {label && (
                <span className="text-sm font-medium text-white">{label}</span>
            )}

            <div className="relative w-full min-w-0">
                {icon && (
                    <div className="pointer-events-none absolute inset-y-0 left-0 z-10 flex items-center pl-3 text-[var(--violet-200)]">
                        {icon}
                    </div>
                )}

                <button
                    type="button"
                    aria-expanded={open}
                    aria-haspopup="listbox"
                    onClick={() => setOpen((prev) => !prev)}
                    className={`flex w-full min-w-0 items-center rounded-lg border bg-white py-3 text-left text-sm font-light text-gray-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[var(--violet-200)] ${icon ? "pl-10" : "pl-3"} pr-10 ${open
                        ? "border-[var(--violet-200)] ring-2 ring-[var(--violet-200)]"
                        : "border-[var(--violet-100)] hover:border-[var(--violet-200)]"
                        }`}
                >
                    <span className={`truncate ${selectedOption ? "" : "text-gray-500"}`}>
                        {displayLabel}
                    </span>
                </button>

                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-[var(--violet-200)]">
                    <ArrowDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} />
                </div>

                {open && (
                    <ul
                        role="listbox"
                        className="absolute top-full z-50 mt-1 max-h-48 w-full overflow-y-auto rounded-lg border border-[var(--violet-100)] bg-white shadow-lg"
                    >
                        {options.map((option) => {
                            const isSelected = String(option.value) === String(value);
                            return (
                                <li key={option.value} role="presentation">
                                    <button
                                        type="button"
                                        role="option"
                                        aria-selected={isSelected}
                                        onClick={() => {
                                            onChange(option.value);
                                            setOpen(false);
                                        }}
                                        className={`w-full truncate px-3 py-2.5 text-left text-sm transition-colors hover:bg-gray-50 ${isSelected
                                            ? "bg-[var(--violet-50)] font-medium text-[var(--violet)]"
                                            : "font-light text-gray-700"
                                            }`}
                                    >
                                        {option.label}
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>
        </div>
    );
}
