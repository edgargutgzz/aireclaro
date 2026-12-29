import type { Metadata } from "next";
import JsonLd from "@/components/json-ld";
import { OG_BASE, SITE_DESCRIPTION, SITE_NAME, sectionCard } from "@/lib/metadata";
import { SITE_URL } from "@/lib/site";
import AirQualitySlider from "@/components/home/air-quality-slider";
import AirNowCard from "@/components/home/air-now-card";
import ReelCard from "@/components/home/reel-card";
import Link from "next/link";
import { publicaciones } from "@/app/publicaciones/data";
import { PublicacionCard } from "@/components/publicaciones/tarjetas";
import { getQualityInfo } from "@/lib/air-quality";
import LiveRefresh from "@/components/data/live-refresh";
import PurpleAirSensors from "@/components/data/purple-air-sensors";
import PurpleAirData from "@/components/data/purple-air-data";
import SimaSensors from "@/components/data/sima-sensors";
import SimaData from "@/components/data/sima-data";
import { fetchWithFallback } from "@/utils/fetch";
import { buildSelection, pickDefaultSensor } from "@/components/mapa/lib";
import type { Data, Sensor } from "@/components/mapa/types";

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
    // Ends like every page (pb-24 lg:pb-32 before the footer).
    <div className="flex min-h-below-header flex-col">
      <JsonLd data={websiteSchema} />
      <LiveRefresh />
      <div className="mx-auto w-full max-w-7xl px-6 pb-24 pt-8 lg:px-8 lg:pb-32">
        <div className={`grid grid-cols-1 gap-6 lg:items-stretch lg:gap-8 ${hasAir ? "lg:grid-cols-[5fr_7fr]" : ""}`}>
          {/* The air card's section is h-full; the wrapper div keeps it at
              its own height so it doesn't squeeze the Reel. */}
          <div className="flex flex-col gap-6 lg:gap-8">
            <div>
              <AirNowCard subject={airNow} />
            </div>
            <ReelCard />
          </div>
          <div className="flex flex-col gap-6 lg:gap-8">
            {/* The hero, toned down 2026-11-04: one white card, the photo
                bleeding to its edges (the card clips its corners), the title
                and paragraph under it. On desktop the photo takes the card's
                spare height. The paragraph is measured in ch. */}
            <div className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white">
              <AirQualitySlider />
              <div className="flex flex-col gap-5 px-5 py-6 sm:gap-4 sm:p-6 lg:p-8">
                <h1 className="text-2xl font-extrabold leading-[1.1] tracking-tight text-neutral-900 md:text-3xl">
                  Trabajamos por una mejor{" "}
                  <span className="text-[#226caf]">calidad del aire.</span>
                </h1>
                <p className="max-w-[60ch] text-base leading-relaxed text-neutral-700">
                  Somos una organización de la sociedad civil dedicada a generar
                  esfuerzos colaborativos y fundamento técnico para mejorar la calidad
                  del aire en la Zona Metropolitana de Monterrey.
                </p>
              </div>
            </div>
            {/* The two newest publications fill the space under the hero on
                desktop (2026-12-28); a phone already scrolls through enough.
                The columns stretch to one height and the covers take the
                spare height, so both columns end level (no blank under
                them, user 2026-12-28). */}
            <section aria-labelledby="home-publicaciones" className="hidden lg:flex lg:flex-1 lg:flex-col">
              <div className="mb-4 flex items-baseline justify-between">
                <h2 id="home-publicaciones" className="text-lg font-semibold text-neutral-900">Publicaciones recientes</h2>
                <Link href="/publicaciones" className="text-sm font-semibold text-[#226caf] hover:underline">Ver todas</Link>
              </div>
              <div className="grid flex-1 grid-cols-2 gap-6">
                {publicaciones.slice(0, 2).map((p) => (
                  <PublicacionCard key={p.slug} publicacion={p} fill />
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
