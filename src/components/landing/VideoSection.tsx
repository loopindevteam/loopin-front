const VideoSection = () => {
    return (
        <section className="relative w-full min-h-screen bg-[var(--black)] flex items-center justify-center overflow-hidden mb-10">
            {/* Background effects */}
            <div className="absolute inset-0">
                <div className="absolute top-0 left-0 w-full h-full opacity-10">
                    <div className="absolute top-20 left-20 w-96 h-96 bg-[var(--violet)] rounded-full blur-3xl animate-pulse"></div>
                    <div className="absolute bottom-20 right-20 w-80 h-80 bg-[var(--rose)] rounded-full blur-3xl animate-pulse delay-1000"></div>
                </div>
            </div>

            {/* Content container */}
            <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 flex">

                {/* Optional title section */}
                <div className="text-start mb-12 flex flex-col items-start">
                    <div className="inline-block bg-gradient-to-r from-[var(--violet)] to-[var(--rose)] text-white px-6 py-2 rounded-full text-sm font-semibold mb-6">
                        DESCUBRÍ LOOPIN
                    </div>
                    <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
                        Mirá cómo
                        <br />
                        <span className="bg-gradient-to-r from-[var(--violet)] to-[var(--rose)] bg-clip-text text-transparent">
                            funciona
                        </span>
                    </h2>
                    <p className="text-xl text-white/80 max-w-2xl mx-auto leading-relaxed">
                        Una experiencia simple que transforma la forma en que comercios y clientes se conectan.
                    </p>
                </div>

                {/* Video container with 4:3 aspect ratio */}
                <div className="relative max-w-2xl mx-auto">
                    {/* Glow effect behind video */}
                    <div className="absolute inset-0 bg-gradient-to-r from-[var(--violet)]/30 to-[var(--rose)]/30 rounded-3xl blur-2xl transform scale-110"></div>

                    {/* Video wrapper with 4:3 aspect ratio */}
                    <div className="relative aspect-[2/3] w-full rounded-3xl overflow-hidden shadow-2xl">
                        <video
                            className="w-full h-full object-cover"
                            autoPlay
                            muted
                            loop
                            playsInline
                            controls
                        >
                            <source src="/video-1.mp4" type="video/mp4" />
                            Tu navegador no soporta el elemento de video.
                        </video>
                    </div>

                    {/* Optional overlay gradient for better text readability if needed */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent rounded-3xl pointer-events-none"></div>
                </div>

                {/* Optional bottom content */}
                <div className="text-center mt-12">
                    <p className="text-white/70 text-lg">
                        Descargá la app y empezá a ganar puntos hoy mismo
                    </p>
                </div>
            </div>

            {/* Animated background shapes */}
            <div className="absolute top-1/4 left-10 w-4 h-4 bg-[var(--violet)]/30 rounded-full animate-ping"></div>
            <div className="absolute top-1/3 right-20 w-3 h-3 bg-[var(--rose)]/40 rounded-full animate-ping delay-500"></div>
            <div className="absolute bottom-1/4 left-1/4 w-2 h-2 bg-white/20 rounded-full animate-ping delay-1000"></div>
        </section>
    );
};

export default VideoSection;