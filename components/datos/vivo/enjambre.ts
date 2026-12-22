import { getCarreras, getRankingCarreras, tipoPrincipalDeCarrera } from "@/lib/datos/carreras";
import type { TipoIesKey } from "@/lib/datos/carreras-tipos";

/** Dos lienzos de referencia: el swarm se calcula en el servidor y en el cliente sólo se mueven los puntos. */
const LIENZOS = { ancho: { w: 1120, h: 430, escala: 1 }, alto: { w: 340, h: 540, escala: 0.55 } } as const;
type Lienzo = keyof typeof LIENZOS;

export type PuntoCarrera = {
  slug: string; nombre: string; area: string; tipo: TipoIesKey;
  ing4: number; emp1: number | null; titulados: number | null;
  /** Radio en px del lienzo ancho. */
  r: number;
  /** Quintil de sueldo, 0 a 4. */
  q: number;
  /** [x, y] en % del lienzo, por vista: sueldo, empleo, área; primero lienzo ancho y luego alto. */
  pos: [number, number][];
};
export type Marca = { texto: string; pos: number };
export type EnjambreDatos = {
  puntos: PuntoCarrera[];
  areas: { nombre: string; ancho: number; alto: number }[];
  sueldo: { ancho: Marca[]; alto: Marca[] };
  empleo: { x: Marca[]; xAlto: Marca[]; ancho: Marca[]; alto: Marca[] };
  area: { ancho: Marca[]; alto: Marca[] };
};

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Ubica cada punto lo más cerca posible de su eje sin chocar con los ya ubicados. */
function acomodar(items: { eje: number; r: number }[], limite: number) {
  const listos: { eje: number; r: number; d: number }[] = [];
  const orden = items.map((it, i) => ({ ...it, i })).sort((a, b) => b.r - a.r || a.eje - b.eje);
  const salida = new Array<number>(items.length).fill(0);
  for (const it of orden) {
    let mejor = 0;
    for (let paso = 0; paso <= limite; paso += 1.5) {
      const libre = [paso, -paso].find((d) =>
        listos.every((o) => (o.eje - it.eje) ** 2 + (o.d - d) ** 2 >= (o.r + it.r + 1.2) ** 2));
      if (libre !== undefined) { mejor = libre; break; }
      mejor = ((it.i % 7) / 3 - 1) * limite;
    }
    listos.push({ eje: it.eje, r: it.r, d: mejor });
    salida[it.i] = mejor;
  }
  return salida;
}

