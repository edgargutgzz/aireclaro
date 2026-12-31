import Link from "next/link";
import { fetchChartData } from "@/components/datos/dias-insalubres";
import { MONTHS_ES, summarizeYear } from "@/lib/dias-insalubres-aggregate";
import {
  COLOR_INSALUBRE,
  COLOR_INSALUBRE_FILL_OPACITY,
  COLOR_INSUFICIENTE,
  COLOR_SALUDABLE,
  COLOR_SALUDABLE_FILL_OPACITY,
} from "@/lib/datos-colors";

// The homepage's card for /datos's first chart (2026-12-30, "Días sobre la
// norma en home" option 3): this year's PM2.5 total as the number, a day
// calendar by month (over the norm, within it, no data; the /datos
// colours). No sentence under it since 2026-12-31. The metro count, the
// same as /datos (a day counts if any station is over). The whole card
// opens the chart on /datos (#dias-sobre-la-norma).
export default async function DiasCard() {
  const data = (await fetchChartData()).pm25;
  if (data.length === 0) return null;
  const year = Math.max(...data.map((d) => d.ano));
  const { total } = summarizeYear(data, year);
  const byMonth = new Map(data.filter((d) => d.ano === year).map((d) => [d.mesNumero, d]));

  return (
    <div className="group relative flex flex-col rounded-2xl has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-stone-900/15">
      <div className="rounded-2xl border border-stone-200 bg-white p-6 transition-shadow group-hover:shadow-md">
        {/* The finding reads first, "93 días sobre la norma de salud" (the
            phrase 16px regular like the publication titles, "que encaje con
            home" option 2), then
            a line of context (user 2026-12-31, "la cifra primero" option 5).
            The phrase is the card's link, stretched over it, to the chart on
            /datos. */}
        {/* "PM2.5 · year" sits top right from sm, under the phrase on a
            phone (user 2026-12-31, to use the space). */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
        <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="text-[39px] font-extrabold leading-none tracking-tight sm:text-[56px]" style={{ color: COLOR_INSALUBRE }}>{total}</span>
          <Link href="/datos#dias-sobre-la-norma" className="text-base leading-snug text-neutral-800 focus-visible:outline-none after:absolute after:inset-0 after:z-20 after:content-['']">
            días sobre la norma de salud
          </Link>
        </p>
        <p className="shrink-0 text-sm text-neutral-500 sm:pt-1">PM2.5 · {year}</p>
        </div>
        {/* A calendar (2026-12-31, "Más versiones" option 5): one square
            per day, a column per month, two squares wide. Each month's days
            are counted, not dated: over the norm first, then within it,
            then no data; months still to come stay blank. */}
        <div aria-hidden="true" className="mt-6 flex gap-1.5">
          {MONTHS_ES.map((mes, i) => {
            const row = byMonth.get(i + 1);
            const days = new Date(Date.UTC(year, i + 1, 0)).getUTCDate();
            return (
              // Columns stretch to the longest month, so the month letters
              // share one line whatever the month's length.
              <div key={mes} className="flex flex-1 flex-col items-center justify-between gap-3">
                <div className="grid w-full grid-cols-2 gap-[2px]">
                  {Array.from({ length: days }, (_, k) => (
                    <span
                      key={k}
                      className="aspect-square rounded-[1px]"
                      style={
                        !row
                          ? { backgroundColor: "#f5f5f4" }
                          : k < row.diasInsalubres
                            ? { backgroundColor: COLOR_INSALUBRE, opacity: COLOR_INSALUBRE_FILL_OPACITY }
                            : k < row.diasTotales
                              ? { backgroundColor: COLOR_SALUDABLE, opacity: COLOR_SALUDABLE_FILL_OPACITY }
                              : { backgroundColor: COLOR_INSUFICIENTE }
                      }
                    />
                  ))}
                </div>
                {/* Three letters from sm; a phone's column (about 21px) only fits
                    the initial (2026-12-31, "Ene" overflowed it). */}
                <span className="text-xs leading-none text-neutral-500">
                  <span className="sm:hidden">{mes.slice(0, 1)}</span>
                  <span className="hidden sm:inline">{mes}</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
