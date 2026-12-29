"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";

// The latest Reel, played on the page (2026-12-28). Swapped by hand when a
// new Reel is posted: drop the MP4 and its poster in public/reels/ and
// update REEL below. The site's copy is cropped (the Reel's blank top and
// bottom bands cut, full 1080 px wide so it stays sharp up to 540 px on 2x
// screens, H.264, faststart); the original stays
// untouched in observatorio-reel.
const REEL = {
  src: "/reels/anillo-pm10-2025.mp4",
  poster: "/reels/anillo-pm10-2025.jpg",
  title: "¿Cómo cambia la calidad del aire durante el año?", // the video's label for screen readers
  width: 1080,
  height: 1588,
};

export default function ReelCard() {
  const ref = useRef<HTMLVideoElement>(null);
  const userPaused = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);

  // Muted and looping, it plays while on screen and pauses off it, unless
  // the visitor paused it; with reduced motion it waits for the play button.
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!userPaused.current) video.play().catch(() => {});
        } else video.pause();
      },
      { threshold: 0.4 },
    );
    io.observe(video);
    return () => io.disconnect();
  }, []);

  const togglePlay = () => {
    const video = ref.current;
    if (!video) return;
    if (video.paused) {
      userPaused.current = false;
      video.play().catch(() => {});
    } else {
      userPaused.current = true;
      video.pause();
    }
  };

  const toggleMute = () => {
    const video = ref.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
  };

  // Only the video: it carries its own title (2026-12-28). No native
  // controls: iOS Safari greys the whole frame while they show (2026-12-28),
  // so two small buttons of our own sit in a thin row under the video (the
  // cropped frame has no blank corner to hold them without covering text).
  // On a phone there are none: it just loops, muted (2026-12-28). The video
  // is its own rounded card over the stone-50 controls row tucked under it,
  // the same stacking as the air card and the hero (2026-12-29).
  const btn =
    "flex h-8 w-8 items-center justify-center rounded-full text-neutral-600 transition-colors hover:bg-stone-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/15";
  return (
    <section aria-label="Nuestro último reel" className="flex flex-col">
      <div className="relative z-10 overflow-hidden rounded-2xl border border-stone-200 bg-white">
      <video
        ref={ref}
        src={REEL.src}
        poster={REEL.poster}
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={REEL.title}
        width={REEL.width}
        height={REEL.height}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className="block h-auto w-full bg-white"
      />
      </div>
      <div className="-mt-3 hidden items-center justify-between rounded-b-2xl border border-t-0 border-stone-200 bg-stone-50 px-2 pb-1 pt-4 lg:flex">
        <button type="button" onClick={togglePlay} aria-label={playing ? "Pausar" : "Reproducir"} className={btn}>
          {playing ? <Pause aria-hidden="true" className="h-4 w-4" /> : <Play aria-hidden="true" className="ml-0.5 h-4 w-4" />}
        </button>
        <button type="button" onClick={toggleMute} aria-label={muted ? "Activar sonido" : "Silenciar"} className={btn}>
          {muted ? <VolumeX aria-hidden="true" className="h-4 w-4" /> : <Volume2 aria-hidden="true" className="h-4 w-4" />}
        </button>
      </div>
    </section>
  );
}
