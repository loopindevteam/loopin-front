"use client";

import React from "react";
import Section from "./Section";
import useWhp from "./hooks/useWhp";

const CtaSumarComercio = () => {
    const { sendMessage, isLoading } = useWhp({
        message: "Quiero sumar mi comercio a Loopin",
    });

    return (
        <Section id="sumar-comercio" variant="light" padding="lg">
            <div className="flex flex-col items-center justify-center text-center gap-8 min-h-[40vh]">
                <h2 className="text-2xl md:text-3xl font-semibold text-[var(--black)] leading-tight">
                    Quiero sumar mi comercio a Loopin
                </h2>
                <button
                    type="button"
                    onClick={sendMessage}
                    disabled={isLoading}
                    className="
                        px-8 py-3 rounded-xl
                        font-medium text-[var(--black)]
                        bg-white border border-[var(--gray-300)]
                        hover:border-[var(--violet)]/40 hover:bg-violet-50/50
                        transition-colors duration-200
                        disabled:opacity-60 disabled:cursor-not-allowed
                    "
                >
                    {isLoading ? "..." : "Sumar"}
                </button>
            </div>
        </Section>
    );
};

export default CtaSumarComercio;
