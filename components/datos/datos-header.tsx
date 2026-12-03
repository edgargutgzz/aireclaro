"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { Info } from "lucide-react";
import { GENERAL_TABS } from "@/components/datos/datos-general-info";

// The dashboard's top panel: title and the data's period/cadence, then a tab
// bar along its foot for the "about the data" texts (source, methodology,
// pollutants, health). Plain text tabs, not pills, so they read as the
// page's reference navigation rather than more chart controls: the open one
// is darker and underlined, and its text opens right under the bar.
// Clicking the open tab closes it. Below lg the bar scrolls sideways; from lg it's a plain row (no scroller,
// which made hovers flicker before).
export default function DatosHeader({ periodo }: { periodo: { corto: string; largo: string } | null }) {
  const [abierta, setAbierta] = useState<string | null>(null);
  const panelId = useId();
  const tab = GENERAL_TABS.find((t) => t.id === abierta);

  return (
    <>
      {/* Temporary notice for the Nov 12 2026 SIMA -> SINAICA gap. Remove
          once November is reloaded with ?month=2026-11. */}
      <div className="mb-3 flex gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3 text-sm leading-relaxed text-neutral-700">
        <Info className="mt-[3px] h-4 w-4 flex-shrink-0 text-neutral-500" aria-hidden />
        <p>
          Los datos de esta sección vienen de{" "}
          <a
            href="https://sinaica.inecc.gob.mx"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-neutral-800 underline underline-offset-4 hover:text-neutral-950"
          >
            SINAICA
          </a>
          , que desde el 12 de noviembre no ha publicado los datos de las estaciones de SIMA. Las
          estaciones siguen midiendo (puedes verlas en el{" "}
          <Link
            href="/calidad-del-aire"
            className="font-medium text-neutral-800 underline underline-offset-4 hover:text-neutral-950"
          >
            mapa en tiempo real
          </Link>
          ); actualizaremos noviembre y diciembre en cuanto estén disponibles.
        </p>
      </div>
    <header className="mb-6 overflow-hidden rounded-2xl border border-stone-200 bg-white">
      {/* Title on the left, the two facts as label-over-value stats on the
          right (from lg; stacked under the title before). */}
      <div className="flex flex-col gap-3 px-5 pb-4 pt-4 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
        <h1 className="text-xl font-semibold text-neutral-800">Calidad del Aire en la Zona Metropolitana de Monterrey</h1>
        <dl className="flex shrink-0 divide-x divide-stone-200">
          {[
            ...(periodo
              ? [
                  {
                    label: "Datos disponibles",
                    valor: (
                      <>
                        <span className="lg:hidden">{periodo.corto}</span>
                        <span className="hidden lg:inline">{periodo.largo}</span>
                      </>
                    ),
                  },
                ]
              : []),
            { label: "Actualización", valor: "Mensual" },
          ].map(({ label, valor }) => (
            <div key={label} className="px-5 first:pl-0 last:pr-0">
              <dt className="text-xs font-medium uppercase leading-none tracking-wide text-neutral-500">{label}</dt>
              <dd className="mt-1.5 whitespace-nowrap text-sm font-medium text-neutral-700">{valor}</dd>
            </div>
          ))}
        </dl>
      </div>
      {/* The "about the data" tabs, below a hairline at the card's foot. */}
      <nav
        aria-label="Sobre los datos"
        className="overflow-x-auto border-t border-stone-100 lg:overflow-visible"
      >
        <div className="flex w-max items-center gap-6 px-5">
          {GENERAL_TABS.map(({ id, label, icon: Icon }) => {
            const open = abierta === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setAbierta(open ? null : id)}
                aria-expanded={open}
                aria-controls={panelId}
                className={`flex items-center gap-1.5 whitespace-nowrap border-b-2 py-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/15 ${
                  open
                    ? "border-stone-800 text-neutral-900"
                    : "border-transparent text-neutral-500 hover:text-neutral-800"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden />
                {label}
              </button>
            );
          })}
        </div>
      </nav>
      {tab && (
        <div id={panelId} className="border-t border-stone-100 px-5 py-4">
          <div className="text-sm leading-relaxed text-neutral-600">{tab.body}</div>
        </div>
      )}
    </header>
    </>
  );
}
