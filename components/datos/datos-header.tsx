"use client";

import { ArrowDown, BookOpen, Info } from "lucide-react";

// The dashboard's top panel: title and the data's period/cadence, then one
// link along its foot down to the "Sobre los datos" card at the end of the
// page (components/datos/sobre-los-datos.tsx), which replaced the four
// "about the data" tabs on 2026-12-11.
export default function DatosHeader({ periodo }: { periodo: { corto: string; largo: string } | null }) {

  return (
    <>
      {/* Temporary notice for the Nov 12 2026 SIMA -> SINAICA gap. Remove
          once November is reloaded with ?month=2026-11. */}
      <div className="mb-3 flex gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3 text-sm leading-relaxed text-neutral-700">
        <Info className="mt-[3px] h-4 w-4 flex-shrink-0 text-neutral-500" aria-hidden />
        <p>
          Desde el 12 de noviembre,{" "}
          <a
            href="https://sinaica.inecc.gob.mx"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-neutral-800 underline underline-offset-4 hover:text-neutral-950"
          >
            SINAICA
          </a>{" "}
          no ha publicado los datos de las estaciones de SIMA. Actualizaremos noviembre y diciembre en cuanto estén disponibles.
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
      {/* Link down to the "Sobre los datos" card, below a hairline at the card's foot. */}
      <div className="border-t border-stone-100 px-5">
        <a
          href="#sobre-los-datos"
          className="inline-flex items-center gap-1.5 py-3 text-sm font-medium text-neutral-500 transition-colors hover:text-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/15"
        >
          <BookOpen className="h-4 w-4" aria-hidden />
          Sobre los datos
          <ArrowDown className="h-3.5 w-3.5" aria-hidden />
        </a>
      </div>
    </header>
    </>
  );
}
