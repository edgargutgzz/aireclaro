"use client";

import { useState } from "react";
import { ArrowDownToLine, BookOpen } from "lucide-react";
import { track } from "@vercel/analytics";
import { MONTHS_ES_FULL } from "@/lib/dias-insalubres-aggregate";
import type { InfoTab } from "@/components/datos/info-tabs";
import ChartCard from "@/components/datos/chart-card";
import SegmentedToggle from "@/components/datos/segmented-toggle";
import SelectMenu from "@/components/datos/select-menu";
import { DATA_CITATION, DATA_LICENSE } from "@/lib/metadata";

interface Estacion {
  sensorId: string;
  nombre: string;
}

type Parametro = "todos" | "PM2.5" | "PM10";

const FIRST_YEAR = 2025; // sima_mediciones_finales starts 2025-01-01

const PARAMETRO_OPTIONS: { value: Parametro; label: string }[] = [
  { value: "todos", label: "Ambos" },
  { value: "PM2.5", label: "PM2.5" },
  { value: "PM10", label: "PM10" },
];

// The CSV's columns, in file order, each with its type and a value from a
// real row (Guadalupe, 2026-01-12 03:00).
const COLUMNAS: { nombre: string; tipo: string; ejemplo: string; descripcion: string }[] = [
  { nombre: "fecha", tipo: "Fecha", ejemplo: "2026-01-12", descripcion: "Día de la medición." },
  { nombre: "hora", tipo: "Número", ejemplo: "3", descripcion: "Hora de la medición, de 0 a 23." },
  { nombre: "sensor_id", tipo: "Texto", ejemplo: "SE", descripcion: "Clave de la estación en SINAICA." },
  { nombre: "estacion", tipo: "Texto", ejemplo: "Guadalupe", descripcion: "Nombre de la estación." },
  { nombre: "parametro", tipo: "Texto", ejemplo: "PM2.5", descripcion: "Contaminante medido, PM2.5 o PM10." },
  { nombre: "valor", tipo: "Número", ejemplo: "4.09", descripcion: "Concentración en µg/m³. Vacío si la estación no reportó esa hora." },
  { nombre: "val", tipo: "Número", ejemplo: "1", descripcion: "Indicador de validez reportado por SINAICA." },
];

const LINK = "font-medium text-neutral-700 underline underline-offset-2 hover:text-neutral-900";

