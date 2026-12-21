import type { Metadata } from "next";
import { getCheckoutCatalog } from "@/lib/pago/catalogo";
import { resolverPrecioClp } from "@/lib/pago/precio-clp";
import { giftCatalog } from "@/lib/regalos/catalogo";
import { calcularPrecioRegalo } from "@/lib/regalos/pricing";
import {
  CAMPANA_REGALOS_CONFIG,
  campanaRegalosActiva,
} from "@/lib/campanas/regalos-navidad";
import { SITE_URL, tituloSeo } from "@/lib/seo";
import { ogImageUrl } from "@/lib/og/url";
import { textoCuotas } from "@/config/cuotas";
import { GiftHubClient, type GiftFaqItem, type GiftHubCourseItem } from "@/components/regalos/GiftHubClient";

export const revalidate = 300;

const OG_IMAGE = ogImageUrl({
  kicker: "Regalos ProgramBI",
  title: "Regala un curso en vivo de datos e IA",
  description:
    "Elige el curso, programa el envío y entrega un certificado PDF imprimible. Vigencia de 12 meses.",
  tags: ["En vivo", "12 meses", "Certificado PDF"],
  path: "/regalo",
  theme: "paper",
});

export const metadata: Metadata = {
  title: { absolute: tituloSeo("Regala un curso en vivo") },
  description:
    "Regala un curso en vivo de datos o IA con una dedicatoria personal. Envíalo por correo cuando quieras. La persona tiene 12 meses para activarlo.",
  alternates: { canonical: `${SITE_URL}/regalo` },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Regala un curso en vivo de ProgramBI",
    description:
      "Celebra un cumpleaños, un logro o un día cualquiera con un curso en vivo y una dedicatoria personal.",
    url: `${SITE_URL}/regalo`,
    type: "website",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Regala un curso en vivo en ProgramBI" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Regala un curso en vivo de ProgramBI",
    description:
      "Entrega inmediata o programada con certificado PDF imprimible y 12 meses para activar.",
    images: [OG_IMAGE],
  },
};

function buildFaqs(): GiftFaqItem[] {
  const cuotas = textoCuotas("cl");
  return [
    {
      question: "¿Qué curso recibe la persona?",
      answer:
        "Recibe el curso que elijas y puede escoger entre sus fechas de inicio disponibles. El regalo no se puede cambiar por otro curso.",
    },
    {
      question: "¿Cuánto tiempo tiene para activarlo?",
      answer: `Tiene ${CAMPANA_REGALOS_CONFIG.vigenciaRegaloMeses} meses desde la fecha de compra para abrir su regalo y seleccionar la fecha de inicio.`,
    },
    {
      question: "¿Puedo elegir el día y la hora de entrega?",
      answer:
        "Sí. Puedes enviarlo apenas se confirme el pago o programar el correo para el día y la hora que prefieras, en horario de Chile continental.",
    },
    {
      question: "¿Qué pasa si me equivoco en el correo del destinatario?",
      answer:
        "Mientras el regalo no haya sido abierto, puedes corregir el correo del destinatario desde el enlace incluido en tu correo de confirmación, desde la página de confirmación o escribiéndonos por WhatsApp.",
    },
    {
      question: "¿Se puede pagar en cuotas?",
      answer: cuotas
        ? `Sí, puedes pagar en ${cuotas} a través de Mercado Pago según los medios habilitados en tu país.`
        : "Puedes pagar con los medios habilitados en Mercado Pago al momento del checkout.",
    },
    {
      question: "¿Entregan factura para empresas?",
      answer:
        "Sí, para compras corporativas de 5 o más regalos emitimos factura y preparamos una cotización por volumen a través de nuestra página de empresas o por WhatsApp.",
    },
    {
      question: "¿Qué ocurre si la persona no abre el regalo de inmediato?",
      answer:
        "Si pasan 14 días desde la entrega sin activar el curso, enviamos un recordatorio automático al destinatario y otro aviso 30 días antes de cumplir los 12 meses de vigencia.",
    },
  ];
}

export default async function RegaloHubPage() {
  const faqs = buildFaqs();
  const campaignActive = campanaRegalosActiva();
  const { schedules, promotions, priceOverrides } = await getCheckoutCatalog();
  const courses: GiftHubCourseItem[] = giftCatalog(schedules, "America/Santiago").map(({ slug, title, levels }) => {
    const level = levels[0];
    const price = resolverPrecioClp(slug, level.price, level.name, priceOverrides, promotions);
    const gift = calcularPrecioRegalo({
      basePrice: price.originalPrice || level.price,
      promoPrice: price.finalPrice,
      campanaActiva: campaignActive,
      descuentoRegaloPct: CAMPANA_REGALOS_CONFIG.descuentoRegaloPct,
      permitirAcumular: CAMPANA_REGALOS_CONFIG.permitirAcumular,
    });
    return {
      slug, title, hours: level.hours, level: level.name,
      start: new Date(level.start + "T12:00:00Z").toLocaleDateString("es-CL", {
        day: "numeric", month: "short", timeZone: "UTC",
      }),
      price: gift.finalPrice, originalPrice: gift.basePrice,
    };
  });

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Inicio", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Regalos", item: `${SITE_URL}/regalo` },
    ],
  };

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
      />
      <GiftHubClient
        courses={courses}
        campaignActive={campaignActive}
        faqs={faqs}
      />
    </>
  );
}
