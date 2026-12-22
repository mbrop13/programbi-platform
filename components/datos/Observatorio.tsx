/* eslint-disable @next/next/no-html-link-for-pages -- Enlaces estáticos para que el observatorio pueda navegar antes de cargar React. */
import { Activity, ChartNoAxesCombined, ChevronRight, CircleHelp, Database, Download, MapPin } from "lucide-react";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/lib/seo";
import { datosTerritorio, RANKING, REVISION_DESEMPLEO } from "@/lib/datos/desempleo";
import { cifra, periodo, personas, puntos, tasa } from "@/lib/datos/desempleo-formato";
import { buscarRegion, NACIONAL, REGIONES, RUTA_DESEMPLEO, rutaTerritorio } from "@/lib/datos/regiones";
import { breadcrumbs, dataset, faqSchema, metaObservatorio, MIGAS_DATOS } from "@/lib/datos/seo";
import { diferencia, lecturaRegional, movimiento, otrasTasas, resumenTerritorio } from "@/lib/datos/textos";
import { DatosEstructurados, Descargas, Fuente, Metodologia, Migas, MiniSerie, Preguntas, preguntasObservatorio, TablaHistorica } from "./ElementosDatos";
import { CtaDatos } from "./CtaDatos";
import { VistaDatos } from "./AccionesDatos";
import { DesglosesDesempleo } from "./DesglosesDesempleo";
import { SeguroCesantia } from "./SeguroCesantia";
import { ExploradorDesempleo } from "./ExploradorDesempleo";
import { MapaRanking, type FilaMapa } from "./MapaRanking";
import { DesempleoPortada } from "./vivo/DesempleoPortada";
import { DesempleoUbicacion } from "./vivo/DesempleoUbicacion";
import { ConTema, Reel, TitularDoble } from "./vivo/Vivo";
import vivo from "./vivo/vivo.module.css";
import estilos from "./Observatorio.module.css";

const migasNacional = [...MIGAS_DATOS, { label: "Desempleo", path: RUTA_DESEMPLEO }];

