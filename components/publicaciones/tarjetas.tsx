import Image from "next/image";
import Link from "next/link";
import { formatDate, tipoLabel, type Publicacion } from "@/app/publicaciones/data";

// The ways a publication is listed: a card with its cover (a page's
// "Más de…"), a row with a thumbnail (the library's list) and a wide
// featured card. All read the same: the context line (type · outlet ·
// date), the title, and a column's author. Portraits are for the
// publication's own page only.

const FOCUS_RING = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900/15";

// Every item opens its page here (it carries the full text, or the summary
// and a button to the PDF or the outlet's site and "Compartir").
function ItemLink({ p, className, children }: { p: Publicacion; className: string; children: React.ReactNode }) {
  return (
    <Link href={`/publicaciones/${p.slug}`} className={className}>
      {children}
    </Link>
  );
}

export function PublicacionCard({ publicacion: p, priority = false }: { publicacion: Publicacion; priority?: boolean }) {
  return (
    <ItemLink
      p={p}
      className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white transition-shadow hover:shadow-md ${FOCUS_RING}`}
    >
      <Image
        src={p.image}
        alt=""
        width={640}
        height={360}
        sizes="(min-width: 1024px) 300px, (min-width: 640px) 33vw, 100vw"
        preload={priority}
        className={`aspect-video w-full object-cover ${p.tipo === "infografia" ? "object-top" : ""}`}
      />
      <div className="flex flex-1 flex-col p-4">
        <Contexto p={p} />
        <p className="mt-1.5 text-lg font-semibold leading-snug text-neutral-800 group-hover:text-neutral-600">{p.title}</p>
        {p.tipo === "columna" && <p className="mt-auto truncate pt-3 text-sm font-medium text-neutral-700">{p.author}</p>}
      </div>
    </ItemLink>
  );
}

// The context line every library row and featured card opens with: type
// (dark) · outlet · date (a column's full date, a document's year).
function Contexto({ p }: { p: Publicacion }) {
  const when = p.tipo === "columna" && p.date ? formatDate(p.date) : String(p.year);
  return (
    <p className="text-xs text-neutral-500">
      <span className="font-semibold text-neutral-700">{tipoLabel(p.tipo)}</span>
      {p.outlet && ` · ${p.outlet}`} · {when}
    </p>
  );
}

// A library row, text first and the photo to its right, the way opinion
// sections list their pieces: one context line, the same on every row
// (type · outlet · date), the title, and for a column its author. Summaries
// and a document's credits are on the item's page. The whole row is the link; sharing is on the
// item's page. A poster (an infographic) shows its top, where its title is.
export function PublicacionRow({ publicacion: p }: { publicacion: Publicacion }) {
  return (
    <ItemLink
      p={p}
      className={`flex items-start gap-4 px-4 py-4 transition-colors hover:bg-stone-100/70 sm:gap-5 sm:px-5 ${FOCUS_RING} focus-visible:ring-inset`}
    >
      <div className="min-w-0 flex-1">
        <Contexto p={p} />
        <p className="mt-1 text-base font-semibold leading-snug text-neutral-800 text-pretty sm:text-[17px]">{p.title}</p>
        {p.tipo === "columna" && <p className="mt-2 truncate text-sm font-medium text-neutral-700">{p.author}</p>}
      </div>
      <Image
        src={p.image}
        alt=""
        width={336}
        height={189}
        sizes="(min-width: 640px) 168px, 96px"
        className={`aspect-video w-24 shrink-0 rounded-lg object-cover sm:w-[168px] ${p.tipo === "infografia" ? "object-top" : ""}`}
      />
    </ItemLink>
  );
}

// A year range never breaks at its hyphen ("2025-" / "2026"): a
// non-breaking hyphen between digits.
const sinCorte = (title: string) => title.replace(/(\d)-(\d)/g, "$1\u2011$2");

// The wide horizontal card: photo first (two fifths), then a context line,
// the title and a summary. The title is the link, stretched over the whole
// card (an ::after layer). The library's featured items use it; it takes
// plain props so a non-publication can reuse it.
export function TarjetaHorizontal({
  href,
  image,
  imageClass = "",
  contexto,
  title,
  summary,
  pie,
  priority = false,
}: {
  href: string;
  image: string;
  imageClass?: string;
  contexto?: React.ReactNode;
  title: string;
  summary?: string;
  pie?: React.ReactNode;
  priority?: boolean;
}) {
  return (
    <div className="group relative grid overflow-hidden rounded-2xl border border-stone-200 bg-white transition-shadow hover:shadow-md has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-stone-900/15 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <Image
        src={image}
        alt=""
        width={640}
        height={360}
        sizes="(min-width: 1024px) 380px, (min-width: 640px) 40vw, 100vw"
        preload={priority}
        className={`aspect-video h-full w-full object-cover ${imageClass}`}
      />
      <div className="flex flex-col justify-center p-5 sm:p-6">
        {contexto}
        <p className={`${contexto ? "mt-1.5" : ""} text-xl font-semibold leading-snug text-neutral-800 group-hover:text-neutral-600 sm:text-2xl`}>
          <Link href={href} className="focus-visible:outline-none after:absolute after:inset-0 after:content-['']">
            {sinCorte(title)}
          </Link>
        </p>
        {summary && <p className="mt-3 text-sm leading-relaxed text-neutral-600">{summary}</p>}
        {pie}
      </div>
    </div>
  );
}

// A library's featured item: wider than the rows, its full summary showing.
// It reads like a row (the same context line, title, and a column's author
// last) so the library has one pattern. Sharing is on the item's page.
export function PublicacionDestacada({
  publicacion: p,
  priority = false,
}: {
  publicacion: Publicacion;
  priority?: boolean;
}) {
  return (
    <TarjetaHorizontal
      href={`/publicaciones/${p.slug}`}
      image={p.image}
      imageClass={p.tipo === "infografia" ? "object-top" : ""}
      contexto={<Contexto p={p} />}
      title={p.title}
      summary={p.summary}
      pie={p.tipo === "columna" ? <p className="mt-3 text-sm font-medium text-neutral-700">{p.author}</p> : undefined}
      priority={priority}
    />
  );
}

// The home page's card for a featured item (user 2026-12-30): the cover in
// its own rounded card over a stone-50 tier with the title, the same
// stacking as the air card's level and advice. The title 16px regular, gray
// 800, centered in the tier's height (2026-12-30, "Título de las
// publicaciones" option 6);
// the tier's top padding adds back the 12px overlap. Two side by side from sm.
// The title's link layer sits above the cover (z-20 over its z-10), so the
// whole card is clickable.
export function PublicacionApilada({ publicacion: p }: { publicacion: Publicacion }) {
  return (
    <div className="group relative flex flex-col rounded-2xl has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-stone-900/15">
      <div className="relative z-10 overflow-hidden rounded-2xl border border-stone-200 bg-white">
        <Image
          src={p.image}
          alt=""
          width={640}
          height={360}
          sizes="(min-width: 1024px) 340px, (min-width: 640px) 50vw, 100vw"
          className={`aspect-video w-full object-cover ${p.tipo === "infografia" ? "object-top" : ""}`}
        />
      </div>
      <div className="-mt-3 flex flex-1 items-center rounded-b-2xl border border-t-0 border-stone-200 bg-stone-50 px-5 pb-[18px] pt-[30px]">
        <p className="text-base leading-snug text-neutral-800 group-hover:text-neutral-500">
          <Link href={`/publicaciones/${p.slug}`} className="focus-visible:outline-none after:absolute after:inset-0 after:z-20 after:content-['']">
            {sinCorte(p.title)}
          </Link>
        </p>
      </div>
    </div>
  );
}
