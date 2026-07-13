"use client";

export default function CallToActionBackground() {
    return (
        <>
            <div className="absolute inset-0 bg-[var(--violet)]"></div>

            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div
                    className="absolute top-0 left-0 w-[60%] h-[60%] blur-3xl"
                    style={{
                        background: "radial-gradient(circle, rgba(232, 228, 255, 0.3) 0%, transparent 70%)",
                    }}
                ></div>

                <div
                    className="absolute bottom-0 right-0 w-[70%] h-[70%] blur-3xl"
                    style={{
                        background: "radial-gradient(circle, rgba(248, 165, 178, 0.4) 0%, transparent 70%)",
                    }}
                ></div>

                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-white/5 rounded-full blur-[100px]"></div>
                <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-[var(--rose-100)]/10 rounded-full blur-[80px]"></div>
            </div>
        </>
    );
}
