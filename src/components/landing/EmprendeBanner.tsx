"use client";

import useWhp from "./hooks/useWhp";

const WHATSAPP_NUMBER = "5493512100595";
const WHATSAPP_MESSAGE =
    "Holaa! los conocí en el Emprende+ y quiero saber mas sobre Loopin";

export default function EmprendeBanner() {
    const { sendMessage } = useWhp({
        number: WHATSAPP_NUMBER,
        message: WHATSAPP_MESSAGE,
    });

    return (
        <section
            aria-label="Emprende+"
            className="relative z-10 w-full bg-[#6522c0] bg-[url('/logos/emprende-plus-grain.jpg')] bg-[length:100%_auto] bg-repeat-y"
        >
            <img
                src="/logos/emprende-plus-banner.jpg?v=4"
                alt="Emprende+ formación + evolución"
                className="block h-auto w-full"
            />
            <div className="-mt-[18.6%] flex flex-col items-center px-6 pb-14 text-center">
                <h2 className="max-w-3xl text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl md:text-5xl lg:text-6xl">
                    Si nos conociste en el Emprende+
                </h2>
                <p className="mt-3 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg md:text-xl">
                    Tenés atención personalizada
                </p>
                <button
                    type="button"
                    onClick={sendMessage}
                    className="mt-8 rounded-full bg-white px-8 py-3 text-sm font-semibold text-[#671fbf] transition-colors hover:bg-[#C6DE3A] hover:text-[#3a146e]"
                >
                    Comunicate con nosotros
                </button>
            </div>
        </section>
    );
}
