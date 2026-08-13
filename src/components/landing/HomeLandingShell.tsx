import Link from 'next/link';

/**
 * Contenido estático de la landing renderizado en el servidor (SEO + first paint).
 * Las animaciones GSAP viven en `HomeLandingClient`.
 */
export default function HomeLandingShell() {
    return (
        <div className="landing-static-shell">
            <header className="border-b border-[var(--violet-100)] bg-white/90 backdrop-blur-sm">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
                    <Link href="/" className="text-xl font-bold text-[var(--violet)]">
                        Loopin
                    </Link>
                    <nav aria-label="Principal" className="hidden items-center gap-6 md:flex">
                        <a href="#inicio" className="text-sm text-gray-700 hover:text-[var(--violet)]">
                            Inicio
                        </a>
                        <a href="#que-hacemos" className="text-sm text-gray-700 hover:text-[var(--violet)]">
                            Qué es Loopin
                        </a>
                        <a href="#beneficios" className="text-sm text-gray-700 hover:text-[var(--violet)]">
                            Beneficios
                        </a>
                        <a href="#sumar-comercio" className="text-sm text-gray-700 hover:text-[var(--violet)]">
                            Planes
                        </a>
                        <a href="#nosotros" className="text-sm text-gray-700 hover:text-[var(--violet)]">
                            Nosotros
                        </a>
                        <Link
                            href="/login"
                            className="rounded-full px-4 py-2 text-sm font-semibold text-white"
                            style={{ background: "var(--lp-gradient-brand)" }}
                        >
                            Ingresar
                        </Link>
                    </nav>
                </div>
            </header>

            <main>
                <section
                    id="inicio"
                    className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6 sm:py-24"
                >
                    <h1 className="text-[2.35rem] font-bold leading-[1.1] tracking-tight text-pretty text-[var(--black)] sm:text-5xl md:text-6xl">
                        Activá el poder de{' '}
                        <span className="whitespace-nowrap">
                            la{' '}
                            <span className="text-[var(--violet)]">fidelización</span>
                        </span>{' '}
                        <span className="text-[var(--violet)]">inteligente</span>{' '}
                        y hacé que tus clientes vuelvan solos
                    </h1>
                    <p className="mx-auto mt-6 max-w-2xl text-xl leading-relaxed text-[var(--gray-600)]">
                        Convierte cada compra en una próxima visita. Más clientes fieles, más ventas
                        para tu negocio.
                    </p>
                    <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                        <Link
                            href="/register/encargado/step1"
                            className="rounded-full bg-[var(--lp-brand-100)] px-6 py-2.5 text-sm font-semibold text-[var(--lp-brand-950)]"
                        >
                            Empezar ahora
                        </Link>
                        <Link
                            href="/login"
                            className="rounded-full px-6 py-2.5 text-sm font-semibold text-white"
                            style={{ background: "var(--lp-gradient-brand)" }}
                        >
                            Ingresar
                        </Link>
                    </div>
                </section>

                <section id="beneficios" className="bg-[var(--violet-0)] px-4 py-16 sm:px-6">
                    <div className="mx-auto max-w-4xl text-center">
                        <h2 className="text-2xl font-bold text-[var(--violet)] sm:text-3xl">
                            Beneficios para comercios y clientes
                        </h2>
                        <p className="mt-4 text-gray-600">
                            Programa de puntos, cupones promocionales y herramientas para fidelizar
                            clientes desde una sola plataforma.
                        </p>
                    </div>
                </section>

                <section id="nosotros" className="px-4 py-16 sm:px-6">
                    <div className="mx-auto max-w-4xl text-center">
                        <h2 className="text-2xl font-bold text-[var(--black)] sm:text-3xl">
                            Sobre Loopin
                        </h2>
                        <p className="mt-4 text-gray-600">
                            Ayudamos a comercios locales a crecer con tecnología simple, pensada para
                            equipos que quieren resultados reales.
                        </p>
                    </div>
                </section>
            </main>

            <footer className="border-t border-gray-200 bg-white px-4 py-10 sm:px-6">
                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
                    <p className="text-sm text-gray-500" suppressHydrationWarning>
                        © {new Date().getFullYear()} Loopin. Todos los derechos reservados.
                    </p>
                    <div className="flex gap-4 text-sm">
                        <Link href="/login" className="text-[var(--violet)] hover:underline">
                            Comercios
                        </Link>
                        <Link href="/register/encargado/step1" className="text-[var(--violet)] hover:underline">
                            Registrarse
                        </Link>
                    </div>
                </div>
            </footer>
        </div>
    );
}
