"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, UsersRound } from "lucide-react";
import { getQualityInfo, type QualityInfo } from "@/lib/air-quality";
import { AirNowHeader, RecRow, groupByAdvice } from "@/components/mapa/station-card";
import { toFreshness } from "@/components/mapa/lib";
import type { SelectedSensor } from "@/components/mapa/types";

// The homepage's live card, left of the banner (2026-12-27; it sat above the
// hero in two cards from 2026-11-03). One card, in order of importance: the
// air right now (the map sidebar's level card, AirNowHeader, flush inside;
// same station rule, pickDefaultSensor), then the health advice (Población
// general shown, the sensitive groups one tap away, the official text as on
// the map). The level opens the map. `subject` is null when no reading is
// live anywhere: the card is hidden rather than shown empty (page.tsx then
// gives the banner the full width).
export default function AirNowCard({ subject }: { subject: SelectedSensor | null }) {
  // The reading's age needs the visitor's clock: null until mounted, then
  // re-read every minute, as on the map.
  const [now, setNow] = useState<number | null>(null);
  const [groupsOpen, setGroupsOpen] = useState(false);
  // Whether anything in the card is open (the sensitive groups or a "Ver más"
  // norm box): read off the card's own aria-expanded buttons, so every toggle
  // inside counts without threading state through RecRow.
  const cardRef = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const read = () => setExpanded(el.querySelector('[aria-expanded="true"]') !== null);
    const mo = new MutationObserver(read);
    mo.observe(el, { subtree: true, attributes: true, attributeFilter: ["aria-expanded"] });
    return () => mo.disconnect();
  }, []);
  // The level block's height at rest (stretched to the banner's height on
  // desktop), held while something below it is open, so the level doesn't
  // shrink back when the card grows.
  const levelRef = useRef<HTMLAnchorElement>(null);
  const [levelHeight, setLevelHeight] = useState<number | null>(null);
  useEffect(() => {
    const el = levelRef.current;
    if (!el || expanded) return;
    const ro = new ResizeObserver(() => setLevelHeight(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, [expanded]);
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
      <div ref={cardRef} className="flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white">
        {/* The level opens the map (2026-11-03): the reading leads to where
            it comes from. It takes the card's spare height on desktop. */}
        <Link
          ref={levelRef}
          href="/calidad-del-aire"
          style={expanded && levelHeight ? { minHeight: levelHeight } : undefined}
          className="block flex-1 transition-[filter] hover:brightness-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-stone-900/15"
        >
          <AirNowHeader subject={subject} freshness={freshness} stretch flush place="Zona Metropolitana de Monterrey" />
          <span className="sr-only">Ver el mapa</span>
        </Link>
        <RecRow icons={[UsersRound]} who="Población general" advice={quality.generalRec} full={quality.generalFull} info={quality} lead />
        <SensitiveGroups info={quality} open={groupsOpen} onToggle={() => setGroupsOpen((v) => !v)} />
      </div>
    </section>
  );
}

// The sensitive groups behind a row in the same card: their icons overlapped
// in the level-tinted discs, the label, a chevron. Open, one row per distinct
// advice (groupByAdvice), exactly as the map sidebar lists them.
function SensitiveGroups({ info, open, onToggle }: { info: QualityInfo; open: boolean; onToggle: () => void }) {
  const bodyId = `home-grupos-${useId().replace(/:/g, "")}`;
  const blocks = groupByAdvice(info);

  return (
    <div className="border-t border-stone-100">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={bodyId}
        className="flex w-full items-center gap-3.5 px-[18px] py-3 text-left transition-colors hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-stone-900/15"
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
