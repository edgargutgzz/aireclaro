"use client";

import { useEffect, useRef } from "react";

// The latest Reel, played on the page (2026-12-28). Swapped by hand when a
// new Reel is posted: drop the MP4 (720x1280, H.264, faststart) and its
// poster in public/reels/ and update REEL below.
const REEL = {
  src: "/reels/anillo-pm10-2025.mp4",
  poster: "/reels/anillo-pm10-2025.jpg",
  title: "¿Cómo cambia la calidad del aire durante el año?",
  text: "Cada línea es un día de 2025 en la Zona Metropolitana de Monterrey; en rojo, los días con PM10 sobre la norma.",
};

export default function ReelCard() {
  const ref = useRef<HTMLVideoElement>(null);

  // Muted and looping, it plays while on screen and pauses off it; with
  // reduced motion it waits for the play button.
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.4 },
    );
    io.observe(video);
    return () => io.disconnect();
  }, []);

  return (
    <section
      aria-label="Nuestro último reel"
      className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white sm:flex-row"
    >
      <video
        ref={ref}
        src={REEL.src}
        poster={REEL.poster}
        muted
        loop
        playsInline
        controls
        preload="metadata"
        aria-label={REEL.title}
        className="block aspect-[9/16] w-full flex-shrink-0 border-b border-stone-100 bg-white object-cover sm:w-[240px] sm:border-b-0 sm:border-r"
      />
      <div className="flex flex-col justify-center gap-3 px-5 py-6 sm:p-6 lg:p-8">
        <span className="text-xs font-medium uppercase tracking-wide text-neutral-500">Nuestro último reel</span>
        <h2 className="text-xl font-extrabold leading-tight tracking-tight text-neutral-900 md:text-2xl">{REEL.title}</h2>
        <p className="max-w-[55ch] text-base leading-relaxed text-neutral-700">{REEL.text}</p>
      </div>
    </section>
  );
}
