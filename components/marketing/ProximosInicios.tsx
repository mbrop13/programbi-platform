import Link from "next/link";
import { ArrowRight, Calendar } from "lucide-react";
import type { UpcomingStartItem } from "@/lib/data/course-schedules";
import { ISO_CHILE } from "@/config/paises";
import { etiquetaHoraLocal, horarioLocal } from "@/lib/paises/horarios";
import { rutaLocal } from "@/lib/paises/rutas";

export default function ProximosInicios({
  items,
  pais,
}: {
  items: UpcomingStartItem[];
  pais: string;
}) {
  if (items.length === 0) return null;

  const horario = horarioLocal(pais);
  const subtitulo =
    pais === ISO_CHILE
      ? "Clases en vivo por Zoom, de 19:30 a 21:30, hora de Chile."
      : `Clases en vivo por Zoom, de ${horario.inicio} a ${horario.fin}, ${etiquetaHoraLocal(pais)}.`;

  return (
    <section
      id="proximos-inicios"
      aria-labelledby="proximos-inicios-titulo"
      className="border-t border-line bg-canvas px-4 py-12 sm:px-6 lg:px-8 lg:py-16"
    >
      <div className="mx-auto max-w-[1400px]">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="proximos-inicios-titulo"
              className="text-2xl font-bold tracking-tight text-ink sm:text-3xl"
            >
              Próximos inicios
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-mute sm:text-base">
              {subtitulo}
            </p>
          </div>
          <Link
            href={rutaLocal(pais, "/cursos")}
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-ink no-underline hover:text-mute"
          >
            Ver catálogo
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        {/* Escritorio y tablet: tabla limpia sin desplazamiento horizontal. */}
        <div className="mt-6 hidden overflow-hidden rounded-[22px] border border-line bg-paper sm:block">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="border-b border-line bg-wash/60 text-xs font-semibold text-mute">
              <tr>
                <th scope="col" className="px-5 py-3.5">Curso</th>
                <th scope="col" className="px-5 py-3.5">Parte</th>
                <th scope="col" className="px-5 py-3.5">Días</th>
                <th scope="col" className="w-12 px-5 py-3.5 text-right">
                  <span className="sr-only">Ver curso</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {items.map((item) => {
                const href = rutaLocal(pais, item.href);
                return (
                  <tr
                    key={item.key}
                    className="group transition-colors hover:bg-wash/50"
                  >
                    <td className="px-5 py-4 font-semibold text-ink">
                      <Link
                        href={href}
                        className="block text-ink no-underline group-hover:underline group-hover:underline-offset-4"
                      >
                        {item.courseLabel}
                      </Link>
                    </td>
                    <td className="px-5 py-4 text-ink tabular-nums">
                      <Link href={href} className="block text-ink no-underline">
                        {item.parte}
                      </Link>
                    </td>
                    <td className="px-5 py-4 text-mute">
                      <Link href={href} className="block text-mute no-underline">
                        {item.dias}
                      </Link>
                    </td>
                    <td className="px-5 py-4 text-right text-mute">
                      <Link
                        href={href}
                        aria-label={`Ver ${item.courseLabel}`}
                        className="inline-flex items-center justify-end text-ink no-underline"
                      >
                        <ArrowRight size={15} aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Teléfono: tarjetas apiladas sin desplazamiento lateral. */}
        <ul className="mt-5 space-y-2.5 sm:hidden">
          {items.map((item) => {
            const href = rutaLocal(pais, item.href);
            return (
              <li key={item.key}>
                <Link
                  href={href}
                  className="flex items-start justify-between gap-3 rounded-2xl border border-line bg-paper p-4 no-underline transition-colors active:bg-wash"
                >
                  <div className="min-w-0">
                    <p className="text-[15px] font-semibold leading-snug text-ink">
                      {item.courseLabel}
                    </p>
                    <p className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-ink tabular-nums">
                      <Calendar size={14} className="shrink-0 text-mute" aria-hidden="true" />
                      <span>{item.parte}</span>
                    </p>
                    <p className="mt-0.5 text-xs text-mute">{item.dias}</p>
                  </div>
                  <ArrowRight
                    size={16}
                    className="mt-1 shrink-0 text-mute"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
