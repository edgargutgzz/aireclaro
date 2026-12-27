"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { UsersRound } from "lucide-react";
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
    <section aria-label="Calidad del aire ahora" className="h-full">
      <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white">
        {/* The level opens the map (2026-11-03): the reading leads to where
            it comes from. It keeps its own height (2026-12-27, "demasiado
            color"); the advice below takes the card's spare height. */}
        <Link
          href="/calidad-del-aire"
          className="block transition-[filter] hover:brightness-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-stone-900/15"
        >
          <AirNowHeader subject={subject} freshness={freshness} stretch flush place="Zona Metropolitana de Monterrey" />
          <span className="sr-only">Ver el mapa</span>
        </Link>
        {/* The map's scale (2026-12-27), its dot on the level, then the
            advice; the card's spare height beside the banner is shared out
            evenly between them. */}
        <div className="flex flex-1 flex-col justify-evenly">
          <div className="px-6 pb-1 pt-5">
            <ScaleBar labels="ends" current={subject.pm25} />
          </div>
          <div>
          <RecRow icons={[UsersRound]} who="Población general" advice={quality.generalRec} full={quality.generalFull} info={quality} lead />
          <SensitiveGroups info={quality} />
          </div>
        </div>
      </div>
    </section>
  );
}

// The sensitive groups, listed open under Población general (2026-12-27,
// was a disclosure row): the card's height beside the banner goes to the
// advice instead of to the level's color. One row per distinct advice
// (groupByAdvice), exactly as the map sidebar lists them.
function SensitiveGroups({ info }: { info: QualityInfo }) {
  return (
    <ul aria-label="Grupos sensibles">
      {groupByAdvice(info).map(({ advice, groups, full }) => (
        <li key={advice} className="border-t border-stone-100">
          <RecRow icons={groups.map((g) => g.icon)} who={groups.map((g) => g.label)} advice={advice} info={info} full={full} />
        </li>
      ))}
    </ul>
  );
}