export function datosEnjambre(): EnjambreDatos {
  const ranking = new Map(getRankingCarreras().map((r) => [`${r.slug}-${r.tipo}`, r]));
  const base = getCarreras().flatMap((c) => {
    const principal = tipoPrincipalDeCarrera(c);
    const fila = principal ? ranking.get(`${c.slug}-${principal.key}`) : undefined;
    return fila && fila.ing4 !== null ? [{ ...fila, ing4: fila.ing4 }] : [];
  }).sort((a, b) => b.ing4 - a.ing4);

  const min = 600_000;
  const max = Math.max(4_000_000, ...base.map((b) => b.ing4));
  const areas = [...new Set(base.map((b) => b.area))]
    .map((nombre) => ({ nombre, max: Math.max(...base.filter((b) => b.area === nombre).map((b) => b.ing4)) }))
    .sort((a, b) => b.max - a.max).map((a) => a.nombre);
  const radio = (t: number | null) => Math.min(23, Math.max(6, 3.6 + Math.sqrt(t ?? 0) * 0.225));

  const izq = { ancho: 205, alto: 14 };
  const escalaX = (v: number, l: Lienzo, desde: number) => {
    const { w } = LIENZOS[l];
    const der = l === "ancho" ? 34 : 18;
    return desde + ((v - min) / (max - min)) * (w - desde - der);
  };
  const altoFila = (l: Lienzo) => (LIENZOS[l].h - 44) / areas.length;
  const filaY = (i: number, l: Lienzo) => 14 + altoFila(l) * (i + (l === "ancho" ? 0.5 : 0.7));
  const empX = (e: number, l: Lienzo) => (l === "ancho" ? 64 : 44) + ((e - 0.2) / 0.8) * (LIENZOS[l].w - (l === "ancho" ? 100 : 62));
  const sueldoY = (v: number, l: Lienzo) => LIENZOS[l].h - 40 - ((v - min) / (max - min)) * (LIENZOS[l].h - 66);

  const vistas = (l: Lienzo) => {
    const { w, h, escala } = LIENZOS[l];
    const rs = base.map((b) => radio(b.titulados) * escala);
    const vertical = l === "alto";
    const eje = base.map((b, i) => ({ eje: vertical ? sueldoY(b.ing4, l) : escalaX(b.ing4, l, 34), r: rs[i] }));
    const d = acomodar(eje, vertical ? 135 : 195);
    const pct = (x: number, y: number): [number, number] => [r1((x / w) * 100), r1((y / h) * 100)];
    const sueldo = eje.map((e, i) => (vertical ? pct(w / 2 + 14 + d[i], e.eje) : pct(e.eje, h / 2 - 14 + d[i])));
    const empleo = base.map((b) => pct(empX(b.emp1 ?? 0.2, l), sueldoY(b.ing4, l)));
    const porArea = new Array<[number, number]>(base.length);
    areas.forEach((area, fila) => {
      const idx = base.flatMap((b, i) => (b.area === area ? [i] : []));
      const items = idx.map((i) => ({ eje: escalaX(base[i].ing4, l, izq[l]), r: rs[i] * 0.8 }));
      const dy = acomodar(items, altoFila(l) * (l === "ancho" ? 0.36 : 0.18));
      idx.forEach((i, k) => { porArea[i] = pct(items[k].eje, filaY(fila, l) + dy[k]); });
    });
    return [sueldo, empleo, porArea];
  };
  const a = vistas("ancho");
  const b = vistas("alto");

  const montos = [1_000_000, 2_000_000, 3_000_000, 4_000_000];
  const texto = (v: number) => `$${v / 1_000_000} M`;
  const enX = (l: Lienzo, desde: number) => montos.map((v) => ({ texto: texto(v), pos: r1((escalaX(v, l, desde) / LIENZOS[l].w) * 100) }));
  const enEmpleo = (l: Lienzo) => [0.4, 0.6, 0.8, 1].map((v) => ({ texto: `${v * 100} %`, pos: r1((empX(v, l) / LIENZOS[l].w) * 100) }));
  const enY = (l: Lienzo) => montos.map((v) => ({ texto: texto(v), pos: r1((sueldoY(v, l) / LIENZOS[l].h) * 100) }));

  return {
    puntos: base.map((p, i) => ({
      slug: p.slug, nombre: p.nombre, area: p.area, tipo: p.tipo, ing4: p.ing4, emp1: p.emp1, titulados: p.titulados,
      r: r1(radio(p.titulados)), q: 4 - Math.min(4, Math.floor((i / base.length) * 5)),
      pos: [a[0][i], a[1][i], a[2][i], b[0][i], b[1][i], b[2][i]],
    })),
    areas: areas.map((nombre, i) => ({
      nombre, ancho: r1((filaY(i, "ancho") / LIENZOS.ancho.h) * 100),
      alto: r1(((filaY(i, "alto") - altoFila("alto") * 0.48) / LIENZOS.alto.h) * 100),
    })),
    sueldo: { ancho: enX("ancho", 34), alto: enY("alto") },
    empleo: {
      x: enEmpleo("ancho"), xAlto: enEmpleo("alto"),
      ancho: enY("ancho"), alto: enY("alto"),
    },
    area: { ancho: enX("ancho", izq.ancho), alto: enX("alto", izq.alto) },
  };
}
