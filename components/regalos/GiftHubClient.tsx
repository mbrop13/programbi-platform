"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowRight, CalendarDays, ChartNoAxesCombined, ChevronDown, Gift, Mail, MessageCircle, PenLine, Plus, Users } from "lucide-react";
import { usePriceUnlock } from "@/hooks/usePriceUnlock";
import { formatMoneda } from "@/lib/paises/precios";
import { CAMPANA_REGALOS_CONFIG as config } from "@/lib/campanas/regalos-navidad";
import { CLASE_GRATIS_HABILITADA } from "@/config/flags";
import { dedicatorias } from "@/lib/regalos/dedicatorias";
import { trackGiftStart } from "@/lib/analytics/marketing";
import WhatsAppCta from "@/components/marketing/WhatsAppCta";
import { SymbolMark } from "@/components/marketing/public/SymbolMark";
import desktop from "@/components/marketing/public/Desktop.module.css";
import { GiftLetter } from "./GiftLetter";
import { FinAnoRegalo } from "@/components/campanas/FinAno2x1";
import { useFinAno2x1 } from "@/components/campanas/useFinAno2x1";
import s from "./GiftHub.module.css";

export interface GiftHubCourseItem {
  slug: string;
  title: string;
  hours: number;
  level: string;
  start: string;
  price: number;
  originalPrice: number;
}

export interface GiftFaqItem {
  question: string;
  answer: string;
}

const guide: Record<string, { description: string; group: string }> = {
  claude: { description: "Para quien siempre encuentra una forma más rápida de hacer las cosas.", group: "ia" },
  "analisis-de-datos": { description: "Para quien quiere dar el salto a los datos con SQL, Power BI y Python.", group: "datos" },
  python: { description: "Para quien sueña con escribir código y dejar de repetir tareas.", group: "datos" },
  "sql-server": { description: "Para quien quiere consultar bases de datos sin depender de nadie.", group: "datos" },
  "power-bi": { description: "Para quien ve una historia donde otros ven una planilla.", group: "excel" },
  excel: { description: "Para quien quiere dominar las fórmulas y las tablas dinámicas.", group: "excel" },
};

const steps = [
  { icon: PenLine, title: "Hazlo personal", text: "Elige un curso y escribe unas palabras. Puedes partir de una de nuestras dedicatorias." },
  { icon: Mail, title: "Elige el momento", text: "Programa el correo o envíalo al pagar. También recibes un certificado en PDF con QR y sin precio para imprimir." },
  { icon: CalendarDays, title: "Que empiece a su ritmo", text: `Quien recibe el regalo tiene ${config.vigenciaRegaloMeses} meses desde la compra para elegir una fecha disponible del curso.` },
];

