import ChartCard from "@/components/datos/chart-card";

// The foot of /datos: everything about the data in one card, in three groups
// (what we measure, where the data comes from, how each chart is calculated)
// plus the norm's limits. Replaced the header's four tabs (Datos oficiales,
// Metodología, Contaminantes, Impacto en salud) on 2026-12-11; the header
// keeps a link down here (#sobre-los-datos). Each chart's own "Cómo se
// calcula" stays on its card. The rules behind each sentence are in
// docs/sima-data-pipeline.md.

const LINK = "font-medium text-neutral-700 underline underline-offset-2 hover:text-neutral-900";

const GRUPOS: { titulo: string; bloques: { titulo: string; texto: React.ReactNode }[] }[] = [
  {
    titulo: "Qué medimos",
    bloques: [
      {
        titulo: "Contaminantes",
        texto: (
          <>
            PM2.5 y PM10 son partículas en suspensión en el aire, de hasta 2.5 y 10 micrómetros de diámetro
            respectivamente (las PM2.5, unas 30 veces más delgadas que un cabello humano).
          </>
        ),
      },
      {
        titulo: "Impacto en salud",
        texto: (
          <>
            La exposición a PM2.5 y PM10 es dañina para la salud. A corto plazo, irritan ojos, nariz y garganta y
            agravan el asma; a largo plazo, se asocian con enfermedades cardiovasculares y respiratorias, y con una
            menor esperanza de vida. Para entender mejor cómo nos afecta, consulta la{" "}
            <a href="/infografias/infografia_salud.pdf" target="_blank" rel="noopener noreferrer" className={LINK}>
              infografía
            </a>
            .
          </>
        ),
      },
    ],
  },
  {
    titulo: "De dónde vienen",
    bloques: [
      {
        titulo: "Fuente",
        texto: (
          <>
            Mediciones horarias de PM2.5 y PM10 de las 15 estaciones del{" "}
            <a href="http://aire.nl.gob.mx" target="_blank" rel="noopener noreferrer" className={LINK}>
              SIMA
            </a>{" "}
            en la Zona Metropolitana de Monterrey, publicadas por{" "}
            <a href="https://sinaica.inecc.gob.mx" target="_blank" rel="noopener noreferrer" className={LINK}>
              SINAICA (INECC)
            </a>
            . Se actualizan el día 1 de cada mes con el mes anterior.
          </>
        ),
      },
      {
        titulo: "Día con datos",
        texto: (
          <>
            Una hora cuenta si SINAICA la marca como válida y su valor no es negativo. Una estación tiene datos un
            día si registró al menos 18 de las 24 horas (75%). Esta regla aplica a las tres gráficas.
          </>
        ),
      },
      {
        titulo: "Limitaciones",
        texto: <>Los días sin datos no se estiman ni se rellenan. Las mediciones se publican tal como llegan de SINAICA.</>,
      },
    ],
  },
  {
    titulo: "Cómo se calcula",
    bloques: [
      {
        titulo: "Promedio diario",
        texto: (
          <>
            Promedio exacto de las horas válidas, redondeado al entero por su primer decimal: de 0 a 4 se queda, de
            5 a 9 sube. Por ejemplo, 38.4 queda en 38 y 38.5 sube a 39.
          </>
        ),
      },
      {
        titulo: "Días sobre la norma",
        texto: (
          <>
            Un día está sobre la norma si el promedio diario de al menos una estación supera el límite de 24 horas
            vigente ese día. Igual al límite cuenta como dentro. Un día sin ninguna estación con datos se cuenta como
            sin datos. La vista Comparar usa el límite actual en todos los años.
          </>
        ),
      },
      {
        titulo: "Promedio anual",
        texto: (
          <>
            Promedio de todos los días con datos del año, redondeado al entero. Se muestra solo para años completos y
            si al menos 3 de los 4 trimestres tienen datos en el 75% de sus días.
          </>
        ),
      },
    ],
  },
];

const LIMITES = [
  { contaminante: "PM2.5", antes: "33", desde: "25", anual: "10" },
  { contaminante: "PM10", antes: "60", desde: "50", anual: "28 en 2025, 20 desde 2026" },
];

export default function SobreLosDatos() {
  return (
    <ChartCard title="Sobre los datos">
      <div className="px-5 py-5">
        <div className="grid gap-8 md:grid-cols-3">
          {GRUPOS.map((g) => (
            <div key={g.titulo}>
              <h4 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">{g.titulo}</h4>
              <div className="mt-3 space-y-4">
                {g.bloques.map((b) => (
                  <section key={b.titulo}>
                    <h5 className="text-sm font-semibold text-neutral-800">{b.titulo}</h5>
                    <p className="mt-1 text-sm leading-relaxed text-neutral-600">{b.texto}</p>
                  </section>
                ))}
              </div>
            </div>
          ))}
        </div>

        <section className="mt-8">
          <h5 className="text-sm font-semibold text-neutral-800">
            Límites de la norma{" "}
            <a
              href="https://www.dof.gob.mx/nota_detalle.php?codigo=5633855&fecha=27/10/2021"
              target="_blank"
              rel="noopener noreferrer"
              className={LINK}
            >
              NOM-025-SSA1-2021
            </a>{" "}
            (µg/m³)
          </h5>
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
