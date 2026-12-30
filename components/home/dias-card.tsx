import Link from "next/link";
import { fetchChartData } from "@/components/datos/dias-insalubres";
import { MONTHS_ES, MONTHS_ES_FULL, summarizeYear } from "@/lib/dias-insalubres-aggregate";
import {
  COLOR_INSALUBRE,
  COLOR_INSALUBRE_FILL_OPACITY,
  COLOR_INSUFICIENTE,
  COLOR_SALUDABLE,
  COLOR_SALUDABLE_FILL_OPACITY,
} from "@/lib/datos-colors";

// The homepage's card for /datos's first chart (2026-12-30, "Días sobre la
// norma en home" option 3): this year's PM2.5 total as the number, a small
// bar per month (over the norm, within it, no data; the /datos colours),
// and one sentence saying what's counted. The metro count, the same as
// /datos (a day counts if any station is over). The whole card opens
// /datos. Stacked like the other home cards: white over a stone-50 tier.
export default async function DiasCard() {
  const data = (await fetchChartData()).pm25;
  if (data.length === 0) return null;
  const year = Math.max(...data.map((d) => d.ano));
  const { total, totalDays } = summarizeYear(data, year);
  const byMonth = new Map(data.filter((d) => d.ano === year).map((d) => [d.mesNumero, d]));
  const lastMonth = Math.max(...byMonth.keys());

  return (
    <div className="group relative flex flex-col rounded-2xl has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-stone-900/15">
      <div className="relative z-10 rounded-2xl border border-stone-200 bg-white p-6">
        <p className="text-xs font-semibold uppercase leading-none tracking-wide text-neutral-500">
          {/* On a narrow phone it wraps before "PM2.5", never leaving the
              year alone. */}
          Días sobre la norma de salud · <span className="whitespace-nowrap">PM2.5 · {year}</span>
        </p>
        <p className="mt-4 text-[39px] font-extrabold leading-none tracking-tight sm:text-[56px]">
          <span style={{ color: COLOR_INSALUBRE }}>{total}</span>
          <span className="ml-2 text-base font-normal tracking-normal text-neutral-500">de {totalDays} días con datos</span>
        </p>
        {/* Each month's bar is its share of days (over, within, no data);
            months still to come stay blank. */}
        <div aria-hidden="true" className="mt-6 flex h-[120px] items-end gap-1.5">
          {MONTHS_ES.map((mes, i) => {
            const row = byMonth.get(i + 1);
            const days = new Date(Date.UTC(year, i + 1, 0)).getUTCDate();
            return (
              <div key={mes} className="flex h-full flex-1 flex-col items-center gap-1.5">
                <div className="flex w-full flex-1 flex-col overflow-hidden rounded-[3px]">
                  {row ? (
                    <>
                      <div style={{ flex: Math.max(0, days - row.diasTotales), backgroundColor: COLOR_INSUFICIENTE }} />
                      <div style={{ flex: row.diasTotales - row.diasInsalubres, backgroundColor: COLOR_SALUDABLE, opacity: COLOR_SALUDABLE_FILL_OPACITY }} />
                      <div style={{ flex: row.diasInsalubres, backgroundColor: COLOR_INSALUBRE, opacity: COLOR_INSALUBRE_FILL_OPACITY }} />
                    </>
                  ) : (
                    <div className="flex-1 bg-stone-100" />
                  )}
                </div>
                <span className="text-xs leading-none text-neutral-500">{mes.slice(0, 1)}</span>
              </div>
            );
          })}
        </div>
      </div>
      <div className="-mt-3 rounded-b-2xl border border-t-0 border-stone-200 bg-stone-50 px-6 pb-4 pt-7">
        <p className="text-base leading-relaxed text-neutral-700 group-hover:text-neutral-500">
          <Link href="/datos" className="focus-visible:outline-none after:absolute after:inset-0 after:z-20 after:content-['']">
            Días en que al menos una estación superó el límite diario, de enero a {MONTHS_ES_FULL[lastMonth - 1].toLowerCase()}.
          </Link>
        </p>
      </div>
    </div>
  );
}
