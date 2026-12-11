import Link from "next/link";
import { Linkedin } from "lucide-react";
import CourseImage from "@/components/shared/CourseImage";
import { BOTON_SECUNDARIO, CONTENEDOR, EncabezadoSeccion } from "@/components/marketing/home/estilo";
import { mentors } from "@/lib/data/mentors";
import { LISTADO_PROFESORES_INDEXABLE } from "@/lib/seo/indexabilidad";

export default function Team() {
  return (
    <section className="cv-auto py-16 lg:py-24">
      <div className={CONTENEDOR}>
        <EncabezadoSeccion
          etiqueta="Profesores"
          titulo="Conoce a nuestro equipo"
          bajada="Aprende de profesionales que trabajan con datos en banca, retail y minería."
          accion={
            <Link href={LISTADO_PROFESORES_INDEXABLE ? "/profesores" : "/nosotros"} className={BOTON_SECUNDARIO}>
              Ver perfiles
            </Link>
          }
        />

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {mentors.map((mentor) => (
            <article
              key={mentor.name}
              className="flex flex-col rounded-[28px] bg-hc-card p-6"
            >
              {/* Foto junto al nombre; el perfil va debajo a todo el ancho para que no se corte en móvil. */}
              <div className="flex items-start gap-4">
                <div className="relative size-16 shrink-0 overflow-hidden rounded-2xl bg-wash sm:size-20">
                  {mentor.imageUrl ? (
                    <CourseImage
                      src={mentor.imageUrl}
                      alt={mentor.name}
                      fill
                      sizes="80px"
                      className="object-cover object-[center_18%]"
                    />
                  ) : null}
                </div>
                <div className="min-w-0 flex-1 pt-0.5">
                  <h3 className="text-[18px] leading-tight font-[540] tracking-[-0.015em] text-ink">
                    {mentor.name}
                  </h3>
                  <p className="mt-1 text-[13px] text-mute">{mentor.role}</p>
                  {mentor.isFounder ? (
                    <span className="mt-1.5 inline-block rounded-full bg-hc-bg px-2 py-0.5 text-[11px] font-medium text-mute">
                      Fundador
                    </span>
                  ) : null}
                </div>
                {mentor.linkedinUrl ? (
                  <a
                    href={mentor.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="-mt-2.5 -mr-2.5 grid size-11 shrink-0 place-items-center rounded-full text-mute transition-colors hover:bg-hc-bg hover:text-ink"
                    aria-label={`LinkedIn de ${mentor.name}`}
                  >
                    <Linkedin size={18} aria-hidden="true" />
                  </a>
                ) : null}
              </div>
              <ul className="mt-5 space-y-1.5 border-t border-hc-line pt-4 text-[13px] leading-snug text-ink/70">
                {mentor.credentials.slice(0, 3).map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
              <p className="mt-auto pt-3 text-xs font-medium text-ink">
                {mentor.studentCount.toLocaleString("es-CL")}+ alumnos · {mentor.yearsExperience}+ años
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
