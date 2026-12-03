import Link from "@/components/datos/EnlaceNavegacionDatos";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { pesos, porcentaje } from "@/lib/datos/formato";
import { cn } from "@/lib/utils";

export interface ComparativaEdicionItem {
  slug: string;
  nombre: string;
  ing4Anterior: number | null;
  ing4Actual: number | null;
  emp1Anterior: number | null;
  emp1Actual: number | null;
}

const FACTORES_CAMBIO = [
  {
    titulo: "Universidades vs. IP y CFT",
    texto:
      "Separar Universidades, Institutos Profesionales (IP) y Centros de Formación Técnica (CFT) modifica el orden del listado, porque la duración formal, el tipo de título y la escala de ingresos difieren entre segmentos.",
  },
  {
    titulo: "Ingreso al 4.º año vs. 5.º año",
    texto:
      "Un ranking ordenado por sueldo al 4.º año privilegia la consolidación temprana con mayor cobertura de casos, mientras que el 5.º año suele favorecer carreras con especialización tardía o posgrados.",
  },
  {
    titulo: "Empleabilidad al 1.er año vs. 2.º año",
    texto:
      "Medir la inserción al 1.er año capta la salida inmediata al mercado laboral. Al 2.º año, carreras de salud, pedagogía y ciencias sociales suelen registrar aumentos relevantes de empleabilidad.",
  },
  {
    titulo: "Promedio nacional vs. por institución",
    texto:
      "Las tablas generales muestran promedios nacionales por carrera genérica. Dentro de una misma carrera existen brechas amplias según institución, sede y cohorte de egreso.",
  },
] as const;

function deltaEmpTexto(anterior: number | null, actual: number | null): string | null {
  if (anterior === null || actual === null) return null;
  const pp = (actual - anterior) * 100;
  const abs = Math.abs(pp).toFixed(1).replace(".", ",");
  if (abs === "0,0") return "0,0 pp";
  return `${pp > 0 ? "+" : "-"}${abs} pp`;
}

