"use client";

import { useEffect, useRef } from "react";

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

  // Muted and looping, it plays while on screen and pauses off it; with
  // reduced motion it stays on its poster.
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

  // Only the video: it carries its own title (2026-12-28). No controls at
  // all: native ones grey the whole frame on iOS Safari (2026-12-28), the
  // Reel is silent (no audio track in the web copy), and the play/pause
  // button under it was removed (2026-12-29). It just loops.
  // On a phone (2026-12-30, "too short") it runs edge to edge, no side
  // margin, corners or side lines, and its blank side margins are trimmed
  // (44 of each 51 px, object-cover on a 992-wide frame; the content spans
  // columns 51 to 1028 over the whole video): 390 px wide, about 624 tall.
  return (
    <section aria-label="Nuestro último reel" className="overflow-hidden rounded-2xl border border-stone-200 bg-white max-sm:-mx-6 max-sm:rounded-none max-sm:border-x-0">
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
        className="block h-auto w-full bg-white max-sm:aspect-[992/1588] max-sm:object-cover"
      />
    </section>
  );
}
