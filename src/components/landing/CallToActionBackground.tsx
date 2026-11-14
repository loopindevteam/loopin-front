"use client";

export default function CallToActionBackground() {
    return (
        <>
            <div
                className="absolute inset-0"
                style={{ background: "var(--lp-gradient-brand)" }}
            />

            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div
                    className="absolute top-0 left-0 w-[60%] h-[60%] blur-3xl"
                    style={{
                        background:
                            "radial-gradient(circle, rgba(255,255,255,0.22) 0%, transparent 70%)",
                    }}
                />

                <div
                    className="absolute bottom-0 right-0 w-[70%] h-[70%] blur-3xl"
                    style={{
                        background:
                            "radial-gradient(circle, rgba(255,255,255,0.12) 0%, transparent 70%)",
                    }}
                />

                {/* eslint-disable-next-line no-restricted-syntax -- brillo decorativo: la escala de blur termina en blur-3xl (64px) y este se vería más nítido */}
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-white/5 rounded-full blur-[100px]" />
                {/* eslint-disable-next-line no-restricted-syntax -- brillo decorativo: la escala de blur termina en blur-3xl (64px) y este se vería más nítido */}
                <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-white/5 rounded-full blur-[80px]" />
            </div>
        </>
    );
}
