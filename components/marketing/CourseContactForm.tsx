"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, FileText } from "lucide-react";
import type { Course } from "@/lib/data/courses";
import { getAntiBotFields, honeypotStyle } from "@/lib/antibot";
import { captureAndReadAttribution } from "@/lib/utm";
import { trackLeadSubmit, trackTemario } from "@/lib/analytics/marketing";
import { readClientPricingVariant } from "@/lib/experiments/cookie";
import WhatsAppCta from "@/components/marketing/WhatsAppCta";
import { usePaisRuta } from "@/lib/paises/cliente";
import { COUNTRIES as COUNTRY_CONFIGS } from "@/lib/context/CountryContext";
import { usePriceUnlock } from "@/hooks/usePriceUnlock";
import { courseBrochureUrl } from "@/lib/pricing-gate";
import { courseCheckoutUrl, whatsappTextoCursoIA } from "./course-lead-helpers";

type CourseLeadType = "personal" | "empresa";

const DIAL_COUNTRIES = [
  { code: "+56", iso: "cl", name: "Chile" },
  { code: "+52", iso: "mx", name: "México" },
  { code: "+54", iso: "ar", name: "Argentina" },
  { code: "+57", iso: "co", name: "Colombia" },
  { code: "+51", iso: "pe", name: "Perú" },
  { code: "+593", iso: "ec", name: "Ecuador" },
  { code: "+507", iso: "pa", name: "Panamá" },
  { code: "+58", iso: "ve", name: "Venezuela" },
  { code: "+598", iso: "uy", name: "Uruguay" },
  { code: "+595", iso: "py", name: "Paraguay" },
  { code: "+591", iso: "bo", name: "Bolivia" },
  { code: "+502", iso: "gt", name: "Guatemala" },
  { code: "+506", iso: "cr", name: "Costa Rica" },
  { code: "+503", iso: "sv", name: "El Salvador" },
  { code: "+504", iso: "hn", name: "Honduras" },
  { code: "+505", iso: "ni", name: "Nicaragua" },
  { code: "+1", iso: "do", name: "Rep. Dominicana" },
  { code: "+34", iso: "es", name: "España" },
  { code: "+1", iso: "us", name: "EE.UU." },
];

const ENTERPRISE_SERVICES = [
  "Capacitación In-Company",
  "Dashboards Personalizados",
  "Automatización de Procesos",
  "Consultoría en Datos",
  "Mentoría Corporativa",
];

function phoneCodeFor(iso: string) {
  return COUNTRY_CONFIGS.find((country) => country.iso === iso)?.phoneCode || "+56";
}

function withDialCode(raw: string, code: string) {
  const trimmed = raw.trim();
  if (trimmed.startsWith("+")) return trimmed.replace(/\s/g, "");
  return `${code}${trimmed.replace(/\D/g, "")}`;
}

