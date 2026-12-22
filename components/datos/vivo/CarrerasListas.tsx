import Link from "@/components/datos/EnlaceNavegacionDatos";
import { PRESETS_MAP, PRESET_SLUGS } from "@/lib/datos/presets";
import { TitularDoble } from "./Vivo";
import s from "./CarrerasHub.module.css";

/** Las listas preparadas: índice tipográfico en escritorio, carrusel en móvil. */
export function CarrerasListas() {
  return (
    <>
      <TitularDoble id="vistas-curadas-titulo" gris="en un minuto">
        Listas para revisar
      </TitularDoble>
      <p className={s.bajada}>Cruces preparados con las preguntas más comunes de postulantes y familias.</p>
      <ol className={s.listas}>
        {PRESET_SLUGS.map((slug) => {
          const p = PRESETS_MAP[slug];
          return (
            <li key={slug}>
              <Link href={`/datos/carreras/${slug}`}>
                <h3>{p.tituloCorto}</h3>
                <p>{p.descriptionSeo}</p>
              </Link>
            </li>
          );
        })}
      </ol>
    </>
  );
}
