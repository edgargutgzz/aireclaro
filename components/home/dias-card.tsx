import Link from "next/link";
import { ArrowRight } from "lucide-react";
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
  const { total, totalDays } = summarizeYear(data, year);
  const byMonth = new Map(data.filter((d) => d.ano === year).map((d) => [d.mesNumero, d]));

  return (
    <div className="group relative flex flex-col rounded-2xl has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-stone-900/15">
      <div className="rounded-2xl border border-stone-200 bg-white p-6 transition-shadow group-hover:shadow-md">
        <p className="text-xs font-semibold uppercase leading-none tracking-wide text-neutral-500">
          {/* On a narrow phone it wraps before "PM2.5", never leaving the
              year alone. */}
          Días sobre la norma de salud · <span className="whitespace-nowrap">PM2.5 · {year}</span>
        </p>
        <p className="mt-4 text-[39px] font-extrabold leading-none tracking-tight sm:text-[56px]">
          <span style={{ color: COLOR_INSALUBRE }}>{total}</span>
          <span className="ml-2 text-base font-normal tracking-normal text-neutral-500">de {totalDays} días</span>
        </p>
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
              <div key={mes} className="flex flex-1 flex-col items-center justify-between gap-1.5">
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
        {/* Says where the click goes (2026-12-31): this chart on /datos,
            not the page in general. Stretched over the whole card; the
            /proyectos links' arrow style. */}
        <p className="mt-5">
          <Link
            href="/datos#dias-sobre-la-norma"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-800 underline-offset-4 focus-visible:outline-none group-hover:underline after:absolute after:inset-0 after:z-20 after:content-['']"
          >
            Ver la gráfica completa en Datos
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </p>
      </div>
    </div>
  );
}