export function PorQueCambianRankings({
  comparativa,
}: {
  comparativa: ComparativaEdicionItem[];
}) {
  return (
    <section aria-labelledby="por-que-cambian-titulo" className="space-y-5">
      <div className="space-y-1.5">
        <h2 id="por-que-cambian-titulo" className="h2-datos text-foreground">
          Por qué cambian los rankings entre listas y ediciones
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          Dos listados basados en fuentes oficiales pueden mostrar posiciones distintas según el
          corte elegido y la cohorte vigente. Estos cuatro criterios explican la diferencia.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {FACTORES_CAMBIO.map((factor) => (
          <Card
            key={factor.titulo}
            className="gap-1.5 rounded-xl border border-border bg-card py-4 shadow-xs ring-0"
          >
            <CardHeader className="px-5 pb-0">
              <CardTitle className="text-sm font-semibold text-foreground sm:text-base">
                {factor.titulo}
              </CardTitle>
            </CardHeader>
            <CardContent className="px-5 text-sm leading-relaxed text-muted-foreground">
              <p>{factor.texto}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {comparativa.length > 0 ? (
        <Card className="gap-0 overflow-hidden rounded-xl border border-border bg-card py-0 shadow-xs ring-0">
          <CardHeader className="border-b border-border bg-muted/40 px-4 py-4 sm:px-6">
            <CardTitle className="text-base font-semibold tracking-tight text-foreground">
              Cambios reales: edición 2025-2026 (histórico) vs. 2026-2027 (vigente)
            </CardTitle>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Comparación directa de ingresos brutos al 4.º año y empleabilidad al 1.er año entre
              la publicación anterior (pesos de septiembre de 2025) y la vigente (pesos de
              septiembre de 2026).
            </p>
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full table-fixed border-collapse text-left text-sm sm:table-auto">
              <thead className="border-b border-border bg-muted/25 text-xs font-medium text-muted-foreground">
                <tr>
                  <th scope="col" className="px-4 py-2.5 sm:px-6">
                    Carrera
                  </th>
                  <th scope="col" className="hidden px-3 py-2.5 text-right md:table-cell">
                    Sueldo 4.º (2025-2026 histórico)
                  </th>
                  <th scope="col" className="w-32 px-3 py-2.5 text-right sm:w-auto sm:px-4">
                    Sueldo 4.º (2026-2027 vigente)
                  </th>
                  <th scope="col" className="hidden px-3 py-2.5 text-right md:table-cell">
                    Empleo 1.er (2025-2026 histórico)
                  </th>
                  <th scope="col" className="hidden px-4 py-2.5 text-right sm:table-cell sm:px-6">
                    Empleo 1.er (2026-2027 vigente)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/80">
                {comparativa.map((row) => {
                  const empDelta = deltaEmpTexto(row.emp1Anterior, row.emp1Actual);
                  return (
                    <tr key={`${row.slug}-${row.nombre}`} className="hover:bg-muted/30">
                      <td className="min-w-0 px-4 py-3 sm:px-6">
                        <Link
                          href={`/datos/carreras/${row.slug}`}
                          className="font-medium text-foreground underline-offset-4 hover:text-blue-700 hover:underline"
                        >
                          {row.nombre}
                        </Link>
                        <div className="mt-1 space-y-0.5 text-xs text-muted-foreground tabular-nums md:hidden">
                          <p>
                            Histórico 2025-2026:{" "}
                            {row.ing4Anterior !== null ? pesos(row.ing4Anterior) : "Sin dato"}
                          </p>
                          <p className="sm:hidden">
                            Empleo 2026-2027:{" "}
                            {row.emp1Actual !== null ? porcentaje(row.emp1Actual) : "Sin dato"} (ant.{" "}
                            {row.emp1Anterior !== null ? porcentaje(row.emp1Anterior) : "Sin dato"})
                          </p>
                        </div>
                      </td>
                      <td className="hidden px-3 py-3 text-right text-muted-foreground tabular-nums md:table-cell">
                        {row.ing4Anterior !== null ? pesos(row.ing4Anterior) : "Sin dato"}
                      </td>
                      <td className="px-3 py-3 text-right font-semibold text-foreground tabular-nums sm:px-4">
                        {row.ing4Actual !== null ? pesos(row.ing4Actual) : "Sin dato"}
                      </td>
                      <td className="hidden px-3 py-3 text-right text-muted-foreground tabular-nums md:table-cell">
                        {row.emp1Anterior !== null ? porcentaje(row.emp1Anterior) : "Sin dato"}
                      </td>
                      <td className="hidden px-4 py-3 text-right tabular-nums sm:table-cell sm:px-6">
                        <span className="font-semibold text-foreground">
                          {row.emp1Actual !== null ? porcentaje(row.emp1Actual) : "Sin dato"}
                        </span>
                        {empDelta ? (
                          <span
                            className={cn(
                              "ml-1.5 text-xs font-medium",
                              empDelta.startsWith("+")
                                ? "text-emerald-700"
                                : empDelta.startsWith("-")
                                  ? "text-rose-700"
                                  : "text-muted-foreground"
                            )}
                          >
                            ({empDelta})
                          </span>
                        ) : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="border-t border-border bg-muted/20 px-4 py-3 text-xs leading-relaxed text-muted-foreground sm:px-6">
              Elaboración propia a partir de base publicada en www.mifuturo.cl (SIES, Mineduc). Los
              ingresos de la edición 2025-2026 (histórico) están expresados en pesos de septiembre de
              2025 y los de 2026-2027 (vigente) en pesos de septiembre de 2026. Cuando una cohorte
              no cuenta con registro en una edición se informa «Sin dato».
            </p>
          </CardContent>
        </Card>
      ) : null}
    </section>
  );
}
