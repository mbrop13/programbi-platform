import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_GUIAS } from "@/lib/leads-magnet";

export const guia: GuiaPasoAPaso = {
  slug: "mejores-cursos-power-bi-colombia-2027",
  pais: "co",
  title: "Mejores cursos de Power BI en Colombia (2027): comparativa",
  meta: "Los mejores cursos de Power BI en Colombia en 2027: formato, duración, certificado y para quién es cada uno. Comparativa con criterios y fuentes.",
  h1: "Mejores cursos de Power BI en Colombia (2027)",
  subtitle:
    "Comparamos cursos en vivo, programas universitarios y rutas gratuitas verificadas en Colombia según modalidad, duración, certificado y enfoque práctico.",
  keywordPrincipal: "mejores cursos power bi colombia",
  keywords: ["mejores cursos power bi colombia 2027", "curso power bi colombia en vivo", "diplomado power bi colombia"],
  curso: "power-bi",
  herramienta: "Power BI",
  nivel: "Básico",
  published: "2026-12-15",
  updated: "2026-12-15",
  totalTimeIso: "PT14M",
  omitirHowTo: true,
  fuentesConsultadas: "2026-12-15",
  en30Segundos: {
    queLogras: "Evaluar con criterios objetivos las opciones verificadas para aprender Power BI en Colombia en 2027.",
    herramienta: "Power BI",
    tiempo: "14 min",
    bullets: [
      "Comparativa verificada con URL específica por institución (consultada el 15 de diciembre de 2026)",
      "Incluye ProgramBI, Universidad de los Andes (Educación Continua), Coderhouse y Microsoft Learn",
      "Checklist descargable en Excel y enlace a nuestra comparativa dedicada frente al SENA",
    ],
  },
  rutaVisual: [
    { numero: 1, titulo: "Criterios", resumen: "Qué comparamos", anchorId: "criterios-evaluacion-co", icono: "settings" },
    { numero: 2, titulo: "Tabla", resumen: "Formato y duración", anchorId: "tabla-comparativa-co", icono: "table" },
    { numero: 3, titulo: "En vivo", resumen: "Con profesor", anchorId: "cursos-en-vivo-co", icono: "sparkles" },
    { numero: 4, titulo: "Gratis", resumen: "Autoguiados y SENA", anchorId: "cursos-gratuitos-co", icono: "layers" },
    { numero: 5, titulo: "Universidades", resumen: "Educación Continua", anchorId: "universidades-co", icono: "file" },
    { numero: 6, titulo: "Cuál elegir", resumen: "Según objetivo", anchorId: "cual-elegir-co", icono: "check" },
  ],
  requisitos: {
    version: "Power BI Desktop (Windows)",
    lista: ["Computador con Windows", "Interés en análisis de datos, finanzas, ventas o RR. HH."],
    compatibilidadMacWeb: "Power BI Desktop funciona en Windows.",
  },
  secciones: [
    {
      id: "criterios-evaluacion-co",
      titulo: "Cómo evaluamos los cursos: criterios y fecha de revisión",
      parrafos: [
        "Contrastamos modalidad, duración publicada, idioma y certificado directamente en las URLs oficiales de cada proveedor al 15 de diciembre de 2026, sin puntajes inventados ni precios de ningún programa.",
      ],
    },
    {
      id: "tabla-comparativa-co",
      titulo: "Tabla comparativa: modalidad, duración, certificado y formato (con fuente y fecha)",
      parrafos: [
        "Opciones verificadas para formarte en Power BI en Colombia:",
      ],
      tabla: {
        caption: "Comparativa de cursos de Power BI en Colombia (fuentes oficiales consultadas el 15-12-2026).",
        encabezados: ["Proveedor", "Modalidad", "Duración", "Certificado", "Idioma"],
        filas: [
          ["ProgramBI", "En vivo por Zoom con profesor", "20 h por nivel (Básico, Intermedio, Avanzado)", "Certificado de aprobación", "Español"],
          ["Universidad de los Andes (Educación Continua)", "Virtual", "~35 h (7 semanas)", "Certificado digital Uniandes", "Español"],
          ["Coderhouse", "En vivo (1 clase semanal de 2 h)", "≈10 h (5 semanas)", "Certificado de aprobación", "Español"],
          ["Microsoft Learn", "Gratuito autoguiado", "A tu ritmo", "Insignias digitales (PL-300 aparte)", "Español"],
        ],
      },
      ctaClaseGratisDespuesDeTabla: true,
    },
    {
      id: "cursos-en-vivo-co",
      titulo: "Cursos en vivo con profesor",
      parrafos: [
        "Permiten resolver errores de Power Query y DAX en tiempo real con un docente. En Colombia destacan ProgramBI y Coderhouse; puedes revisar su comparación detallada en [ProgramBI vs Coderhouse](/co/versus/programbi-vs-coderhouse-power-bi).",
      ],
    },
    {
      id: "cursos-gratuitos-co",
      titulo: "Cursos gratuitos y autoguiados",
      parrafos: [
        "Microsoft Learn entrega rutas gratuitas oficiales de Power BI y preparación para el examen PL-300. En Colombia muchos profesionales también evalúan el SENA frente a un curso pago en vivo: revisa nuestra guía dedicada sobre la [diferencia entre SENA y un curso en vivo de Power BI](/co/guias/diferencia-sena-vs-curso-en-vivo-power-bi).",
      ],
    },
    {
      id: "universidades-co",
      titulo: "Universidades y diplomados en Colombia",
      parrafos: [
        "Educación Continua de la Universidad de los Andes dicta el programa virtual «Inteligencia de Negocios con Power BI» (~35 horas en 7 semanas) con certificado digital de aprobación.",
      ],
    },
    {
      id: "cual-elegir-co",
      titulo: "Cuál elegir según tu objetivo (trabajo, certificación PL-300, empresa)",
      parrafos: [
        "Para explorar sin costo parte en Microsoft Learn. Si buscas respaldo universitario formal en Colombia, evalúa Uniandes. Si quieres clases en vivo enfocadas en casos de nómina, finanzas y ventas, revisa [cómo aprender Power BI en Colombia](/co/guias/como-aprender-power-bi-en-colombia) o el [curso de Power BI en Colombia](/co/cursos/power-bi).",
      ],
    },
    {
      id: "curso-programbi-co",
      titulo: "Cómo es el curso en vivo de ProgramBI (sin precio): modalidad, certificado, clase gratis y 3 cuotas sin interés",
      parrafos: [
        "En ProgramBI cursas en vivo por Zoom con profesor (20 horas por nivel en Básico, Intermedio y Avanzado), obtienes grabaciones y certificado al aprobar, y cuentas con clase gratis de prueba y 3 cuotas sin interés.",
      ],
    },
  ],
  erroresComunes: [
    { error: "Elegir un curso sin práctica de Power Query", causa: "Enfocarse solo en gráficos.", solucion: "Verifica que el temario cubra ETL y modelado estrella." },
    { error: "Postergar dudas de DAX en cursos grabados", causa: "Falta de feedback en vivo.", solucion: "Si trabajas con plazos reales, prefiere clases en vivo." },
    { error: "Omitir la validación de requisitos de certificado", causa: "No revisar evaluaciones exigidas.", solucion: "Confirma antes si requiere proyecto o examen final." },
  ],
  plantilla: {
    titulo: "Checklist para elegir un curso de Power BI (.xlsx)",
    descripcion: "Planilla en Excel para comparar criterios clave antes de inscribirte.",
  },
  plantillaArchivo: PLANTILLAS_GUIAS.checklistPowerBiCo,
  faqs: [
    { q: "¿Cuál es el mejor curso de Power BI en Colombia?", a: "Depende de tu meta: Microsoft Learn sirve para iniciar gratis; Uniandes ofrece respaldo universitario virtual; y ProgramBI ofrece clases en vivo con profesor y casos reales." },
    { q: "¿Cuánto dura un curso de Power BI?", a: "Entre 10 y 20 horas por nivel en formatos intensivos en vivo, y alrededor de 35 horas en educación continua universitaria." },
    { q: "¿Sirve un curso gratis o conviene uno en vivo?", a: "El curso gratis introduce la herramienta; uno en vivo te ayuda a dominar DAX y modelado estrella con acompañamiento." },
    { q: "¿Qué certificado necesito para trabajar con Power BI?", a: "Un portafolio aplicado respaldado por certificado de aprobación y, para cargos avanzados, la certificación oficial Microsoft PL-300." },
    { q: "¿ProgramBI tiene clase gratis?", a: "Sí, puedes solicitar tu clase gratis por WhatsApp y acceder a 3 cuotas sin interés." },
  ],
  relacionadas: [
    "como-aprender-power-bi-en-colombia",
    "liquidacion-de-nomina-excel",
    "prima-de-servicios-excel",
  ],
  enlacesExternos: [
    { label: "Inteligencia de Negocios con Power BI — Uniandes", url: "https://educacioncontinua.uniandes.edu.co/es/programas/inteligencia-de-negocios-con-power-bi", fuente: "Uniandes (15-12-2026)" },
    { label: "Curso de Power BI — Coderhouse Colombia", url: "https://www.coderhouse.com/co/cursos/power-bi", fuente: "Coderhouse (15-12-2026)" },
    { label: "Certificación Power BI Data Analyst Associate (PL-300)", url: "https://learn.microsoft.com/es-es/credentials/certifications/power-bi-data-analyst-associate/", fuente: "Microsoft Learn (15-12-2026)" },
  ],
  enlacesInternosExtra: [
    { label: "Curso de Power BI en Colombia", href: "/co/cursos/power-bi", descripcion: "Clases en vivo, certificado y 3 cuotas sin interés." },
    { label: "Diferencia entre SENA y curso en vivo", href: "/co/guias/diferencia-sena-vs-curso-en-vivo-power-bi", descripcion: "Comparativa específica para Colombia." },
  ],
};
