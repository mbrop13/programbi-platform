import type { MetaCarreras } from "@/lib/datos/carreras-tipos";
import { fechaCorta, mesLargo } from "@/lib/datos/formato";
import { cn } from "@/lib/utils";
import s from "./vivo/Bloques.module.css";

export function MetodologiaRanking({
  meta,
  cohorteDetalle,
  notasExtra,
}: {
  meta: MetaCarreras;
  cohorteDetalle?: string;
  notasExtra?: string;
}) {
  const moneda = mesLargo(meta.pesos_de);
  const fechaRev = fechaCorta(meta.fetched_at);

  return (
    <section aria-labelledby="metodologia-ranking-titulo" className={cn(s.panel, s.metodo)}>
      <div>
        <h2 id="metodologia-ranking-titulo" className={s.tituloBloque}>
          Metodología oficial y cobertura ({meta.edicion})
        </h2>
        <p className="mt-2">Revisado el {fechaRev}</p>
      </div>

      <div>
        <dl className={s.criterios} data-cols="3">
          <div>
            <dt>Cohortes y moneda</dt>
            <dd>
              Edición {meta.edicion} de Estadísticas por Carrera (SIES). Ingresos brutos mensuales
              reajustados por IPC a pesos de {moneda}.
              {cohorteDetalle ? ` ${cohorteDetalle}` : ""}
            </dd>
          </div>

          <div>
            <dt>Empleabilidad SII</dt>
            <dd>
              Porcentaje de titulados con información tributaria ante el SII que obtuvo ingresos
              iguales o superiores al ingreso mínimo mensual durante el 1.er o 2.º año tras titularse.
            </dd>
          </div>

          <div>
            <dt>Mínimo de casos</dt>
            <dd>
              El SIES y el SII exigen un umbral mínimo estadístico (25 casos por cohorte o cruce)
              para resguardar el secreto tributario. Si no se alcanza, se muestra «Sin dato».
            </dd>
          </div>
        </dl>

        <div className={s.notas}>
          <p>
            <strong>Limitaciones de desagregación:</strong>{" "}
            por secreto estadístico del Servicio de Impuestos Internos (SII), las bases oficiales no
            desagregan ingresos por jornada (diurna vs. vespertina), edad, sexo ni región. La
            empleabilidad oficial tampoco distingue si el titulado trabaja en su disciplina de
            formación ni su tipo de contrato.
          </p>
          <p>
            <strong>Aranceles y oferta académica:</strong>{" "}
            los aranceles referenciales y programas provienen del Buscador de Carreras del SIES
            correspondiente a la edición {meta.aranceles_edicion}, mientras que los sueldos y tasas
            de empleabilidad pertenecen a la edición vigente {meta.edicion}.
          </p>
          {notasExtra ? (
            <p>
              <strong>Criterios de este listado:</strong>{" "}
              {notasExtra}
            </p>
          ) : null}
        </div>

        <div className={s.cierre}>
          <span>
            Elaboración propia a partir de base publicada en www.mifuturo.cl (SIES, Mineduc).
          </span>
          <a
            href={meta.metodologia_pdf_url}
            target="_blank"
            rel="noopener noreferrer"
            className={s.enlace}
          >
            Metodología oficial SIES {meta.edicion} (PDF)
            <span className="sr-only"> (se abre en otra pestaña)</span>
          </a>
        </div>
      </div>
    </section>
  );
}
