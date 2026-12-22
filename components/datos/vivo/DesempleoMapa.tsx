import geometria from "./mapa-mini.json";
import { colorDe, numero, type FilaMapa } from "../mapa-ranking-utils";
import s from "./DesempleoMapa.module.css";

const escapar = (valor: string) => valor.replace(/[&<>"']/g, (c) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[c]!);

function Lienzo({ filas, periodo, horizontal, resaltar }: { filas: readonly FilaMapa[]; periodo: string; horizontal: boolean; resaltar?: string }) {
  const patron = `trama-desempleo-${horizontal ? "h" : "v"}`;
  const tasas = filas.map((f) => f.tasa);
  const min = Math.min(...tasas);
  const max = Math.max(...tasas);
  const orden = Object.keys(geometria.paths);
  // Geometría estática: se serializa como texto (con los valores escapados) para no inflar la carga de React.
  const regiones = filas.map((f) => {
    const d = geometria.paths[f.slug as keyof typeof geometria.paths];
    if (!d) return "";
    const titulo = `${f.nombre}: ${numero(f.tasa)} %`;
    const etiqueta = `${titulo}${f.nota ? `, estimación ${f.nota}` : ""}. Ver región`;
    const relleno = resaltar ? (f.slug === resaltar ? "#0e7a55" : "#d6d8dc") : colorDe(f.tasa, min, max);
    return `<a href="/datos/desempleo/${escapar(f.slug)}" aria-label="${escapar(etiqueta)}"${f.slug === resaltar ? ' aria-current="page"' : ""} style="--i:${orden.indexOf(f.slug)}"><title>${escapar(titulo)}</title><path d="${d}" fill="${relleno}" fill-rule="evenodd" stroke="#fff" stroke-width="3"/>${f.nota ? `<path d="${d}" fill="url(#${patron})" fill-rule="evenodd" data-trama/>` : ""}</a>`;
  }).join("");
  const trama = `<defs><pattern id="${patron}" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="14" stroke="#131313" stroke-opacity=".5" stroke-width="3"/></pattern></defs>`;
  const contenido = horizontal
    ? `${trama}<g transform="translate(0 ${geometria.ancho}) rotate(-90)">${regiones}</g>`
    : `${trama}${regiones}`;
  return (
    <svg
      className={horizontal ? s.horizontal : s.vertical}
      viewBox={horizontal ? `0 0 ${geometria.alto} ${geometria.ancho}` : `0 0 ${geometria.ancho} ${geometria.alto}`}
      role="group"
      aria-label={`Mapa de desocupación por región, ${periodo}`}
      dangerouslySetInnerHTML={{ __html: contenido }}
    />
  );
}

/** Mapa de Chile: horizontal en escritorio (norte a la izquierda), vertical en celular. */
export function DesempleoMapa(props: { filas: readonly FilaMapa[]; periodo: string; resaltar?: string }) {
  return (
    <div className={s.lienzo}>
      <p className={s.rumbo} aria-hidden="true"><span>Norte</span><span>Sur</span></p>
      <Lienzo {...props} horizontal />
      <Lienzo {...props} horizontal={false} />
    </div>
  );
}
