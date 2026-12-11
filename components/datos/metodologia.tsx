import ChartCard from "@/components/datos/chart-card";

// The /datos methodology: every rule needed to rebuild the page's numbers
// from the CSV download, as short text (reference page best practice: scan,
// don't illustrate). Each block has its own anchor so a chart's "Cómo se
// calcula" tab and outside reports can link straight to its rule. The
// mechanics behind each sentence are in docs/sima-data-pipeline.md.

const LINK = "font-medium text-neutral-700 underline underline-offset-2 hover:text-neutral-900";

const BLOQUES: { id: string; titulo: string; texto: React.ReactNode }[] = [
  {
    id: "metodologia-fuente",
    titulo: "Fuente",
    texto: (
      <>
        Mediciones horarias de PM2.5 y PM10 de las 15 estaciones del SIMA en la Zona Metropolitana de
        Monterrey, publicadas por{" "}
        <a href="https://sinaica.inecc.gob.mx" target="_blank" rel="noopener noreferrer" className={LINK}>
          SINAICA (INECC)
        </a>
        . Se actualizan el día 1 de cada mes con el mes anterior.
      </>
    ),
  },
  {
    id: "metodologia-dia-con-datos",
    titulo: "Día con datos",
    texto: (
      <>
        Una hora cuenta si SINAICA la marca como válida y su valor no es negativo. Una estación tiene datos un día si registró al menos
        18 de las 24 horas (75%). Esta regla aplica a las tres gráficas.
      </>
    ),
  },
  {
    id: "metodologia-promedio-diario",
    titulo: "Promedio diario",
    texto: (
      <>
        Promedio exacto de las horas válidas, redondeado al entero por su primer decimal: de 0 a 4 se queda,
        de 5 a 9 sube. Por ejemplo, 38.4 queda en 38 y 38.5 sube a 39.
      </>
    ),
  },
  {
    id: "metodologia-dias-sobre-la-norma",
    titulo: "Días sobre la norma",
    texto: (
      <>
        Un día está sobre la norma si el promedio diario de al menos una estación supera el límite de 24 horas
        vigente ese día. Igual al límite cuenta como dentro. Un día sin ninguna estación con datos se cuenta
        como sin datos. La vista Comparar usa el límite actual en todos los años.
      </>
    ),
  },
  {
    id: "metodologia-promedio-anual",
    titulo: "Promedio anual",
    texto: (
      <>
        Promedio de todos los días con datos del año, redondeado al entero. Se muestra solo para años completos
        y si al menos 3 de los 4 trimestres tienen datos en el 75% de sus días.
      </>
    ),
  },
  {
    id: "metodologia-limitaciones",
    titulo: "Limitaciones",
    texto: <>Los días sin datos no se estiman ni se rellenan. Las mediciones se publican tal como llegan de SINAICA.</>,
  },
];

const LIMITES = [
  { contaminante: "PM2.5", antes: "33", desde: "25", anual: "10" },
  { contaminante: "PM10", antes: "60", desde: "50", anual: "28 en 2025, 20 desde 2026" },
];

export default function Metodologia() {
  return (
    <ChartCard
      title="Metodología"
      subtitle={
        <>
          Cómo se calculan las gráficas de esta página, según la{" "}
          <a
            href="https://www.dof.gob.mx/nota_detalle.php?codigo=5633855&fecha=27/10/2021"
            target="_blank"
            rel="noopener noreferrer"
            className={LINK}
          >
            NOM-025-SSA1-2021
          </a>
          .
        </>
      }
    >
      <div className="px-5 py-5">
        <div className="grid gap-x-10 gap-y-6 md:grid-cols-2">
          {BLOQUES.map((b) => (
            <section key={b.id} id={b.id} className="scroll-mt-6">
              <h4 className="text-sm font-semibold text-neutral-800">{b.titulo}</h4>
              <p className="mt-1 text-sm leading-relaxed text-neutral-600">{b.texto}</p>
            </section>
          ))}
        </div>

        <section id="metodologia-limites" className="mt-8 scroll-mt-6">
          <h4 className="text-sm font-semibold text-neutral-800">Límites de la norma (µg/m³)</h4>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm tabular-nums">
              <thead>
                <tr className="border-b border-stone-200 text-xs text-neutral-500">
                  <th className="py-2 pr-4 font-medium">Contaminante</th>
                  <th className="py-2 pr-4 font-medium">24 horas, hasta el 26 dic 2025</th>
                  <th className="py-2 pr-4 font-medium">24 horas, desde el 27 dic 2025</th>
                  <th className="py-2 font-medium">Anual</th>
                </tr>
              </thead>
              <tbody className="text-neutral-700">
                {LIMITES.map((l) => (
                  <tr key={l.contaminante} className="border-b border-stone-100 last:border-0">
                    <td className="py-2 pr-4 font-medium">{l.contaminante}</td>
                    <td className="py-2 pr-4">{l.antes}</td>
                    <td className="py-2 pr-4">{l.desde}</td>
                    <td className="py-2">{l.anual}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </ChartCard>
  );
}
