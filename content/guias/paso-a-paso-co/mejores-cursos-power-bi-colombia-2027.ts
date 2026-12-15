import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_GUIAS } from "@/lib/leads-magnet";

export const guia: GuiaPasoAPaso = {
  slug: "mejores-cursos-power-bi-colombia-2027",
  pais: "co",
  title: "Mejores cursos de Power BI en Colombia (2027): comparativa",
  meta: "Los mejores cursos de Power BI en Colombia en 2027: formato, duración, certificado y para quién es cada uno. Comparativa con criterios y fuentes.",
  h1: "Mejores cursos de Power BI en Colombia (2027)",
  subtitle:
    "Comparamos cursos en vivo, programas universitarios y rutas gratuitas disponibles en Colombia según modalidad, duración, certificado y enfoque práctico.",
  keywordPrincipal: "mejores cursos power bi colombia",
  keywords: ["mejores cursos power bi colombia 2027", "curso power bi colombia en vivo", "diplomado power bi colombia"],
  curso: "power-bi",
  herramienta: "Power BI",
  nivel: "Básico",
  published: "2026-12-15",
  updated: "2026-12-15",
  totalTimeIso: "PT12M",
  omitirHowTo: true,
  fuentesConsultadas: "2026-12-15",
  en30Segundos: {
    queLogras: "Evaluar con criterios objetivos las opciones reales para aprender Power BI en Colombia en 2027.",
    herramienta: "Power BI",
    tiempo: "12 min",
    bullets: [
      "Comparativa verificada en fuentes oficiales (fecha de consulta: 15 de diciembre de 2026)",
      "Incluye ProgramBI, Educación Continua Uniandes, Microsoft Learn y Santander Open Academy",
      "Checklist descargable en Excel y opción de clase gratis en vivo",
    ],
  },
  rutaVisual: [
    { numero: 1, titulo: "Criterios", resumen: "Qué comparamos", anchorId: "criterios-evaluacion-co", icono: "settings" },
    { numero: 2, titulo: "Tabla", resumen: "Formato y duración", anchorId: "tabla-comparativa-co", icono: "table" },
    { numero: 3, titulo: "Cuál elegir", resumen: "Según tu objetivo", anchorId: "cual-elegir-co", icono: "check" },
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
        "Contrastamos modalidad, duración publicada, certificado emitido y enfoque práctico directamente desde los portales oficiales de cada institución al 15 de diciembre de 2026, sin puntajes inventados ni precios de terceros.",
      ],
    },
    {
      id: "tabla-comparativa-co",
      titulo: "Tabla comparativa: modalidad, duración, certificado y formato",
      parrafos: [
        "Opciones verificadas para formarte en Power BI en Colombia:",
      ],
      tabla: {
        caption: "Comparativa de cursos de Power BI en Colombia (fuentes oficiales consultadas el 15-12-2026).",
        encabezados: ["Institución / Plataforma", "Modalidad", "Duración", "Certificado"],
        filas: [
          ["ProgramBI", "En vivo por Zoom con profesor", "20 h por nivel (Básico, Intermedio, Avanzado)", "Certificado de aprobación"],
          ["Universidad de los Andes (Educación Continua)", "Virtual", "~35 horas (7 semanas)", "Certificado digital de aprobación"],
          ["Microsoft Learn", "Autodirigido (gratis)", "A tu ritmo", "Insignias digitales (badges)"],
          ["Santander Open Academy", "Online por becas (gratis)", "Según convocatoria", "Certificado de finalización"],
        ],
      },
      ctaClaseGratisDespuesDeTabla: true,
    },
    {
      id: "cual-elegir-co",
      titulo: "Cuál elegir según tu objetivo (trabajo, certificación PL-300, empresa)",
      parrafos: [
        "Para explorar sin costo, Microsoft Learn y Santander Open Academy ofrecen una entrada sólida. Si buscas respaldo universitario local, Educación Continua de Uniandes dicta cursos virtuales estructurados. Si prefieres clases en vivo enfocadas en casos de nómina, finanzas y ventas de Colombia, revisa [cómo aprender Power BI en Colombia](/co/guias/como-aprender-power-bi-en-colombia).",
      ],
    },
    {
      id: "curso-programbi-co",
      titulo: "Cómo es el curso en vivo de ProgramBI: modalidad, certificado, clase gratis y 3 cuotas sin interés",
      parrafos: [
        "En ProgramBI cursas en vivo por Zoom con profesor, obtienes certificado al aprobar y cuentas con clase gratis de prueba y 3 cuotas sin interés.",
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
    { q: "¿Cuál es el mejor curso de Power BI en Colombia?", a: "Depende de tu meta: Microsoft Learn y Santander Open Academy sirven para iniciar gratis; Uniandes ofrece respaldo universitario virtual; y ProgramBI ofrece clases en vivo con profesor y casos reales." },
    { q: "¿Cuánto dura un curso de Power BI?", a: "Entre 20 horas por nivel en formatos intensivos en vivo y alrededor de 35 horas en cursos universitarios de educación continua." },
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
    { label: "Educación Continua — Universidad de los Andes", url: "https://www.uniandes.edu.co", fuente: "Uniandes" },
    { label: "SENA Colombia", url: "https://www.sena.edu.co", fuente: "SENA" },
    { label: "Microsoft Learn Power BI", url: "https://learn.microsoft.com/training/", fuente: "Microsoft" },
  ],
  enlacesInternosExtra: [
    { label: "Curso de Power BI en Colombia", href: "/co/cursos/power-bi", descripcion: "Clases en vivo, certificado y 3 cuotas sin interés." },
  ],
};
