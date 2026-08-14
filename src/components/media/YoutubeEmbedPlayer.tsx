"use client";

import { useEffect, useId, useRef, useState } from "react";

const VISIBILITY_THRESHOLD = 0.35;

type YtPlayer = {
    pauseVideo: () => void;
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

type YoutubeEmbedPlayerProps = {
    videoId: string;
    title?: string;
    className?: string;
    /** Pause when the player leaves the viewport. Default true. */
    pauseWhenOutOfView?: boolean;
};

/**
 * YouTube embed via IFrame API. Optionally pauses when scrolled out of view.
 */
export function YoutubeEmbedPlayer({
    videoId,
    title = "Video",
    className = "",
    pauseWhenOutOfView = true,
}: YoutubeEmbedPlayerProps) {
    const reactId = useId().replace(/:/g, "");
    const playerElementId = `yt-embed-${reactId}`;
    const wrapRef = useRef<HTMLDivElement>(null);
    const playerRef = useRef<YtPlayer | null>(null);
    const [iframeInteractive, setIframeInteractive] = useState(false);

    useEffect(() => {
        let cancelled = false;
        let observer: IntersectionObserver | null = null;

        async function setup() {
            if (!document.getElementById(playerElementId)) return;

            const YT = await loadYoutubeApi();
            if (cancelled || !document.getElementById(playerElementId)) return;

            try {
                playerRef.current?.destroy();
            } catch {
                /* ignore */
            }

            const player = new YT.Player(playerElementId, {
                videoId,
                width: "100%",
                height: "100%",
                playerVars: {
                    rel: 0,
                    modestbranding: 1,
                    playsinline: 1,
                    origin: window.location.origin,
                },
                events: {
                    onReady: (event) => {
                        if (cancelled) return;
                        playerRef.current = event.target;
                    },
                },
            });

            playerRef.current = player;

            if (!pauseWhenOutOfView || !wrapRef.current) return;

            observer = new IntersectionObserver(
                ([entry]) => {
                    const inView = Boolean(
                        entry?.isIntersecting &&
                            (entry.intersectionRatio ?? 0) >= VISIBILITY_THRESHOLD
                    );
                    if (!inView) {
                        try {
                            playerRef.current?.pauseVideo();
                        } catch {
                            /* ignore */
                        }
                    }
                },
                { threshold: [0, VISIBILITY_THRESHOLD, 0.6, 1] }
            );
            observer.observe(wrapRef.current);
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
    }, [playerElementId, videoId, pauseWhenOutOfView]);

    return (
        <div
            ref={wrapRef}
            className={`relative w-full overflow-hidden rounded-2xl aspect-video bg-black/40 [&>iframe]:absolute [&>iframe]:inset-0 [&>iframe]:h-full [&>iframe]:w-full ${
                iframeInteractive ? "" : "[&>iframe]:pointer-events-none"
            } ${className}`}
            aria-label={title}
        >
            <div id={playerElementId} />
            {!iframeInteractive ? (
                <button
                    type="button"
                    className="absolute inset-0 z-10 cursor-pointer bg-transparent"
                    aria-label={`Reproducir ${title}`}
                    onClick={() => setIframeInteractive(true)}
                />
            ) : null}
        </div>
    );
}

export const LOOPIN_INTRO_YOUTUBE_ID = "x5v_tDwqslE";
