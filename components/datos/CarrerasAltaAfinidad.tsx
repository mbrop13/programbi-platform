import Link from "@/components/datos/EnlaceNavegacionDatos";
import s from "./CarrerasAltaAfinidad.module.css";

const CARRERAS_ALTA_AFINIDAD = [
  {
    slug: "ingenieria-comercial",
    nombre: "Ingeniería Comercial",
    enfoque: "Power BI y Excel",
  },
  {
    slug: "ingenieria-industrial",
    nombre: "Ingeniería Industrial",
    enfoque: "Power BI y Análisis de Datos",
  },
  {
    slug: "ingenieria-civil-industrial",
    nombre: "Ingeniería Civil Industrial",
    enfoque: "Power BI y Análisis de Datos",
  },
  {
    slug: "contador-auditor",
    nombre: "Contador Auditor",
    enfoque: "Excel y Power BI",
  },
  {
    slug: "ingenieria-en-computacion-e-informatica",
    nombre: "Ingeniería en Computación e Informática",
    enfoque: "SQL Server, Python y Datos",
  },
] as const;

/** Bloque SSR con enlaces directos a las 5 fichas de carreras con mayor afinidad a datos, Power BI y SQL. */
export function CarrerasAltaAfinidad() {
  return (
    <section aria-labelledby="carreras-alta-afinidad-titulo" className={s.bloque}>
      <div>
        <h2 id="carreras-alta-afinidad-titulo" className={s.titulo}>
          Carreras con alta afinidad a datos, Power BI y SQL
        </h2>
        <p className={s.texto}>
          Revisa sueldos, empleabilidad y aranceles de las carreras donde el análisis de datos,
          Power BI y SQL tienen mayor demanda laboral en Chile.
        </p>
      </div>

      <ul className={s.lista}>
        {CARRERAS_ALTA_AFINIDAD.map((carrera) => (
          <li key={carrera.slug}>
            <Link href={`/datos/carreras/${carrera.slug}`}>
              <span className={s.nombre}>{carrera.nombre}</span>
              <span className={s.enfoque}>{carrera.enfoque}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
