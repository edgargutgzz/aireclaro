import type { Metadata } from "next";
import JsonLd from "@/components/json-ld";
import { OG_BASE, SITE_DESCRIPTION, SITE_NAME, sectionCard } from "@/lib/metadata";
import { SITE_URL } from "@/lib/site";
import AirNowCard from "@/components/home/air-now-card";
import ReelCard from "@/components/home/reel-card";
import DiasCard from "@/components/home/dias-card";
import { DESTACADAS, DOCUMENTAL_DESTACADO, publicaciones } from "@/app/publicaciones/data";
import { PublicacionApilada } from "@/components/publicaciones/tarjetas";
import { getQualityInfo } from "@/lib/air-quality";
import LiveRefresh from "@/components/data/live-refresh";
import PurpleAirSensors from "@/components/data/purple-air-sensors";
import PurpleAirData from "@/components/data/purple-air-data";
import SimaSensors from "@/components/data/sima-sensors";
import SimaData from "@/components/data/sima-data";
import { fetchWithFallback } from "@/utils/fetch";
import { buildSelection, pickDefaultSensor } from "@/components/mapa/lib";
import type { Data, Sensor } from "@/components/mapa/types";

// The library's featured items, in its order, without the documentary
// (removed from the home, user 2026-12-29): the report, the infographic.
const destacadas = DESTACADAS.filter((slug) => slug !== DOCUMENTAL_DESTACADO)
  .map((slug) => publicaciones.find((p) => p.slug === slug))
  .filter((p): p is (typeof publicaciones)[number] => p !== undefined);

// The live card reads the map's own cached feeds (components/data/cache.ts);
// the page re-renders at most every 5 minutes, and LiveRefresh keeps an open
// tab current.
export const revalidate = 300;

// Homepage. The hero is ported from observatoriodelaire.com's homepage. The map
// lives at /calidad-del-aire; proxy.ts sends embeds and legacy map links that still point
// at / over there.
// The homepage keeps the layout's title and link card (the slogan alone); it
// adds a longer description for search results, where Google tends to replace
// one this short, and its canonical (see lib/metadata.ts for why that isn't
// set in the layout).
export const metadata: Metadata = {
  // The link card is set here, not inherited, so the homepage gets its own
  // image (sectionCard); Next replaces the layout's openGraph wholesale.
  openGraph: {
    ...OG_BASE,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    url: "/",
    images: sectionCard("inicio", SITE_NAME),
  },
  description:
    "Observatorio ciudadano de la calidad del aire en la Zona Metropolitana de Monterrey, con mapa en vivo, datos abiertos de PM2.5 y PM10, análisis y editoriales.",
  alternates: { canonical: "/" },
};

// Tells Google what to call the site in results ("Observatorio del Aire"
// instead of the bare domain). Homepage only, per Google's site-name guide.
const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  alternateName: "OCCAMM",
  url: `${SITE_URL}/`,
};

// The station the live card shows: the map sidebar's rule (pickDefaultSensor)
// over the same data the map gets, so the two always agree.
async function getAirNow() {
  const [paSensors, paData, simaSensors, simaData] = await Promise.all([
    fetchWithFallback(PurpleAirSensors, []),
    fetchWithFallback(PurpleAirData, []),
    fetchWithFallback(SimaSensors, []),
    fetchWithFallback(SimaData, []),
  ]);
  const reporting = new Set(paData.map((r) => r.sensor_id));
  const sensors = [
    ...paSensors.filter((s) => reporting.has(s.sensor_id)).map((s) => ({ ...s, source: "purpleAir" })),
    ...simaSensors.map((s) => ({ ...s, source: "sima" })),
  ] as Sensor[];
  const data = [...paData, ...simaData] as Data[];
  const def = pickDefaultSensor(sensors, data);
  return def ? buildSelection(def, data) : null;
}

export default async function Home() {
  const airNow = await getAirNow().catch(() => null);
  const hasAir = airNow !== null && getQualityInfo(airNow.pm25) !== null;
  return (
    // Two columns from lg (2026-12-28): the air card with the latest Reel
    // under it (5 of 12 columns), the hero on the right with the two newest
    // publications under it (desktop only). Stacked on a phone: air, Reel, hero.
    // 32px under the navbar and four times that, 128px, before the footer,
    // on every screen (user 2026-12-31; other pages use pb-24 lg:pb-32).
    <div className="flex min-h-below-header flex-col">
      <JsonLd data={websiteSchema} />
      <LiveRefresh />
      <h1 className="sr-only">Trabajamos por una mejor calidad del aire.</h1>
      <div className="mx-auto w-full max-w-7xl px-6 pb-32 pt-8 lg:px-8">
        <div className={`grid grid-cols-1 gap-6 lg:items-stretch lg:gap-8 ${hasAir ? "lg:grid-cols-[5fr_7fr]" : ""}`}>
          {/* The air card's section is h-full; the wrapper div keeps it at
              its own height so it doesn't squeeze the Reel. */}
          <div className="flex flex-col gap-6 lg:gap-8">
            <div>
              <AirNowCard subject={airNow} />
            </div>
            <ReelCard />
          </div>
          <div className="flex min-w-0 flex-col gap-6 lg:gap-8">
            {/* The library's featured items (report, infographic; user
                2026-12-29), above the hero: two stacked cards side by side
                from sm (user 2026-12-30), one under the other on a phone. */}
            <div className="grid gap-6 sm:grid-cols-2 lg:gap-8">
              {destacadas.map((p) => (
                <PublicacionApilada key={p.slug} publicacion={p} />
              ))}
            </div>
            {/* This year's days over the norm, opening /datos (2026-12-30),
                between the publications and the hero (2026-12-31). */}
            <DiasCard />
            {/* The hero (the before/after photo and "Trabajamos por una
                mejor calidad del aire.") is hidden since 2026-12-31; restore
                it from git (before this commit). The page keeps its h1 for
                screen readers and search. */}
          </div>
        </div>
      </div>
    </div>
  );
}
