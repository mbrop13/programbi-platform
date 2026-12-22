import Link from "@/components/datos/EnlaceNavegacionDatos";
import { getFotoInstitucion } from "@/lib/datos/instituciones-fotos";
import { getInstitucionVisual } from "@/lib/datos/instituciones-visual";
import { slugInstitucion } from "@/lib/datos/instituciones-paginas";
import s from "@/components/datos/vivo/Ficha.module.css";

/**
 * Cabecera visual de la ficha de carrera: fotos reales de campus de instituciones que la imparten.
 * Reemplaza el ícono genérico del área por algo propio de cada carrera.
 */
export function FotosInstitucionesCarrera({
  instituciones,
  total,
}: {
  instituciones: readonly { institucion: string; tipo: string }[];
  total: number;
}) {
  const vistos = new Set<string>();
  const conFoto = instituciones.flatMap((i) => {
    const visual = getInstitucionVisual(i.institucion, i.tipo.toUpperCase());
    if (vistos.has(visual.key)) return [];
    vistos.add(visual.key);
    const foto = getFotoInstitucion(visual.key);
    return foto ? [{ visual, foto, slug: slugInstitucion(visual.key) }] : [];
  });
  const muestra = conFoto.slice(0, 3);

  const imparten = total === 1 ? "La imparte 1 institución" : `La imparten ${total} instituciones`;

  if (muestra.length === 0) {
    return (
      <a href="#instituciones" className={s.sinFotos}>
        <b>{total}</b>
        {total === 1 ? "institución la imparte" : "instituciones la imparten"}
      </a>
    );
  }

  return (
    <figure className="m-0 mb-3">
      <div className={s.fotos}>
        {muestra.map(({ visual, foto, slug }) => {
          const contenido = (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={foto.srcSm} alt={foto.alt} width={480} height={300} loading="lazy" />
              <span>{visual.nombreCorto}</span>
            </>
          );
          return slug ? (
            <Link key={visual.key} href={`/datos/carreras/instituciones/${slug}`} className={s.foto}>
              {contenido}
            </Link>
          ) : (
            <div key={visual.key} className={s.foto}>
              {contenido}
            </div>
          );
        })}
      </div>
      <figcaption className={s.fotosPie}>
        <strong>{imparten}</strong>
        <span>
          Fotos vía Wikimedia Commons:{" "}
          {muestra.map(({ visual, foto }, i) => (
            <span key={visual.key}>
              <a href={foto.fuenteUrl}>{foto.autor}</a> ({foto.licencia}){i < muestra.length - 1 ? ", " : "."}
            </span>
          ))}
        </span>
      </figcaption>
    </figure>
  );
}