// The card header's Diccionario (the same button and panel as a chart's
// Cómo se calcula): a title and one line saying what it is, a plain table
// with one row per CSV column (the standard data-dictionary layout, no boxes),
// then source, license and citation at the same text size.
const DICCIONARIO: InfoTab = {
  id: "diccionario",
  label: "Diccionario",
  icon: BookOpen,
  body: (
    <div>
      <h4 className="font-semibold text-neutral-800">Diccionario de datos</h4>
      <p className="mt-0.5">Qué significa cada columna del archivo CSV que descargas.</p>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[560px] text-left">
          <thead>
            <tr className="border-b border-stone-200 text-xs text-neutral-500">
              <th className="py-2 pr-4 font-medium">Columna</th>
              <th className="py-2 pr-4 font-medium">Tipo</th>
              <th className="py-2 pr-4 font-medium">Ejemplo</th>
              <th className="py-2 font-medium">Descripción</th>
            </tr>
          </thead>
          <tbody>
            {COLUMNAS.map((c) => (
              <tr key={c.nombre} className="border-b border-stone-100 align-top last:border-0">
                <td className="whitespace-nowrap py-2 pr-4 font-mono text-[13px] font-medium text-neutral-800">
                  {c.nombre}
                </td>
                <td className="py-2 pr-4">
                  <span className="whitespace-nowrap rounded-md bg-stone-100 px-1.5 py-0.5 text-xs font-medium text-neutral-500">
                    {c.tipo}
                  </span>
                </td>
                <td className="whitespace-nowrap py-2 pr-4 font-mono text-[13px] text-neutral-500">{c.ejemplo}</td>
                <td className="py-2">{c.descripcion}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Fuente, Licencia and Cómo citar side by side (one column below md),
          each with a heading in the same format as the panel's "Diccionario
          de datos" title. */}
      <div className="mt-5 grid gap-4 border-t border-stone-200 pt-5 md:grid-cols-3 md:gap-6">
        <div>
          <h4 className="font-semibold text-neutral-800">Fuente</h4>
          <p className="mt-0.5">
            Estaciones del SIMA, obtenidas del{" "}
            <a href="https://sinaica.inecc.gob.mx" target="_blank" rel="noopener noreferrer" className={LINK}>
              Sistema Nacional de Información de la Calidad del Aire (SINAICA)
            </a>
            .
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-neutral-800">Licencia</h4>
          <p className="mt-0.5">
            Esta compilación se publica bajo{" "}
            <a href={DATA_LICENSE.deedUrl} target="_blank" rel="noopener noreferrer" className={LINK}>
              {DATA_LICENSE.name}
            </a>
            . Las mediciones son de SINAICA (INECC); al usarlas, cita a SINAICA como fuente original.
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-neutral-800">Cómo citar</h4>
          <p className="mt-0.5">{DATA_CITATION}</p>
        </div>
      </div>
    </div>
  ),
};

// The foot of /datos: the raw-data download, with its Diccionario in the card
// header (what the data is, its period and the shared "learn more" tabs live
// in the page header, components/datos/datos-header.tsx). The download is a
// few filters that build the URL of app/api/datos/sima-horario and a same-origin <a download>, so the browser
// saves the streamed CSV directly (same pattern as DownloadImageMenu).
export default function DescargaDatosCard({
  estaciones,
  ultimaFecha,
}: {
  estaciones: Estacion[];
  /** Latest month the monthly sync has published (YYYY-MM). */
  ultimaFecha: string;
}) {
  const ultimoAnio = Number(ultimaFecha.slice(0, 4));
  const ultimoMes = Number(ultimaFecha.slice(5, 7));
  const years = Array.from({ length: ultimoAnio - FIRST_YEAR + 1 }, (_, i) => FIRST_YEAR + i);
  // Same pill as the charts' YearToggle, plus "Todos" (every year, one file).
  const anioOptions: { value: string; label: string }[] = [
    ...years.map((y) => ({ value: String(y), label: String(y) })),
    { value: "todos", label: "Todos" },
  ];

  const [anio, setAnio] = useState("todos");
  const [parametro, setParametro] = useState<Parametro>("todos");
  const [estacion, setEstacion] = useState("todas");

  // v = the latest loaded date: when a sync adds days, the link changes, so
  // the CDN can't hand out an older cached file.
  const href = `/api/datos/sima-horario?${new URLSearchParams({
    anio,
    parametro,
    estacion,
    v: ultimaFecha.slice(0, 7),
  })}`;

  // Size hint: the row grid is complete (an empty hour is still a row), so
  // stations x pollutants x hours is the exact row count.
  const anioInicio = anio === "todos" ? FIRST_YEAR : Number(anio);
  const anioFin = anio === "todos" ? ultimoAnio : Number(anio);
  const mesFinal = anioFin === ultimoAnio ? ultimoMes : 12;
  const dias = (Date.UTC(anioFin, mesFinal, 1) - Date.UTC(anioInicio, 0, 1)) / 86_400_000;
  const filas =
    (estacion === "todas" ? estaciones.length : 1) * (parametro === "todos" ? 2 : 1) * dias * 24;
  const mes = (m: number) => MONTHS_ES_FULL[m - 1].toLowerCase();
  const periodo =
    anioInicio !== anioFin
      ? `${mes(1)} de ${anioInicio} a ${mes(mesFinal)} de ${anioFin}`
      : mesFinal === 12
        ? `todo ${anioFin}`
        : `${mes(1)} a ${mes(mesFinal)} de ${anioFin}`;

  return (
    <ChartCard
      title="Descargar datos"
      subtitle={`Mediciones horarias de PM2.5 y PM10 de las ${estaciones.length} estaciones del SIMA.`}
      infoTab={DICCIONARIO}
    >
      <div className="flex flex-col gap-5 px-5 py-5 lg:flex-row lg:flex-wrap lg:items-end">
        <Field label="Año">
          <SegmentedToggle options={anioOptions} value={anio} onChange={setAnio} ariaLabel="Año" />
        </Field>
        <Field label="Contaminante">
          <SegmentedToggle
            options={PARAMETRO_OPTIONS}
            value={parametro}
            onChange={setParametro}
            ariaLabel="Contaminante"
          />
        </Field>
        <Field label="Estación" htmlFor="descarga-estacion">
          <SelectMenu
            id="descarga-estacion"
            options={[
              { value: "todas", label: "Todas las estaciones" },
              ...estaciones.map((e) => ({ value: e.sensorId, label: e.nombre })),
            ]}
            value={estacion}
            onChange={setEstacion}
            className="w-64 max-w-full"
          />
        </Field>
        <div className="flex flex-col gap-2 lg:ml-auto lg:items-end">
          <a
            href={href}
            download
            onClick={() => track("descarga_csv", { anio, parametro, estacion })}
            className="flex h-10 w-fit items-center justify-center gap-1.5 rounded-xl bg-stone-800 px-4 text-sm font-medium text-white transition-colors hover:bg-stone-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/15"
          >
            <ArrowDownToLine className="h-4 w-4" aria-hidden />
            Descargar CSV
          </a>
          <p className="text-xs text-neutral-500">
            {filas.toLocaleString("es-MX")} mediciones, {periodo}
          </p>
        </div>
      </div>
    </ChartCard>
  );
}

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  /** Set for a native control (a real <label>); toggle groups carry their
   *  own aria-label instead. */
  htmlFor?: string;
  children: React.ReactNode;
}) {
  const labelClass = "text-xs font-medium text-neutral-500";
  return (
    <div className="flex flex-col gap-1.5">
      {htmlFor ? (
        <label htmlFor={htmlFor} className={labelClass}>
          {label}
        </label>
      ) : (
        <span className={labelClass}>{label}</span>
      )}
      <div className="w-fit max-w-full">{children}</div>
    </div>
  );
}
