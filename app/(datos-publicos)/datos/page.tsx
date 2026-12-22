import Link from "@/components/datos/EnlaceNavegacionDatos";
import { notFound } from "next/navigation";
import { CtaDatosPortada } from "@/components/datos/CtaDatosPortada";
import { DatosEstructurados, Fuente } from "@/components/datos/ElementosDatos";
import { MigasDatos } from "@/components/datos/MigasDatos";
import s from "@/components/datos/vivo/Hub.module.css";
import { HubCarreras } from "@/components/datos/vivo/HubCarreras";
import { HubDesempleo } from "@/components/datos/vivo/HubDesempleo";
import { HubHerramientas } from "@/components/datos/vivo/HubHerramientas";
import { HubInflacion } from "@/components/datos/vivo/HubInflacion";
import { CifraViva, ConTema, Reel, TitularDoble } from "@/components/datos/vivo/Vivo";
import vivo from "@/components/datos/vivo/vivo.module.css";
import { datosTerritorio, RANKING } from "@/lib/datos/desempleo";
import { cifra, periodo } from "@/lib/datos/desempleo-formato";
import { getMetaCarreras, getRankingCarreras } from "@/lib/datos/carreras";
import { entero, mesLargo, variacionPorcentual } from "@/lib/datos/formato";
import { getIpcSeries, getUltimoIpc, variacionIpc } from "@/lib/datos/ipc";
import { NACIONAL, RUTA_DESEMPLEO } from "@/lib/datos/regiones";
import { breadcrumbs, dataset, metaObservatorio, MIGAS_DATOS } from "@/lib/datos/seo";
import { resumenTerritorio } from "@/lib/datos/textos";

export const dynamic = "force-static";
const baseMeta = metaObservatorio(NACIONAL, "Chile", true);
const nacionalMeta = datosTerritorio(NACIONAL);
const descripcion = nacionalMeta
  ? `Desempleo en Chile: ${cifra(nacionalMeta.actual.tasa)} % en ${periodo(nacionalMeta.actual.p)}, según el INE. Explora carreras, capacitación e IPC con datos oficiales, compara y descarga las series.`
  : "Explora datos oficiales de Chile sobre desempleo, carreras, capacitación e inflación.";
const titulo = "Datos de Chile: empleo, carreras e inflación";
export const metadata = {
  ...baseMeta,
  title: { absolute: titulo },
  description: descripcion,
  openGraph: { ...baseMeta.openGraph, title: titulo, description: descripcion },
  twitter: { ...baseMeta.twitter, title: titulo, description: descripcion },
};

const EJEMPLOS_COMPARADOR = ["medicina", "ingenieria-comercial", "enfermeria"];

/** Trazado en una caja de 112 x 40 para las miniaturas del índice. */
function trazado(valores: readonly number[]) {
  const min = Math.min(...valores);
  const rango = Math.max(...valores) - min || 1;
  return valores
    .map((v, i) => `${i ? "L" : "M"}${((i * 112) / (valores.length - 1)).toFixed(1)} ${(36 - ((v - min) / rango) * 32).toFixed(1)}`)
    .join("");
}

