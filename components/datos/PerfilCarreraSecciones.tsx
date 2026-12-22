import Link from "@/components/datos/EnlaceNavegacionDatos";
import { Check, Minus } from "lucide-react";
import { TitularDoble } from "@/components/datos/vivo/Vivo";
import v from "@/components/datos/vivo/vivo.module.css";
import s from "@/components/datos/vivo/Ficha.module.css";
import type { CarreraRecord } from "@/lib/datos/carreras";
import type { ContextoComparativoFicha } from "@/lib/datos/textos-carreras";
import { anosDesdeSemestres, pesos, porcentaje } from "@/lib/datos/formato";
import { sujetoCarrera, type PerfilCarrera } from "@/lib/datos/perfiles-carreras";

/** Accesos rápidos bajo el hero: saltan a cada bloque de la ficha. */
export function NavegacionFicha({ conPerfil }: { conPerfil: boolean }) {
  const enlaces = [
    { href: "#cifras", label: "Sueldo y empleo" },
    ...(conPerfil
      ? [
          { href: "#que-hace", label: "¿Qué hace?" },
          { href: "#es-para-ti", label: "¿Es para ti?" },
        ]
      : []),
    { href: "#parecidas", label: "Carreras parecidas" },
    { href: "#preguntas", label: "Preguntas" },
  ];
  return (
    <nav aria-label="Secciones de la ficha" className={s.indice}>
      <ul>
        {enlaces.map((e) => (
          <li key={e.href}>
            <a href={e.href}>{e.label}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Chips({ items, tono = "neutro" }: { items: string[]; tono?: "neutro" | "azul" }) {
  return (
    <ul className={s.chips} data-tono={tono}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

/** «¿Qué hace un/a …?»: día a día, dónde trabaja, ramos y habilidades. */
export function SobreLaCarrera({
  carrera,
  perfil,
}: {
  carrera: CarreraRecord;
  perfil: PerfilCarrera;
}) {
  return (
    <section id="que-hace" aria-labelledby="que-hace-titulo" className={s.seccion}>
      <div className={s.cabeza}>
        <TitularDoble id="que-hace-titulo" gris="Su día a día y lo que se aprende.">
          ¿Qué hace {sujetoCarrera(carrera)}?
        </TitularDoble>
      </div>
      <p className={s.queHace}>{perfil.queHace}</p>

      <ol className={`${s.tareas} ${v.revelar}`} aria-label="Su día a día" tabIndex={0}>
        {perfil.tareas.map((tarea) => (
          <li key={tarea}>{tarea}</li>
        ))}
      </ol>

      <div className={s.listas}>
        <div>
          <h3>Dónde trabaja</h3>
          <Chips items={perfil.dondeTrabaja} />
        </div>
        <div>
          <h3>Ramos que vas a ver</h3>
          <Chips items={perfil.ramos} />
        </div>
        <div>
          <h3>Habilidades que desarrollas</h3>
          <Chips items={perfil.habilidades} tono="azul" />
        </div>
      </div>
    </section>
  );
}

/** «¿Deberías estudiar …?»: para quién es, para quién no y las cifras clave. */
export function EsParaTi({
  carrera,
  ctx,
  perfil,
  slugComparar,
}: {
  carrera: CarreraRecord;
  ctx: ContextoComparativoFicha;
  perfil: PerfilCarrera;
  slugComparar?: string;
}) {
  const { data } = ctx;
  const cifras = [
    { label: "Sueldo al 4.º año", valor: data.ing[3] ? pesos(data.ing[3]) : null },
    { label: "Empleabilidad 1.er año", valor: data.emp1 !== null ? porcentaje(data.emp1) : null },
    { label: "Duración real", valor: data.dur_real ? anosDesdeSemestres(data.dur_real) : null },
  ].filter((c): c is { label: string; valor: string } => c.valor !== null);

  const hrefComparar = slugComparar
    ? `/datos/carreras/comparar?c=${encodeURIComponent(`${carrera.slug},${slugComparar}`)}`
    : `/datos/carreras/comparar?c=${encodeURIComponent(carrera.slug)}`;

  return (
    <section id="es-para-ti" aria-labelledby="es-para-ti-titulo" className={s.seccion}>
      <div className={`${s.cabeza} ${s.centrada}`}>
        <TitularDoble id="es-para-ti-titulo">¿Deberías estudiar {carrera.nombre}?</TitularDoble>
        <p>Revisa si te identificas con estos rasgos y míralo junto con las cifras oficiales.</p>
      </div>

      <div className={`${s.versus} ${v.revelar}`} tabIndex={0} role="group" aria-label="Para quién es y para quién no">
        <div>
          <h3 className={s.subtitulo}>Te puede gustar si…</h3>
          <ul>
            {perfil.paraQuien.map((item) => (
              <li key={item}>
                <Check aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className={s.subtitulo}>Quizás no es para ti</h3>
          <ul>
            {perfil.noEsParaTi.map((item) => (
              <li key={item}>
                <Minus aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {cifras.length > 0 ? (
        <dl className={s.resumenCifras}>
          {cifras.map((c) => (
            <div key={c.label}>
              <dt>{c.label}</dt>
              <dd>{c.valor}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      <div className={s.acciones}>
        <Link href={hrefComparar} data-principal="">
          Compárala con otra carrera
        </Link>
        <Link href="/datos/carreras/test">¿No estás seguro? Haz el test vocacional</Link>
      </div>
    </section>
  );
}
