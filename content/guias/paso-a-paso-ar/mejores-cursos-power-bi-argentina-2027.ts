import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_GUIAS } from "@/lib/leads-magnet";

export const guia: GuiaPasoAPaso = {
  slug: "mejores-cursos-power-bi-argentina-2027",
  pais: "ar",
  title: "Mejores cursos de Power BI en Argentina (2027): comparativa",
  meta: "Los mejores cursos de Power BI en Argentina en 2027: formato, duración, certificado y para quién es cada uno. Comparativa con criterios y fuentes.",
  h1: "Mejores cursos de Power BI en Argentina (2027)",
  subtitle:
    "Comparamos las alternativas verificadas para aprender Power BI desde Argentina (cursos en vivo, diplomatura UTN BA, UADE y plataformas gratuitas) con fuentes específicas.",
  keywordPrincipal: "curso power bi argentina",
  keywords: ["mejores cursos power bi argentina 2027", "curso power bi argentina", "diplomatura power bi utn"],
  curso: "power-bi",
  herramienta: "Power BI",
  nivel: "Básico",
  published: "2026-12-15",
  updated: "2026-12-15",
  totalTimeIso: "PT14M",
  omitirHowTo: true,
  fuentesConsultadas: "2026-12-15",
  en30Segundos: {
    queLogras: "Comparar cursos en vivo, diplomaturas universitarias y opciones gratuitas de Power BI verificadas en Argentina.",
    herramienta: "Power BI",
    tiempo: "14 min",
    bullets: [
      "Comparativa verificada con URL específica por institución (consultada el 15 de diciembre de 2026)",
      "Incluye ProgramBI, UTN Buenos Aires e-Learning, UADE, Coderhouse y Microsoft Learn",
      "Checklist descargable en Excel, clase gratis y 3 cuotas sin interés",
    ],
  },
  rutaVisual: [
    { numero: 1, titulo: "Criterios", resumen: "Qué evaluamos", anchorId: "criterios-evaluacion-ar", icono: "settings" },
    { numero: 2, titulo: "Tabla", resumen: "Formato y duración", anchorId: "tabla-comparativa-ar", icono: "table" },
    { numero: 3, titulo: "En vivo", resumen: "Con profesor", anchorId: "cursos-en-vivo-ar", icono: "sparkles" },
    { numero: 4, titulo: "Gratis", resumen: "Autoguiados", anchorId: "cursos-gratuitos-ar", icono: "layers" },
    { numero: 5, titulo: "Universidades", resumen: "UTN BA y UADE", anchorId: "universidades-ar", icono: "file" },
    { numero: 6, titulo: "Cuál elegir", resumen: "Según objetivo", anchorId: "cual-elegir-ar", icono: "check" },
  ],
  requisitos: {
    version: "Power BI Desktop (Windows)",
    lista: ["Computador con Windows", "Ganas de automatizar reportes y tableros"],
    compatibilidadMacWeb: "Power BI Desktop corre en Windows.",
  },
  secciones: [
    {
      id: "criterios-evaluacion-ar",
      titulo: "Cómo evaluamos los cursos: criterios y fecha de revisión",
      parrafos: [
        "Evaluamos modalidad, duración informada, idioma y certificación directamente desde las URLs oficiales de cada institución al 15 de diciembre de 2026, sin puntajes inventados ni precios publicados.",
      ],
    },
    {
      id: "tabla-comparativa-ar",
      titulo: "Tabla comparativa: modalidad, duración, certificado y formato (con fuente y fecha)",
      parrafos: [
        "Comparativa de alternativas verificadas en Argentina:",
      ],
      tabla: {
        caption: "Cursos de Power BI en Argentina (fuentes oficiales consultadas el 15-12-2026).",
        encabezados: ["Proveedor", "Modalidad", "Duración", "Certificado", "Idioma"],
        filas: [
          ["ProgramBI", "En vivo por Zoom con profesor", "20 h por nivel (Básico, Intermedio, Avanzado)", "Certificado de aprobación", "Español"],
          ["UTN Buenos Aires (e-Learning)", "A distancia / campus virtual", "25 lecciones (Inicial + Avanzado)", "Certificado universitario UTN BA", "Español"],
          ["UADE", "Presencial / En vivo online", "Corta a mediana duración", "Certificado UADE", "Español"],
          ["Coderhouse", "En vivo (1 clase semanal de 2 h)", "≈10 h (5 semanas)", "Certificado de aprobación", "Español"],
          ["Microsoft Learn", "Gratuito autoguiado", "A tu ritmo", "Insignias digitales (PL-300 aparte)", "Español"],
        ],
      },
      ctaClaseGratisDespuesDeTabla: true,
    },
    {
      id: "cursos-en-vivo-ar",
      titulo: "Cursos en vivo con profesor",
      parrafos: [
        "En clases en vivo trabajás con feedback directo sobre Power Query, modelo estrella y DAX. Podés comparar las opciones locales en [ProgramBI vs Coderhouse](/ar/versus/programbi-vs-coderhouse-power-bi).",
      ],
    },
    {
      id: "cursos-gratuitos-ar",
      titulo: "Cursos gratuitos y autoguiados",
      parrafos: [
        "Microsoft Learn ofrece las rutas oficiales gratuitas de Power BI y la guía del examen PL-300 en español. Opciones por becas como Santander Open Academy dependen de convocatorias periódicas abiertas.",
      ],
    },
    {
      id: "universidades-ar",
      titulo: "Universidades y diplomados en Argentina",
      parrafos: [
        "El Centro de e-Learning de la UTN Buenos Aires dicta la Diplomatura en Microsoft Power BI (25 lecciones entre Inicial y Avanzado) con certificado universitario. UADE ofrece su curso de Power BI en formato presencial o en vivo online según edición.",
      ],
    },
    {
      id: "cual-elegir-ar",
      titulo: "Cuál elegir según tu objetivo (trabajo, certificación PL-300, empresa)",
      parrafos: [
        "Si recién empezás sin presupuesto, Microsoft Learn te permite validar la herramienta. Si buscás respaldo universitario argentino, revisá UTN BA o UADE. Si querés aprender rápido con profesor en vivo y casos de negocios con inflación, revisá [cómo aprender Power BI en Argentina](/ar/guias/como-aprender-power-bi-en-argentina) o el [curso de Power BI en Argentina](/ar/cursos/power-bi).",
      ],
    },
    {
      id: "curso-programbi-ar",
      titulo: "Cómo es el curso en vivo de ProgramBI (sin precio): modalidad, certificado, clase gratis y 3 cuotas sin interés",
      parrafos: [
        "ProgramBI ofrece clases en vivo por Zoom con profesor (20 horas por nivel en Básico, Intermedio y Avanzado), grabaciones, certificado de aprobación, clase gratis de prueba y 3 cuotas sin interés.",
      ],
    },
  ],
  erroresComunes: [
    { error: "Elegir sin revisar si incluye DAX y modelado", causa: "Quedarse solo en gráficos básicos.", solucion: "Exigí un módulo específico de modelado estrella y CALCULATE." },
    { error: "Subestimar Power Query", causa: "Limpiar datos a mano antes de cargar.", solucion: "Asegurá que el curso enseñe transformación M en Power Query." },
    { error: "No validar la modalidad real (grabado vs vivo)", causa: "Inscribirse esperando mentoría directa.", solucion: "Confirmá si hay clases sincrónicas con profesor." },
  ],
  plantilla: {
    titulo: "Checklist para elegir un curso de Power BI (.xlsx)",
    descripcion: "Planilla en Excel para evaluar modalidades y temarios.",
  },
  plantillaArchivo: PLANTILLAS_GUIAS.checklistPowerBiAr,
  faqs: [
    { q: "¿Cuál es el mejor curso de Power BI en Argentina?", a: "Depende de tu perfil: UTN BA y UADE ofrecen certificación universitaria; Microsoft Learn sirve gratis; y ProgramBI destaca por clases en vivo con profesor." },
    { q: "¿Cuánto dura un curso de Power BI?", a: "Desde 10 a 20 horas por nivel en cursos en vivo hasta 25 lecciones en diplomaturas universitarias." },
    { q: "¿Sirve un curso gratis o conviene uno en vivo?", a: "El curso gratis sirve para explorar; el curso en vivo acelera la curva en modelado y DAX." },
    { q: "¿Qué certificado necesito para trabajar con Power BI?", a: "Un portafolio práctico, certificado del curso y, para perfiles avanzados, el examen Microsoft PL-300." },
    { q: "¿ProgramBI tiene clase gratis?", a: "Sí, podés solicitar tu clase gratis por WhatsApp y abonar en hasta 3 cuotas sin interés." },
  ],
  relacionadas: [
    "como-aprender-power-bi-en-argentina",
    "recibo-de-sueldo-excel-argentina",
    "calcular-aguinaldo-excel",
  ],
  enlacesExternos: [
    { label: "Diplomatura en Microsoft Power BI — UTN BA", url: "https://sceu.frba.utn.edu.ar/e-learning/detalle/diplomatura/2562/diplomatura-en-microsoft-power-bi", fuente: "UTN BA (15-12-2026)" },
    { label: "Curso de Power BI — UADE", url: "https://www.uade.edu.ar/cursos/power-bi/", fuente: "UADE (15-12-2026)" },
    { label: "Curso de Power BI — Coderhouse Argentina", url: "https://www.coderhouse.com/ar/cursos/power-bi", fuente: "Coderhouse (15-12-2026)" },
    { label: "Certificación Power BI Data Analyst Associate (PL-300)", url: "https://learn.microsoft.com/es-es/credentials/certifications/power-bi-data-analyst-associate/", fuente: "Microsoft Learn (15-12-2026)" },
  ],
  enlacesInternosExtra: [
    { label: "Curso de Power BI en Argentina", href: "/ar/cursos/power-bi", descripcion: "En vivo por Zoom, certificado y 3 cuotas sin interés." },
    { label: "ProgramBI vs Coderhouse en Argentina", href: "/ar/versus/programbi-vs-coderhouse-power-bi", descripcion: "Comparativa de formato y horas en vivo." },
  ],
};