export default function DatosPage() {
  const nacional = datosTerritorio(NACIONAL);
  if (!nacional) notFound();
  const { actual, serie, indicadores } = nacional;
  const resumen = resumenTerritorio("Chile", actual, indicadores, 0, RANKING.length);
  const carrerasMeta = getMetaCarreras();
  const medicina = getRankingCarreras().find(
    (item) => item.slug === "medicina" && item.tipo === "u"
  );
  const ipcSerie = getIpcSeries();
  const ultimoIpc = getUltimoIpc();
  const [ultY, ultM] = ultimoIpc.m.split("-");
  const mesHace12 = `${Number(ultY) - 1}-${ultM}`;
  const var12 = variacionIpc(mesHace12, ultimoIpc.m, ipcSerie);
  // Lo que rinde hoy $1.000.000 sin reajuste: muestra la pérdida de poder de compra, no el precio nuevo.
  const rindeHoy = var12 !== null ? Math.round(1_000_000 / (1 + var12)) : null;
  const tasasRecientes = serie.slice(-24).map((o) => o.tasa);
  const topeTasa = Math.max(...tasasRecientes);
  const ejemplos = EJEMPLOS_COMPARADOR.flatMap((slug) => {
    const fila = getRankingCarreras().find((item) => item.slug === slug && item.tipo === "u");
    return fila && fila.ing4 !== null ? [{ nombre: fila.nombre, sueldo: fila.ing4 }] : [];
  });

  return (
    <ConTema tema="carreras" className={s.pagina}>
      <DatosEstructurados
        nodos={[breadcrumbs(MIGAS_DATOS), dataset(NACIONAL, "Chile", descripcion, serie)]}
      />

      <MigasDatos migas={MIGAS_DATOS} />

      <header className={vivo.portada}>
        <h1 className={vivo.titular}>
          Datos de <Reel simbolos={["chile", "barras", "puntos"]} /> Chile,{" "}
          <span className={vivo.gris}>
            explicados <Reel simbolos={["curva", "peso", "anillo"]} fila={1} /> en simple
          </span>
        </h1>
        <p className={vivo.bajada}>
          Sueldos de carreras, inflación, desempleo y capacitación con cifras oficiales del INE,
          Mineduc y SENCE. Gratis y sin registro.
        </p>
        <div className={vivo.acciones}>
          <Link href="/datos/carreras" className={vivo.boton}>Ver carreras y sueldos</Link>
          <Link href="/datos/inflacion" className={vivo.boton} data-suave>Calcular mi inflación</Link>
        </div>

        <nav className={s.indice} aria-label="Explorar datos">
          <Link href="/datos/carreras">
            <svg viewBox="0 0 112 40" aria-hidden="true" fill="#3442de">
              {[[8, 24, 5], [22, 17, 4], [24, 31, 6], [39, 22, 9], [55, 10, 4], [57, 29, 5], [70, 20, 7], [85, 18, 4], [106, 21, 5]].map(([cx, cy, r]) => (
                <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />
              ))}
            </svg>
            <strong><CifraViva texto={entero(carrerasMeta.conteos.genericas_unicas)} /></strong>
            <span className={s.que}>Carreras</span>
            <small>Mineduc · {carrerasMeta.edicion}</small>
          </Link>
          <Link href="/datos/inflacion">
            <svg viewBox="0 0 112 40" aria-hidden="true" fill="none" stroke="#e8590c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path className={vivo.trazo} pathLength={1} d={trazado(ipcSerie.slice(-13).map((p) => p.v))} />
            </svg>
            <strong><CifraViva texto={var12 !== null ? variacionPorcentual(var12) : "s/d"} /></strong>
            <span className={s.que}>Inflación anual</span>
            <small>INE · {mesLargo(ultimoIpc.m)}</small>
          </Link>
          <Link href={RUTA_DESEMPLEO}>
            <svg viewBox="0 0 112 40" aria-hidden="true" fill="#0e7a55">
              {tasasRecientes.slice(-12).map((t, i) => (
                <rect key={i} x={i * 9.5} y={40 - (t / topeTasa) * 40} width="6.5" height={(t / topeTasa) * 40} rx="2" />
              ))}
            </svg>
            <strong><CifraViva texto={`${cifra(actual.tasa)} %`} /></strong>
            <span className={s.que}>Desempleo</span>
            <small>INE · {periodo(actual.p)}</small>
          </Link>
        </nav>
      </header>

      <HubCarreras
        genericas={carrerasMeta.conteos.genericas_unicas}
        programas={carrerasMeta.conteos.filas_C}
        edicion={carrerasMeta.edicion}
        medicina={medicina && medicina.ing4 !== null ? { ing4: medicina.ing4, emp1: medicina.emp1 } : null}
      />

      <HubInflacion serie={ipcSerie} var12={var12} rindeHoy={rindeHoy} mesHace12={mesHace12} />

      <HubDesempleo serie={serie} actual={actual} yoy={indicadores.yoy_pp} ranking={RANKING} />

      <HubHerramientas ejemplos={ejemplos} />

      {/* Lectura editorial del panorama laboral */}
      <section aria-labelledby="hub-resumen" className={`${vivo.seccion} ${s.lectura}`}>
        <TitularDoble id="hub-resumen">El mercado laboral, en resumen</TitularDoble>
        <div className={s.prosa}>
          {resumen.map((texto, i) => (
            <p key={texto} className={i === 0 ? s.entrada : undefined}>{texto}</p>
          ))}
            <p>
              El observatorio abierto de Datos Públicos de ProgramBI reúne, limpia y explica series
              oficiales sobre el mercado laboral, la educación superior y el costo de vida en Chile.
              Toda la información proviene directamente de organismos públicos: el Ministerio de
              Educación y su Servicio de Información de Educación Superior (SIES, portal
              mifuturo.cl) para empleabilidad, ingresos y aranceles de carreras; el Instituto
              Nacional de Estadísticas (INE) para la Encuesta Nacional de Empleo (ENE) y el Índice
              de Precios al Consumidor (IPC base 2023 = 100); y el Servicio Nacional de Capacitación
              y Empleo (SENCE) para los registros de formación con Franquicia Tributaria.
            </p>
            <p>
              Cada serie mantiene su calendario oficial de publicación. El IPC se actualiza de forma
              mensual, lo que permite seguir la inflación acumulada en doce meses y calcular pérdidas
              de poder adquisitivo al día. El desempleo del INE se renueva cada trimestre móvil,
              evitando sesgos estacionales al comparar el país y sus dieciséis regiones. En cambio,
              los datos de carreras del SIES y las participaciones de capacitación SENCE corresponden
              a ediciones anuales consolidadas, publicadas una vez que las fuentes oficiales cierran
              el periodo estadístico.
            </p>
            <p>
              Para aprovechar el observatorio según tu decisión, empieza por el{" "}
              <Link
                href="/datos/carreras"
              >
                directorio de carreras y sueldos
              </Link>{" "}
              si buscas comparar ingresos, empleabilidad y costo de estudio; utiliza la{" "}
              <Link
                href="/datos/inflacion"
              >
                calculadora de inflación (IPC)
              </Link>{" "}
              para revisar reajustes de sueldos o contratos; consulta el{" "}
              <Link
                href="/datos/desempleo"
              >
                observatorio de desempleo
              </Link>{" "}
              para evaluar el mercado laboral por región; explora las cifras de{" "}
              <Link
                href="/datos/capacitacion"
              >
                capacitación SENCE
              </Link>{" "}
              para conocer el uso de la franquicia tributaria; o visita la sección de{" "}
              <Link
                href="/datos/codigo"
              >
                código abierto
              </Link>{" "}
              si quieres reproducir estas series en Python.
            </p>
            <p>
              Además del panorama nacional, puedes revisar el desempleo en regiones prioritarias
              como{" "}
              <Link
                href="/datos/desempleo/metropolitana"
              >
                Metropolitana
              </Link>
              ,{" "}
              <Link
                href="/datos/desempleo/valparaiso"
              >
                Valparaíso
              </Link>
              ,{" "}
              <Link
                href="/datos/desempleo/araucania"
              >
                La Araucanía
              </Link>
              ,{" "}
              <Link
                href="/datos/desempleo/los-lagos"
              >
                Los Lagos
              </Link>
              ,{" "}
              <Link
                href="/datos/desempleo/atacama"
              >
                Atacama
              </Link>{" "}
              y{" "}
              <Link
                href="/datos/desempleo/arica-y-parinacota"
              >
                Arica y Parinacota
              </Link>
              . Y si necesitas comparar el mercado laboral y las carreras universitarias o técnicas
              en otros países de la región, accede a los observatorios de{" "}
              <Link
                href="/pe/datos"
              >
                Perú
              </Link>
              ,{" "}
              <Link
                href="/co/datos"
              >
                Colombia
              </Link>
              ,{" "}
              <Link
                href="/mx/datos"
              >
                México
              </Link>{" "}
              y{" "}
              <Link
                href="/ar/datos"
              >
                Argentina
              </Link>
              .
            </p>
          <div className={s.pie}>
            <p>
              ¿Necesitas calcular el ajuste de un contrato o sueldo en planilla? Revisa la guía de{" "}
              <Link href="/guias/reajuste-arriendo-ipc-excel">
                reajuste de arriendo por IPC en Excel
              </Link>{" "}
              con la serie oficial del INE.
            </p>
            <Fuente edicion />
          </div>
        </div>
      </section>

      <CtaDatosPortada className={s.cta} />
    </ConTema>
  );
}