export function GiftHubClient({ courses, campaignActive, faqs }: {
  courses: GiftHubCourseItem[];
  campaignActive: boolean;
  faqs: GiftFaqItem[];
}) {
  const { unlocked } = usePriceUnlock();
  const finAno = useFinAno2x1();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [note, setNote] = useState<(typeof dedicatorias)[number]>(dedicatorias[0]);

  useEffect(() => {
    if (!document.cookie.split(";").some((c) => c.trim().startsWith("sb-"))) return;
    import("@/lib/supabase/client").then(({ createClient }) => createClient().auth.getUser())
      .then(({ data }) => setIsLoggedIn(Boolean(data.user)))
      .catch(() => {});
  }, []);

  const canSeePrice = isLoggedIn || unlocked;
  return (
    <div className={`${s.hub} ${desktop.surface}`}>
      {finAno ? (
        <section className={`${s.hero} ${s.finAno}`} aria-labelledby="titulo-regalos">
          <div className={s.copy}>
            <span className={s.offer}><Gift size={16} aria-hidden /> Fin de Año 2×1 · Hasta el 31 dic. · 23:59 Chile</span>
            <h1 id="titulo-regalos">Compra un curso y recibe <em>otro de regalo.</em></h1>
            <p>Para ti o para un amigo. Elige un segundo curso de igual o menor precio y enviaremos el regalo por correo al confirmar el pago.</p>
          </div>
          <GiftLetter note={note} onChoose={setNote} caption="Las dedicatorias están disponibles en las tarjetas individuales." />
          <div className={s.actions}>
            <FinAnoRegalo location="regalo" />
            <a className={s.secondary} href="#cursos-regalo">Ver cursos <ArrowDown size={17} aria-hidden /></a>
          </div>
        </section>
      ) : (
      <section className={s.hero} aria-labelledby="titulo-regalos">
        <div className={s.copy}>
          {campaignActive && (
            <a href="#beneficios" className={s.offer}>
              <Gift size={16} aria-hidden />{config.descuentoRegaloPct}% extra al regalar <span>·</span> {config.finTextoCorto}
            </a>
          )}
          <h1 id="titulo-regalos">Regala un curso<br />y un <em>«creo en ti»<svg viewBox="0 0 300 25" preserveAspectRatio="none" aria-hidden>
            <path d="M5 20 Q120 -8 295 12 Q133 4 9 24Z" fill="currentColor" />
          </svg></em></h1>
          <p>Para celebrar un logro, un cumpleaños o simplemente porque sí. Envía un curso en vivo con tus propias palabras.</p>
        </div>
        <GiftLetter note={note} onChoose={setNote} />
        <div className={s.actions}>
          <a className={s.primary} href="#cursos-regalo">Elegir un curso <ArrowDown size={18} aria-hidden /></a>
          <a className={s.secondary} href="#como-funciona">Cómo funciona</a>
        </div>
      </section>
      )}

      <section id="cursos-regalo" className={s.catalog}>
        <h2>¿Qué le gustaría aprender?</h2>
        <p>Clases en vivo por Zoom. Tú eliges el curso y esa persona elige cuándo empezar.</p>
        {finAno ? (
          <p id="beneficios" className={s.deal}>
            <Gift size={18} aria-hidden />
            <span><strong>Elige «Quiero el 2×1» para incluir tu segundo curso gratis.</strong> Los precios y el botón «Regalar» corresponden a una tarjeta individual.</span>
          </p>
        ) : campaignActive && (
          <p id="beneficios" className={s.deal}>
            <Gift size={18} aria-hidden />
            <span><strong>{config.descuentoRegaloPct}% de descuento extra</strong> al regalar {config.finTextoCorto}. Recibe un cupón del {config.cuponCompradorPct}% para tu próxima compra, válido por {config.cuponCompradorVigenciaDias} días.</span>
          </p>
        )}
        {!canSeePrice && courses.length > 0 && <p className={s.priceNote}>Ingresa tus datos al elegir un curso para ver el precio.</p>}
        <div className={s.grid}>
          {courses.map((course) => {
            const { slug, title, level } = course;
            const params = new URLSearchParams({ curso: slug, nivel: level, motivo: note.id });
            return (
              <article key={slug} data-course={slug} className={s.course}>
                <div className={s.scene} aria-hidden>
                  <div className={s.ticket}>
                    <span className={s.mark}>
                      {["power-bi", "excel", "sql-server", "python", "claude"].includes(slug)
                        ? <SymbolMark slug={slug} id={`hub-${slug}`} />
                        : <ChartNoAxesCombined size={24} />}
                    </span>
                    <strong>{title}</strong>
                    <span className={s.subtitle}>Tarjeta regalo</span>
                    <span className={s.wrap}><i /></span>
                  </div>
                </div>
                <div className={s.info}>
                  <h3>{title}</h3>
                  <p>{guide[slug]?.description ?? "Un curso en vivo para practicar y aprender con ejemplos reales."}</p>
                  <small>{level} · {course.hours} h · Próximo inicio {course.start}</small>
                  {canSeePrice && (
                    <div className={s.price}>
                      {formatMoneda("cl", course.price)}
                      {course.originalPrice > course.price && <del>{formatMoneda("cl", course.originalPrice)}</del>}
                    </div>
                  )}
                  <div className={s.links}>
                    {finAno && <FinAnoRegalo courseSlug={slug} courseTitle={title} location="tarjeta" />}
                    <Link href={`/regalo/comprar?${params}`} aria-label={`Regalar ${title}`}
                      onClick={() => trackGiftStart({ course_slug: slug, location: `hub_group_${guide[slug]?.group ?? "especialidades"}` })}
                      className={s.primary}>
                      Regalar <ArrowRight size={16} aria-hidden />
                    </Link>
                    <Link href={`/cursos/${slug}`} aria-label={`Ver temario de ${title}`} className={s.textLink}>Ver temario</Link>
                  </div>
                </div>
              </article>
            );
          })}
          {!courses.length && <p>En este momento no hay cursos con fechas disponibles. <Link href="/cursos">Ver el catálogo</Link></p>}
          <aside className={s.teams}>
            <Users size={32} strokeWidth={1.6} aria-hidden />
            <h3>Un regalo para todo el equipo</h3>
            <p>Desde cinco cursos puedes solicitar una cotización por volumen con factura.</p>
            <Link href="/empresas" className={s.primary}>Cotizar para empresas <ArrowRight size={16} aria-hidden /></Link>
            <WhatsAppCta page="/regalo" intent="empresas" country="cl" ctaPosition="otros"
              customText="Hola, quiero cotizar regalos corporativos (5 o más cursos) para mi equipo." className={s.textLink}>
              <MessageCircle size={16} aria-hidden />Consultar por WhatsApp
            </WhatsAppCta>
          </aside>
        </div>
      </section>

      <section id="como-funciona" className={s.steps}>
        <h2>{finAno ? "Cómo regalar una tarjeta individual" : "Cómo funciona"}</h2>
        <ol>{steps.map(({ icon: Icon, title, text }) => (
          <li key={title}><Icon size={26} strokeWidth={1.7} aria-hidden /><h3>{title}</h3><p>{text}</p></li>
        ))}</ol>
        {CLASE_GRATIS_HABILITADA && (
          <Link className={s.textLink} href="/clase-gratis">Conoce una clase gratis <ArrowRight size={16} aria-hidden /></Link>
        )}
      </section>

      <section className={s.faq}>
        <h2>Preguntas frecuentes</h2>
        <div>{faqs.map(({ question, answer }) => (
          <details key={question}>
            <summary>{question}<Plus size={22} aria-hidden /></summary>
            <p>{answer}</p>
          </details>
        ))}</div>
      </section>
      <div className={s.end}>
        <a className={s.primary} href="#cursos-regalo">Elegir un curso <ChevronDown size={18} className="rotate-180" aria-hidden /></a>
      </div>
    </div>
  );
}
