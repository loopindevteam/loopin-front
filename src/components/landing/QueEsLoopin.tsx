"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

const YOUTUBE_VIDEO_ID = "x5v_tDwqslE";
const PLAYER_ELEMENT_ID = "loopin-que-es-yt-player";
const VISIBILITY_THRESHOLD = 0.45;

type YtPlayer = {
    playVideo: () => void;
    pauseVideo: () => void;
    mute: () => void;
    unMute: () => void;
    isMuted: () => boolean;
    setVolume: (volume: number) => void;
    destroy: () => void;
};

type YtNamespace = {
    Player: new (
        elementId: string,
        options: {
            videoId: string;
            width?: string | number;
            height?: string | number;
            playerVars?: Record<string, string | number>;
            events?: {
                onReady?: (event: { target: YtPlayer }) => void;
            };
        }
    ) => YtPlayer;
};

declare global {
    interface Window {
        YT?: YtNamespace;
        onYouTubeIframeAPIReady?: () => void;
    }
}

function loadYoutubeApi(): Promise<YtNamespace> {
    if (typeof window === "undefined") {
        return Promise.reject(new Error("No window"));
    }
    if (window.YT?.Player) {
        return Promise.resolve(window.YT);
    }

    return new Promise((resolve) => {
        const previous = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => {
            previous?.();
            if (window.YT) resolve(window.YT);
        };

        if (!document.getElementById("youtube-iframe-api")) {
            const script = document.createElement("script");
            script.id = "youtube-iframe-api";
            script.src = "https://www.youtube.com/iframe_api";
            document.head.appendChild(script);
        }
    });
}

function prefersReducedMotion(): boolean {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * “Qué es Loopin” — video YouTube full-bleed.
 * En viewport: play con sonido por defecto; al salir mute+pause.
 * El usuario puede silenciar; esa preferencia se respeta al volver.
 */
export default function QueEsLoopin() {
    const sectionRef = useRef<HTMLElement>(null);
    const playerRef = useRef<YtPlayer | null>(null);
    const inViewRef = useRef(false);
    /** Default ON: sonido activo salvo que el usuario silencie. */
    const userWantsSoundRef = useRef(true);
    const [muted, setMuted] = useState(false);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        let cancelled = false;
        let observer: IntersectionObserver | null = null;

        const applyVisibility = (player: YtPlayer) => {
            try {
                if (inViewRef.current) {
                    player.playVideo();
                    if (userWantsSoundRef.current) {
                        player.unMute();
                        player.setVolume(100);
                        // El browser puede bloquear unmute sin gesto → sincronizar UI.
                        window.setTimeout(() => {
                            try {
                                setMuted(player.isMuted());
                            } catch {
                                setMuted(false);
                            }
                        }, 200);
                    } else {
                        player.mute();
                        setMuted(true);
                    }
                } else {
                    player.mute();
                    player.pauseVideo();
                    setMuted(true);
                }
            } catch {
                /* ignore */
            }
        };

        async function setup() {
            if (prefersReducedMotion()) return;

            const YT = await loadYoutubeApi();
            if (cancelled || !document.getElementById(PLAYER_ELEMENT_ID)) return;

            playerRef.current?.destroy();

            const player = new YT.Player(PLAYER_ELEMENT_ID, {
                videoId: YOUTUBE_VIDEO_ID,
                width: "100%",
                height: "100%",
                playerVars: {
                    autoplay: 0,
                    mute: 1,
                    controls: 0,
                    modestbranding: 1,
                    rel: 0,
                    iv_load_policy: 3,
                    cc_load_policy: 0,
                    playsinline: 1,
                    disablekb: 1,
                    fs: 0,
                    origin: window.location.origin,
                },
                events: {
                    onReady: (event) => {
                        if (cancelled) return;
                        playerRef.current = event.target;
                        setReady(true);
                        event.target.mute();
                        applyVisibility(event.target);
                    },
                },
            });

            playerRef.current = player;

            if (sectionRef.current) {
                observer = new IntersectionObserver(
                    ([entry]) => {
                        inViewRef.current = Boolean(
                            entry?.isIntersecting &&
                                (entry.intersectionRatio ?? 0) >= VISIBILITY_THRESHOLD
                        );
                        if (playerRef.current) {
                            applyVisibility(playerRef.current);
                        }
                    },
                    { threshold: [0, VISIBILITY_THRESHOLD, 0.6, 1] }
                );
                observer.observe(sectionRef.current);
            }
        }

        void setup();

        return () => {
            cancelled = true;
            observer?.disconnect();
            try {
                playerRef.current?.destroy();
            } catch {
                /* ignore */
            }
            playerRef.current = null;
        };
    }, []);

    const toggleMute = () => {
        const player = playerRef.current;
        if (!player || !inViewRef.current) return;

        try {
            if (player.isMuted() || muted) {
                userWantsSoundRef.current = true;
                player.unMute();
                player.setVolume(100);
                player.playVideo();
                setMuted(false);
            } else {
                userWantsSoundRef.current = false;
                player.mute();
                setMuted(true);
            }
        } catch {
            /* ignore */
        }
    };

    return (
        <section
            ref={sectionRef}
            id="que-hacemos"
            className="relative z-10 w-full snap-start !min-h-0 sm:!min-h-0"
        >
            <div className="relative w-full h-[50vh] md:h-auto md:aspect-video bg-black overflow-hidden">
                {/* Wrapper que YouTube no reemplaza — cover 16:9; el iframe queda como hijo directo */}
                <div className="absolute left-1/2 top-1/2 h-full w-auto min-w-full aspect-video -translate-x-1/2 -translate-y-1/2 md:h-auto md:w-full md:min-h-full [&>iframe]:absolute [&>iframe]:inset-0 [&>iframe]:h-full [&>iframe]:w-full">
                    <div id={PLAYER_ELEMENT_ID} />
                </div>

                <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center pt-5 sm:pt-8 md:pt-12 px-4 text-center">
                    <h2 className="text-xl sm:text-2xl md:text-4xl font-bold tracking-tight text-white leading-tight">
                        Qué es{" "}
                        <span className="text-white">
                            Loopin
                        </span>
                    </h2>
                </div>

                {ready ? (
                    <button
                        type="button"
                        onClick={toggleMute}
                        className="absolute bottom-4 right-4 z-20 flex items-center gap-2 rounded-full bg-black/55 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-black/70"
                        aria-label={muted ? "Activar sonido" : "Silenciar"}
                    >
                        {muted ? (
                            <>
                                <VolumeX className="h-4 w-4" aria-hidden />
                                Activar sonido
                            </>
                        ) : (
                            <>
                                <Volume2 className="h-4 w-4" aria-hidden />
                                Silenciar
                            </>
                        )}
                    </button>
                ) : null}
            </div>
        </section>
    );
}
