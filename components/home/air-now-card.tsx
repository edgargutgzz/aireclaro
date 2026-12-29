"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronRight, MapPin, UsersRound } from "lucide-react";
import { getQualityInfo, type QualityInfo } from "@/lib/air-quality";
import { AirNowHeader, RecRow, groupByAdvice } from "@/components/mapa/station-card";
import { toFreshness } from "@/components/mapa/lib";
import { ScaleBar } from "@/components/mapa/air-quality-legend";
import type { SelectedSensor } from "@/components/mapa/types";

// The homepage's live card, left of the banner (2026-12-27; it sat above the
// hero in two cards from 2026-11-03). One card, in order of importance: the
// air right now (the map sidebar's level card, AirNowHeader, flush inside;
// same station rule, pickDefaultSensor), then the health advice (Población
// general and the sensitive groups, all shown, the official text as on the
// map). The level opens the map. `subject` is null when no reading is
// live anywhere: the card is hidden rather than shown empty (page.tsx then
// gives the banner the full width).
export default function AirNowCard({ subject }: { subject: SelectedSensor | null }) {
  // The reading's age needs the visitor's clock: null until mounted, then
  // re-read every minute, as on the map.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = window.setInterval(tick, 60_000);
    return () => window.clearInterval(id);
  }, []);

  if (!subject) return null;
  const quality = getQualityInfo(subject.pm25);
  if (!quality) return null;
  const freshness = toFreshness(subject, null, now);

  return (
    // Two cards (2026-12-27, "Tarjetas separadas" option A): the level with
    // the map's scale, then the advice. Each keeps its own height; white
    // space below them beside the banner is fine (2026-12-28). The advice
    // card is stacked under the level card: full width, light stone, its
    // top tucked beneath (2026-12-28, "Conectar las tarjetas" option 7).
    <section aria-label="Calidad del aire ahora" className="flex h-full flex-col">
      <div className="relative z-10 overflow-hidden rounded-2xl border border-stone-200 bg-white">
        {/* The level opens the map (2026-11-03): the reading leads to where
            it comes from. */}
        <Link
          href="/calidad-del-aire"
          className="block transition-[filter] hover:brightness-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-stone-900/15"
        >
          <AirNowHeader subject={subject} freshness={freshness} stretch flush place="Zona Metropolitana de Monterrey" />
          <span className="sr-only">Ver el mapa</span>
        </Link>
        {/* The map's scale, its dot on the level. */}
        <div className="px-6 pb-5 pt-6">
          <ScaleBar labels="ends" current={subject.pm25} />
        </div>
      </div>
      {/* Población general and the sensitive groups. */}
      <div className="relative z-[5] -mt-3 overflow-hidden rounded-b-2xl border border-t-0 border-stone-200 bg-stone-50 pt-3">
        <RecRow icons={[UsersRound]} who="Población general" advice={quality.generalRec} full={quality.generalFull} info={quality} lead />
        <SensitiveGroups info={quality} />
      </div>
      {/* The link to the map, a third tier tucked under the advice the same
          way, one shade darker (2026-12-29). */}
      <Link
        href="/calidad-del-aire"
        className="-mt-3 flex items-center gap-2.5 rounded-b-2xl border border-t-0 border-stone-200 bg-stone-100 px-6 pb-3.5 pt-[26px] text-[15px] font-semibold text-neutral-900 transition-colors hover:bg-stone-200/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-stone-900/15"
      >
        <MapPin aria-hidden="true" className="h-[18px] w-[18px] flex-shrink-0 text-[#226caf]" />
        <span className="min-w-0 flex-1">Ver el mapa por estación</span>
        <ChevronRight aria-hidden="true" className="h-4 w-4 flex-shrink-0 text-neutral-400" />
      </Link>
    </section>
  );
}

// The sensitive groups behind one tap (2026-12-27: only Población general
// shows at first); open, one row per distinct advice (groupByAdvice), as the
// map sidebar lists them.
function SensitiveGroups({ info }: { info: QualityInfo }) {
  const [open, setOpen] = useState(false);
  const bodyId = `home-grupos-${useId().replace(/:/g, "")}`;
  const blocks = groupByAdvice(info);

  return (
    <div className="border-t border-stone-100">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={bodyId}
        className="flex w-full items-center gap-3.5 px-[18px] py-3 text-left transition-colors hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-stone-900/15"
      >
        <span aria-hidden="true" className="flex">
          {blocks.flatMap((b) => b.groups).map((g, i) => (
            <span
              key={g.key}
              className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-white ${i > 0 ? "-ml-2" : ""}`}
              style={{ backgroundColor: `color-mix(in srgb, ${info.color} 14%, white)`, color: info.textColor }}
            >
              <g.icon className="h-3.5 w-3.5" />
            </span>
          ))}
        </span>
        <span className="min-w-0 flex-1 text-sm font-semibold text-neutral-900">Grupos sensibles</span>
        <ChevronDown aria-hidden="true" className={`h-4 w-4 flex-shrink-0 text-neutral-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      <ul id={bodyId} hidden={!open}>
        {blocks.map(({ advice, groups, full }) => (
          <li key={advice} className="border-t border-stone-100">
            <RecRow icons={groups.map((g) => g.icon)} who={groups.map((g) => g.label)} advice={advice} info={info} full={full} />
          </li>
        ))}
      </ul>
    </div>
  );
}
