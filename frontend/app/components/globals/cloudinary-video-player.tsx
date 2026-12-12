import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type CloudinaryVideoPlayerProps = {
  /** Signed Cloudinary URL built by the backend. */
  src: string;
  cloudName: string;
  /** Accessible name for the video element. */
  title?: string;
  className?: string;
  /** Resume point for the first load, in milliseconds. */
  initialTimeMs?: number;
  /** Fires on timeupdate with the current position and duration. */
  onProgress?: (snapshot: { positionMs: number; durationMs: number }) => void;
  /** Fires when playback starts or stops. */
  onPlayingChange?: (playing: boolean) => void;
  /** Fires once when the video reaches its end. */
  onEnded?: () => void;
};

/** The small slice of the player we call directly. */
type PlayerHandle = {
  source: (source: string) => unknown;
  dispose: () => void;
  loadPlayer?: () => Promise<PlayerHandle>;
  on?: (event: string, handler: () => void) => void;
  currentTime?: (seconds?: number) => number | void;
  duration?: () => number;
};

function milliseconds(value: unknown) {
  return Math.max(
    0,
    Math.round(
      (typeof value === "number" && Number.isFinite(value) ? value : 0) * 1000,
    ),
  );
}

/**
 * Cloudinary Video Player wrapper. The player and its stylesheet load lazily in
 * the browser, and the video element is created imperatively because Video.js
 * takes ownership of it while mounted.
 */
export function CloudinaryVideoPlayer({
  src,
  cloudName,
  title,
  className,
  initialTimeMs = 0,
  onProgress,
  onPlayingChange,
  onEnded,
}: CloudinaryVideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const playerRef = useRef<PlayerHandle | null>(null);
  const srcRef = useRef(src);
  const titleRef = useRef(title);
  const initialTimeRef = useRef(initialTimeMs);
  const progressRef = useRef(onProgress);
  const playingRef = useRef(onPlayingChange);
  const endedRef = useRef(onEnded);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    progressRef.current = onProgress;
    playingRef.current = onPlayingChange;
    endedRef.current = onEnded;
    initialTimeRef.current = initialTimeMs;
  }, [onProgress, onPlayingChange, onEnded, initialTimeMs]);

  // A new signed URL can arrive on refetch; swap the source without rebuilding
  // the player. The initializer reads the same ref when it becomes ready.
  useEffect(() => {
    srcRef.current = src;
    if (playerRef.current) {
      playerRef.current.source(src);
    }
  }, [src]);

  useEffect(() => {
    titleRef.current = title;
    videoRef.current?.setAttribute(
      "aria-label",
      title?.trim() || "Lesson video",
    );
  }, [title]);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    let cancelled = false;
    let player: PlayerHandle | null = null;

    // A fresh element per mount keeps a disposed StrictMode player from
    // leaving Video.js DOM where React expects its own node.
    const video = document.createElement("video");
    video.className = "cld-video-player cld-fluid";
    video.controls = true;
    video.playsInline = true;
    video.setAttribute(
      "aria-label",
      titleRef.current?.trim() || "Lesson video",
    );
    container.appendChild(video);
    videoRef.current = video;

    void (async () => {
      try {
        const [cloudinary] = await Promise.all([
          import("cloudinary-video-player"),
          import("cloudinary-video-player/player.min.css"),
        ]);

        if (cancelled) {
          return;
        }

        // The player accepts the element itself at runtime; its bundled types
        // only declare the id overload.
        const started = (await cloudinary.player(
          video as unknown as string,
          {
            cloudName,
            controls: true,
            fluid: true,
            playsinline: true,
            bigPlayButton: true,
            preload: "metadata",
          },
        )) as unknown as PlayerHandle;

        // The default entry point resolves to a lightweight loader on first
        // use; ask it for the real player before loading the source.
        const instance = started.loadPlayer
          ? await started.loadPlayer()
          : started;

        if (cancelled) {
          instance.dispose();
          return;
        }

        instance.source(srcRef.current);
        playerRef.current = instance;
        player = instance;

        const emitProgress = () => {
          progressRef.current?.({
            positionMs: milliseconds(instance.currentTime?.()),
            durationMs: milliseconds(instance.duration?.()),
          });
        };

        const onLoadedMetadata = () => {
          const seconds = initialTimeRef.current / 1000;
          if (!Number.isFinite(seconds) || seconds <= 0) {
            return;
          }

          const total = instance.duration?.();
          const safeTotal =
            typeof total === "number" && Number.isFinite(total) ? total : 0;
          // A finished video restarts instead of opening on its last frame.
          const target = safeTotal > 0 && seconds >= safeTotal - 1 ? 0 : seconds;
          if (target > 0) instance.currentTime?.(target);
          emitProgress();
        };

        const onPlay = () => playingRef.current?.(true);
        const onPause = () => {
          playingRef.current?.(false);
          emitProgress();
        };
        const onEnd = () => {
          playingRef.current?.(false);
          emitProgress();
          endedRef.current?.();
        };

        instance.on?.("loadedmetadata", onLoadedMetadata);
        instance.on?.("play", onPlay);
        instance.on?.("pause", onPause);
        instance.on?.("timeupdate", emitProgress);
        instance.on?.("ended", onEnd);

        setReady(true);
      } catch {
        if (!cancelled) {
          video.remove();
          videoRef.current = null;
          setFailed(true);
        }
      }
    })();

    return () => {
      cancelled = true;
      playerRef.current = null;
      videoRef.current = null;

      if (player) {
        player.dispose();
      } else {
        video.remove();
      }
    };
  }, [cloudName]);

  if (failed) {
    return (
      <div
        role="alert"
        className={cn(
          "grid aspect-video place-items-center rounded-xl bg-slate-900 px-6 text-center text-sm text-slate-300",
          className,
        )}
      >
        The video player could not load. Check your connection and try again.
      </div>
    );
  }

  return (
    <div
      className={cn(
        "cld-video-player-shell relative overflow-hidden rounded-xl bg-black",
        !ready && "aspect-video",
        className,
      )}
    >
      <div ref={containerRef} />
      {!ready ? (
        <div
          role="status"
          aria-live="polite"
          className="absolute inset-0 grid place-items-center text-sm text-slate-300"
        >
          Loading player…
        </div>
      ) : null}
    </div>
  );
}