export function Observatorio({ slug }: { slug: string }) {
  const region = buscarRegion(slug);
  const datos = datosTerritorio(slug);
  const chile = datosTerritorio(NACIONAL);
  if (!datos || !chile) notFound();
  const { serie, actual, indicadores, haceUnAno } = datos;
  const nombre = region?.nombre ?? "Chile";
  const trimestre = periodo(actual.p);
  const posicion = RANKING.findIndex((item) => item.slug === slug) + 1;
  const migas = region ? [...migasNacional, { label: nombre, path: rutaTerritorio(slug) }] : migasNacional;
  const resumen = resumenTerritorio(nombre, actual, indicadores, posicion, RANKING.length, region ? chile.actual : undefined);
  const preguntas = preguntasObservatorio(nombre, actual);
  const descripcion = metaObservatorio(slug, nombre).description ?? resumen[0];
  const nota = actual.notas.tasa ?? actual.notas.des;
  const comparable = indicadores.anterior_mismo_trimestre;
  const brecha = indicadores.vs_chile_pp ?? (actual.tasa - chile.actual.tasa);
  const cercanas = otrasTasas(indicadores, RANKING);
  const ordenRegional = REGIONES.findIndex((item) => item.slug === slug);
  const vecinas = [REGIONES[ordenRegional - 1], REGIONES[ordenRegional + 1]].filter(Boolean);
  const pares = [slug, ...cercanas.map((item) => item.slug)].join(",");
  const altas = RANKING.filter((item) => (item.yoy_pp ?? 0) > 0).length;
  const mayor = RANKING[0];
  const menor = RANKING.at(-1);
  const filasMapa: FilaMapa[] = REGIONES.flatMap(({ slug, nombre }) => {
    const datosRegion = datosTerritorio(slug);
    if (!datosRegion) return [];
    const { actual, indicadores } = datosRegion;
    return [{ slug, nombre, tasa: actual.tasa, yoy: indicadores.yoy_pp, nota: actual.notas.tasa ?? actual.notas.des }];
  });
  const itemList = {
    "@type": "ItemList",
    name: `Ranking de desocupación por región, ${trimestre}`,
    itemListOrder: "https://schema.org/ItemListOrderDescending",
    itemListElement: RANKING.map((item, indice) => ({
      "@type": "ListItem", position: indice + 1, name: item.nombre, url: `${SITE_URL}${rutaTerritorio(item.slug)}`,
    })),
  };

  const cambios = [
    indicadores.yoy_pp !== null && `En ${nombre}, la tasa ${movimiento(indicadores.yoy_pp, "en doce meses")}.`,
    indicadores.anterior_pp !== null && `La tasa de ${nombre} ${movimiento(indicadores.anterior_pp, "frente al trimestre móvil anterior")}. Ambos períodos comparten dos meses.`,
    region
      ? `La región registró ${tasa(actual.tasa)} frente a ${tasa(chile.actual.tasa)} en Chile. Su tasa se ubicó ${diferencia(brecha)}.`
      : mayor && menor && `${mayor.nombre} registró la tasa regional más alta (${tasa(mayor.tasa)}). ${menor.nombre} tuvo la menor (${tasa(menor.tasa)}).`,
    region
      ? `Para esta misma ventana de meses, ${nombre} ocupa el puesto ${indicadores.rank_mismo_trimestre} de mayor a menor en su serie histórica.`
      : `En ${altas} de las ${RANKING.length} regiones, la tasa subió frente al mismo trimestre del año anterior.`,
  ].filter((texto): texto is string => typeof texto === "string");

  return (
    <ConTema tema="empleo">
    <article className={estilos.contenedor}>
      <VistaDatos territorio={slug} periodo={actual.p} />
      <Migas elementos={migas} />
      <header className={vivo.portada}>
        <h1 className={vivo.titular}>
          {region ? <>Desempleo en {nombre}<Reel simbolos={["anillo", "chile", "barras"]} /></> : <>Tasa de desempleo en Chile:<Reel simbolos={["anillo", "chile", "barras"]} />{" "}<span className={vivo.gris}>{tasa(actual.tasa)} ({trimestre})</span></>}
        </h1>
        <p className={vivo.bajada}>{region ? `Tasa regional, comparación con Chile y evolución desde 2010.` : "Tasa de desocupación, evolución histórica y panorama de las 16 regiones de Chile."}</p>
      </header>
      <section aria-label="Tasa de desocupación actual">
        <DesempleoPortada
          valor={actual.tasa}
          texto={cifra(actual.tasa)}
          periodo={trimestre}
          personas={personas(actual.des)}
          nota={nota}
          notaPersonas={actual.notas.des}
        />
        <div className={estilos.heroFuente}><Fuente edicion /></div>
      </section>
      <section className={estilos.anual} aria-labelledby="comparacion-anual">
        <div>
          <h2 id="comparacion-anual">Variación en doce meses</h2>
          {haceUnAno && indicadores.yoy_pp !== null && <p className={estilos.valorDelta} data-yoy-hero={indicadores.yoy_pp}>{puntos(indicadores.yoy_pp)}</p>}
          <div className={estilos.comparacionPie}>
            {indicadores.anterior_pp !== null && <span><strong>{puntos(indicadores.anterior_pp)}</strong> vs. trimestre anterior</span>}
            {region && <span><strong>{puntos(brecha)}</strong> vs. Chile · Puesto {posicion} de {RANKING.length}</span>}
          </div>
        </div>
        {haceUnAno && indicadores.yoy_pp !== null && <div>
          <dl className={estilos.parPeriodos}>
            <div><dt>{periodo(haceUnAno.p)}</dt><dd>{tasa(haceUnAno.tasa)}</dd></div>
            <div><dt>{trimestre}</dt><dd>{tasa(actual.tasa)}</dd></div>
          </dl>
          <p className={estilos.comparable}>{comparable
            ? `Último registro igual o mayor para estos meses: ${tasa(comparable.tasa)} en ${periodo(comparable.p)}.`
            : "Tasa más alta de la serie para este mismo trimestre móvil."}</p>
        </div>}
        <MiniSerie serie={serie} />
      </section>

      <DatosEstructurados nodos={[breadcrumbs(migas), dataset(slug, nombre, descripcion, serie), faqSchema(preguntas), ...(region ? [] : [itemList])]} />
      <nav className={estilos.indice} aria-label="En esta página">
        <a href={region ? "#lectura-regional" : "#regiones"}><MapPin size={16} aria-hidden="true" /> {region ? "Cómo leerlo" : "Mapa y ranking"}</a>
        <a href="#historico"><ChartNoAxesCombined size={16} aria-hidden="true" /> Histórico y comparadores</a>
        <a href="#desgloses"><Activity size={16} aria-hidden="true" /> Desglose laboral</a>
        <a href="#descargas"><Download size={16} aria-hidden="true" /> Descargas</a>
        <a href="#metodologia"><CircleHelp size={16} aria-hidden="true" /> Metodología</a>
      </nav>

      {region && <DesempleoUbicacion filas={filasMapa} slug={slug} nombre={nombre} tasaChile={chile.actual.tasa} brecha={puntos(brecha)} periodo={trimestre} />}

      {!region && (
        <section id="regiones" className={vivo.seccion} aria-labelledby="titulo-regiones">
          <TitularDoble id="titulo-regiones">Desempleo por región</TitularDoble>
          <p className={estilos.entradilla}>Compara la tasa del trimestre {trimestre} y su variación anual. Selecciona una región para explorar su serie.</p>
          <div className={`${vivo.bloque} ${estilos.escenaRegiones}`}>
            <MapaRanking filas={filasMapa} tasaChile={actual.tasa} periodo={trimestre} />
          </div>
        </section>
      )}

      <section id="historico" className={vivo.seccion} aria-labelledby="titulo-historico">
        <TitularDoble id="titulo-historico">Histórico y comparadores</TitularDoble>
        <p className={estilos.entradilla}>Tasas de desocupación por trimestre móvil. Usa la serie desde 2010 para explorar cambios por año, región o período.</p>
        <ExploradorDesempleo territorio={slug} nombre={nombre} version={REVISION_DESEMPLEO}>
          <TablaHistorica serie={serie} nombre={nombre} nacional={region ? chile.serie : undefined} />
        </ExploradorDesempleo>
        <Fuente />
      </section>

      {/* Lecturas en desplegables: el gráfico va primero y el texto queda a un clic, sin ocupar la pantalla. */}
      <div className={estilos.lecturas}>
        <details className={estilos.desplegable}>
          <summary>En resumen</summary>
          <div className={estilos.desplegableCuerpo}>{resumen.map((texto) => <p key={texto}>{texto}</p>)}</div>
        </details>
        <details className={estilos.desplegable}>
          <summary>Qué cambió este mes</summary>
          <div className={estilos.desplegableCuerpo}>
            <ul className={estilos.listaCambios}>{cambios.map((texto) => <li key={texto}>{texto}</li>)}</ul>
            <p className={estilos.secundario}>El INE advierte que las variaciones pequeñas pueden no ser estadísticamente significativas.</p>
          </div>
        </details>
        {region && (
          <details id="lectura-regional" className={estilos.desplegable}>
            <summary>Cómo leer el desempleo en {nombre}</summary>
            <div className={`${estilos.desplegableCuerpo} ${estilos.lecturaRegional}`} data-lectura-regional>
              {lecturaRegional(nombre, actual, indicadores, serie, chile.actual, RANKING).map((texto) => <p key={texto}>{texto}</p>)}
            </div>
          </details>
        )}
      </div>

      {region && (
        <nav className={estilos.regionesRelacionadas} aria-label="Otras regiones">
          <div>
            <h3>Regiones vecinas en el mapa</h3>
            {vecinas.map((item) => <a key={item.slug} href={rutaTerritorio(item.slug)}>Desempleo en {item.nombre}</a>)}
          </div>
          <div>
            <h3>Tasas regionales más cercanas</h3>
            {cercanas.map((item) => <a key={item.slug} href={rutaTerritorio(item.slug)}>{item.nombre} · {tasa(item.tasa)}</a>)}
          </div>
          <div>
            <h3>Panorama nacional</h3>
            <a href={RUTA_DESEMPLEO}>Desempleo en Chile</a>
            <a href={`${RUTA_DESEMPLEO}?comparar=${pares}#comparar-regiones`}>Comparar {nombre} con Chile y otras regiones</a>
          </div>
        </nav>
      )}

      <DesglosesDesempleo territorio={slug} nombre={nombre} />
      {!region && <SeguroCesantia />}
      <Descargas slug={slug} nombre={nombre} />
      <Metodologia nombre={nombre} slug={slug} actual={actual} />
      <Preguntas preguntas={preguntas} />
      <CtaDatos pagina={rutaTerritorio(slug)} />
      <aside className={estilos.masDatos} aria-labelledby="titulo-mas-datos">
        <h2 id="titulo-mas-datos"><Database size={19} aria-hidden="true" /> Datos y guías de ProgramBI</h2>
        <a href="/datos">Datos de Chile <ChevronRight aria-hidden="true" size={16} /></a>
        <a href="/datos/carreras">Ranking de carreras en Chile 2026 <ChevronRight aria-hidden="true" size={16} /></a>
        <a href="/datos/carreras/mejor-pagadas">Carreras mejor pagadas en Chile <ChevronRight aria-hidden="true" size={16} /></a>
        <a href="/datos/carreras/mas-empleabilidad">Carreras con mayor empleabilidad <ChevronRight aria-hidden="true" size={16} /></a>
        <a href="/datos/carreras/perdieron-empleabilidad">Carreras que perdieron empleabilidad <ChevronRight aria-hidden="true" size={16} /></a>
        <a href="/sueldos-analista-datos-chile">Sueldos de analistas de datos en Chile <ChevronRight aria-hidden="true" size={16} /></a>
        <a href="/guias/sueldo-analista-de-datos-latinoamerica">Guía de sueldos de analistas en Latinoamérica <ChevronRight aria-hidden="true" size={16} /></a>
      </aside>
    </article>
    </ConTema>
  );
}
