import { ArrowUpRight, FileText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { MetaCarreras } from "@/lib/datos/carreras-tipos";
import { fechaCorta, mesLargo } from "@/lib/datos/formato";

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
    <Card
      aria-labelledby="metodologia-ranking-titulo"
      className="prose-datos gap-4 rounded-xl border border-border bg-card py-5 shadow-xs ring-0 sm:py-6"
    >
      <CardHeader className="px-5 pb-0 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle
            id="metodologia-ranking-titulo"
            className="flex items-center gap-2 text-lg font-semibold tracking-tight text-foreground"
          >
            <FileText className="size-4 text-blue-700" aria-hidden="true" />
            Metodología oficial y cobertura ({meta.edicion})
          </CardTitle>
          <span className="text-xs text-muted-foreground">Revisado el {fechaRev}</span>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 px-5 text-sm leading-relaxed text-foreground/85 sm:px-6">
        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-lg border border-border bg-muted/35 p-3.5">
            <dt className="text-xs font-semibold text-foreground">Cohortes y moneda</dt>
            <dd className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Edición {meta.edicion} de Estadísticas por Carrera (SIES). Ingresos brutos mensuales
              reajustados por IPC a pesos de {moneda}.
              {cohorteDetalle ? ` ${cohorteDetalle}` : ""}
            </dd>
          </div>

          <div className="rounded-lg border border-border bg-muted/35 p-3.5">
            <dt className="text-xs font-semibold text-foreground">Empleabilidad SII</dt>
            <dd className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Porcentaje de titulados con información tributaria ante el SII que obtuvo ingresos
              iguales o superiores al ingreso mínimo mensual durante el 1.er o 2.º año tras titularse.
            </dd>
          </div>

          <div className="rounded-lg border border-border bg-muted/35 p-3.5">
            <dt className="text-xs font-semibold text-foreground">Mínimo de casos</dt>
            <dd className="mt-1 text-xs leading-relaxed text-muted-foreground">
              El SIES y el SII exigen un umbral mínimo estadístico (25 casos por cohorte o cruce)
              para resguardar el secreto tributario. Si no se alcanza, se muestra «Sin dato».
            </dd>
          </div>
        </dl>

        <div className="space-y-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
          <p>
            <strong className="font-semibold text-foreground">Limitaciones de desagregación:</strong>{" "}
            por secreto estadístico del Servicio de Impuestos Internos (SII), las bases oficiales no
            desagregan ingresos por jornada (diurna vs. vespertina), edad, sexo ni región. La
            empleabilidad oficial tampoco distingue si el titulado trabaja en su disciplina de
            formación ni su tipo de contrato.
          </p>
          <p>
            <strong className="font-semibold text-foreground">Aranceles y oferta académica:</strong>{" "}
            los aranceles referenciales y programas provienen del Buscador de Carreras del SIES
            correspondiente a la edición {meta.aranceles_edicion}, mientras que los sueldos y tasas
            de empleabilidad pertenecen a la edición vigente {meta.edicion}.
          </p>
          {notasExtra ? (
            <p>
              <strong className="font-semibold text-foreground">Criterios de este listado:</strong>{" "}
              {notasExtra}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3.5 text-xs">
          <span className="text-muted-foreground">
            Elaboración propia a partir de base publicada en www.mifuturo.cl (SIES, Mineduc).
          </span>
          <a
            href={meta.metodologia_pdf_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-9 items-center gap-1 font-semibold text-blue-700 underline-offset-4 hover:underline"
          >
            Metodología oficial SIES {meta.edicion} (PDF)
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </a>
        </div>
      </CardContent>
    </Card>
  );
}
