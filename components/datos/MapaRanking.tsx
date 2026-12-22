import type { FilaMapa } from "./mapa-ranking-utils";
import { MapaRankingCliente } from "./MapaRankingCliente";
import { DesempleoMapa } from "./vivo/DesempleoMapa";

export type { FilaMapa } from "./mapa-ranking-utils";

export function MapaRanking({ filas, tasaChile, periodo }: { filas: readonly FilaMapa[]; tasaChile: number; periodo: string }) {
  return <MapaRankingCliente filas={filas} tasaChile={tasaChile} periodo={periodo} mapa={<DesempleoMapa filas={filas} periodo={periodo} />} />;
}