async function submitCourseLead({
  course,
  pais,
  leadType,
  name,
  email,
  whatsapp = null,
  message = null,
  company = null,
  position = null,
  selectedCourses,
  formLoadedAt,
  honeypot = "",
  source,
}: {
  course: Course;
  pais: string;
  leadType: CourseLeadType;
  name: string;
  email: string;
  whatsapp?: string | null;
  message?: string | null;
  company?: string | null;
  position?: string | null;
  selectedCourses?: string[];
  formLoadedAt: number;
  honeypot?: string;
  source: string;
}) {
  const payload: Record<string, unknown> = {
    name,
    email,
    whatsapp: whatsapp || null,
    message: message || null,
    sourceCourse: course.title,
    selectedCourses:
      selectedCourses && selectedCourses.length > 0 ? selectedCourses : [course.title],
    leadType,
    pricingVariant: readClientPricingVariant(),
    pais,
    ...captureAndReadAttribution(),
    ...getAntiBotFields(formLoadedAt, honeypot),
  };
  if (leadType === "empresa") {
    payload.company = company || null;
    payload.position = position || null;
  }
  const res = await fetch("/api/leads/create", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Error submitting form");
  trackLeadSubmit(leadType, source, course.slug, {
    form_name: source,
    country: pais,
  });
}

/**
 * Formulario de contacto / cotización al pie de la ficha de curso.
 */
export default function CourseContactForm({ course }: { course: Course }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedEmail, setSubmittedEmail] = useState("");
  const [contactType, setContactType] = useState<CourseLeadType>("personal");
  const [selectedServices, setSelectedServices] = useState<string[]>(["Capacitación In-Company"]);
  const [honeypot, setHoneypot] = useState("");
  const [showPrefixDropdown, setShowPrefixDropdown] = useState(false);
  const formLoadedAt = useRef(Date.now());
  const pais = usePaisRuta();
  const { unlock } = usePriceUnlock();
  const [phonePrefix, setPhonePrefix] = useState(() => phoneCodeFor(pais));

  useEffect(() => {
    setPhonePrefix(phoneCodeFor(pais));
  }, [pais]);

  const fieldClass =
    "h-12 w-full rounded-xl border border-line-strong bg-paper px-3 text-base text-ink placeholder:text-faint";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const rawWhatsapp = String(formData.get("whatsapp") || "").trim();
    const whatsapp = rawWhatsapp ? withDialCode(rawWhatsapp, phonePrefix) : "";
    const nombre = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const company = String(formData.get("company") || "").trim();

    if (nombre.length < 2) {
      setFormError("Escribe tu nombre completo.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setFormError("Escribe un correo electrónico válido.");
      return;
    }
    // Obligatorio en todos los países.
    if (rawWhatsapp.replace(/\D/g, "").length < 7) {
      setFormError("Escribe tu teléfono o WhatsApp con al menos 7 dígitos.");
      return;
    }
    if (contactType === "empresa" && company.length < 2) {
      setFormError("Indica el nombre de tu empresa.");
      return;
    }

    setFormError(null);
    setIsSubmitting(true);
    try {
      // Particular: abrir el brochure y desbloquear precios de inmediato, de
      // forma sincrónica dentro del handler para que el navegador no lo trate
      // como popup.
      if (contactType === "personal") {
        window.open(courseBrochureUrl(course.slug, pais), "_blank", "noopener,noreferrer");
        unlock({ name: nombre, email, whatsapp });
      }

      await submitCourseLead({
        course,
        pais,
        leadType: contactType,
        name: nombre,
        email,
        whatsapp: whatsapp || null,
        message: formData.get("message")
          ? String(formData.get("message"))
          : contactType === "personal"
            ? "Descargó Brochure PDF con precios"
            : null,
        company: formData.get("company") ? String(formData.get("company")) : null,
        position: formData.get("position") ? String(formData.get("position")) : null,
        selectedCourses: contactType === "personal" ? [course.title] : selectedServices,
        formLoadedAt: formLoadedAt.current,
        honeypot,
        source: "course_detail_cotizar",
      });
      setSubmittedEmail(email);
      setIsSuccess(true);
    } catch {
      alert("Hubo un problema al enviar tu solicitud. Inténtalo de nuevo.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const isPersonal = contactType === "personal";

  return (
    <section id="cotizar" className="border-t border-line bg-canvas">
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 lg:grid-cols-2">
        <div className="px-4 py-16 sm:px-6 lg:px-16 lg:py-24">
          <h2 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {isPersonal ? "¿Necesitas ayuda?" : "Para empresas"}
          </h2>
          <p className="mt-4 max-w-[36rem] text-base leading-relaxed text-mute">
            {isPersonal
              ? "Escríbenos si tienes dudas del curso. Al enviar el formulario abrimos el temario con precios, fechas y docentes, y te llega el detalle por correo."
              : "Programas in-company, dashboards y automatización para tu equipo."}
          </p>
        </div>

        <div className="border-t border-line px-4 py-16 sm:px-6 lg:border-t-0 lg:border-l lg:px-16 lg:py-24">
          {isSuccess ? (
            <div className="rounded-2xl border border-line bg-paper px-5 py-6">
              <p className="text-[11px] font-semibold tracking-[0.16em] text-faint uppercase">
                {isPersonal ? "Correo enviado" : "Cotización enviada"}
              </p>
              <p className="mt-2 text-base font-semibold text-ink">
                {isPersonal ? "Te enviamos un correo" : "Revisa tu correo"}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-mute">
                {isPersonal
                  ? `Revisa ${submittedEmail || "tu correo"}. Ahí va la información del curso.`
                  : `Te enviamos la confirmación${submittedEmail ? ` a ${submittedEmail}` : ""}. Un asesor te escribe con la propuesta para tu equipo.`}
              </p>
              {isPersonal ? (
                <>
                  <a
                    href={courseBrochureUrl(course.slug, pais)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackTemario({
                        action: "view",
                        course: course.slug,
                        country: pais,
                        location: "ficha_contacto",
                      })
                    }
                    className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-ink text-sm font-semibold text-canvas no-underline"
                  >
                    <FileText size={16} /> Abrir temario y precios (PDF)
                  </a>
                  <Link
                    href={courseCheckoutUrl(course.slug, undefined, pais)}
                    className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-line bg-canvas text-sm font-medium text-ink no-underline hover:bg-wash"
                  >
                    Ir a Inscripción / Pago <ArrowRight size={16} />
                  </Link>
                </>
              ) : null}
              <WhatsAppCta
                page={`/cursos/${course.slug}`}
                intent={isPersonal ? "curso" : "empresas"}
                course={course.title}
                courseSlug={course.slug}
                country={pais}
                ctaPosition="curso_ayuda"
                customText={isPersonal ? whatsappTextoCursoIA(course, pais) : undefined}
                className="mt-4 inline-flex h-11 items-center rounded-full bg-ink px-6 text-sm font-semibold text-canvas no-underline"
              >
                Escribir por WhatsApp
              </WhatsAppCta>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="max-w-[36rem] space-y-5" noValidate>
              <div className="flex gap-1 rounded-full border border-line bg-wash p-1">
                <button
                  type="button"
                  onClick={() => setContactType("personal")}
                  className={`flex-1 rounded-full py-2 text-sm font-semibold ${isPersonal ? "bg-ink text-canvas" : "text-mute"}`}
                >
                  Particular
                </button>
                <button
                  type="button"
                  onClick={() => setContactType("empresa")}
                  className={`flex-1 rounded-full py-2 text-sm font-semibold ${!isPersonal ? "bg-ink text-canvas" : "text-mute"}`}
                >
                  Empresa
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <label htmlFor="course-name" className="text-sm font-medium text-ink">
                    Nombre
                  </label>
                  <input id="course-name" name="name" required autoComplete="name" className={fieldClass} />
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="course-email" className="text-sm font-medium text-ink">
                    Email
                  </label>
                  <input id="course-email" name="email" type="email" required autoComplete="email" className={fieldClass} />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="course-whatsapp" className="text-sm font-medium text-ink">
                  Teléfono o WhatsApp
                </label>
                <div className="flex">
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowPrefixDropdown((v) => !v)}
                      className="inline-flex h-12 items-center gap-1.5 rounded-l-xl border border-r-0 border-line-strong bg-paper px-3 text-sm text-ink"
                    >
                      {phonePrefix}
                      <ChevronDown size={14} className="text-faint" />
                    </button>
                    {showPrefixDropdown && (
                      <>
                        <div className="fixed inset-0 z-10" onClick={() => setShowPrefixDropdown(false)} />
                        <div className="absolute top-full left-0 z-20 mt-1 max-h-56 w-52 overflow-y-auto rounded-xl border border-line bg-paper py-1">
                          {DIAL_COUNTRIES.map((c, idx) => (
                            <button
                              key={`${c.iso}-${idx}`}
                              type="button"
                              onClick={() => {
                                setPhonePrefix(c.code);
                                setShowPrefixDropdown(false);
                              }}
                              className="flex w-full items-center justify-between px-3 py-2 text-left text-sm text-ink hover:bg-wash"
                            >
                              <span>{c.name}</span>
                              <span className="text-mute">{c.code}</span>
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                  <input
                    id="course-whatsapp"
                    name="whatsapp"
                    type="tel"
                    required
                    autoComplete="tel"
                    className="h-12 min-w-0 flex-1 rounded-r-xl border border-line-strong bg-paper px-3 text-base text-ink"
                  />
                </div>
              </div>

              {!isPersonal && (
                <>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-2">
                      <label htmlFor="company" className="text-sm font-medium text-ink">
                        Empresa
                      </label>
                      <input id="company" name="company" required className={fieldClass} />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label htmlFor="position" className="text-sm font-medium text-ink">
                        Cargo <span className="font-normal text-mute">(opcional)</span>
                      </label>
                      <input id="position" name="position" className={fieldClass} />
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <p className="text-sm font-medium text-ink">Servicios <span className="font-normal text-mute">(opcional)</span></p>
                    <div className="flex flex-wrap gap-2">
                      {ENTERPRISE_SERVICES.map((service) => {
                        const selected = selectedServices.includes(service);
                        return (
                          <button
                            key={service}
                            type="button"
                            onClick={() =>
                              setSelectedServices((prev) =>
                                prev.includes(service) ? prev.filter((s) => s !== service) : [...prev, service]
                              )
                            }
                            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                              selected ? "bg-ink text-canvas" : "border border-line bg-paper text-ink"
                            }`}
                          >
                            {service}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              {!isPersonal ? (
                <div className="flex flex-col gap-2">
                  <label htmlFor="course-message" className="text-sm font-medium text-ink">
                    Mensaje <span className="font-normal text-mute">(opcional)</span>
                  </label>
                  <textarea
                    id="course-message"
                    name="message"
                    rows={4}
                    className="rounded-xl border border-line-strong bg-paper px-3 py-3 text-base text-ink"
                  />
                </div>
              ) : null}

              <div style={honeypotStyle} aria-hidden>
                <input
                  type="text"
                  name="_website"
                  autoComplete="off"
                  tabIndex={-1}
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              {formError ? (
                <p role="alert" className="text-sm font-medium text-red-700">
                  {formError}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex h-12 items-center justify-center rounded-full bg-ink px-8 text-base font-semibold text-canvas transition-transform active:scale-[0.98] disabled:opacity-60"
              >
                {isSubmitting ? "Enviando…" : isPersonal ? "Enviar" : "Solicitar propuesta"}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
