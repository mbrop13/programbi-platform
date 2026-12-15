import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_GUIAS } from "@/lib/leads-magnet";

export const guia: GuiaPasoAPaso = {
  slug: "mejores-cursos-power-bi-mexico-2027",
  pais: "mx",
  title: "Mejores cursos de Power BI en México (2027): comparativa",
  meta: "Los mejores cursos de Power BI en México en 2027: formato, duración, certificado y para quién es cada uno. Comparativa con criterios y fuentes.",
  h1: "Mejores cursos de Power BI en México (2027)",
  subtitle:
    "Comparamos opciones reales disponibles en México (cursos en vivo, universidades y rutas gratuitas) según modalidad, duración, certificado y enfoque práctico.",
  keywordPrincipal: "mejores cursos power bi mexico",
  keywords: ["mejores cursos power bi mexico 2027", "curso power bi mexico en vivo", "diplomado power bi mexico"],
  curso: "power-bi",
  herramienta: "Power BI",
  nivel: "Básico",
  published: "2026-12-15",
  updated: "2026-12-15",
  totalTimeIso: "PT12M",
  omitirHowTo: true,
  fuentesConsultadas: "2026-12-15",
  en30Segundos: {
    queLogras: "Comparar con criterios claros los cursos de Power BI disponibles en México y elegir el formato adecuado para tu objetivo.",
    herramienta: "Power BI",
    tiempo: "12 min",
    bullets: [
      "Comparativa verificada en fuentes oficiales (fecha de consulta: 15 de diciembre de 2026)",
      "Diferencias entre curso en vivo con profesor, programa universitario y plataforma gratuita",
      "Checklist descargable para evaluar temario, práctica y certificación",
    ],
  },
  rutaVisual: [
    { numero: 1, titulo: "Criterios", resumen: "Qué evaluamos", anchorId: "criterios-evaluacion-mx", icono: "settings" },
    { numero: 2, titulo: "Tabla", resumen: "Formato y duración", anchorId: "tabla-comparativa-mx", icono: "table" },
    { numero: 3, titulo: "En vivo vs gratis", resumen: "Cuál elegir", anchorId: "cual-elegir-mx", icono: "check" },
  ],
  requisitos: {
    version: "Power BI Desktop (Windows)",
    lista: ["Computador con Power BI Desktop", "Objetivo claro (empleo, PL-300 o automatización en empresa)"],
    compatibilidadMacWeb: "Power BI Desktop funciona en Windows.",
  },
  secciones: [
    {
      id: "criterios-evaluacion-mx",
      titulo: "Cómo evaluamos los cursos: criterios y fecha de revisión",
      parrafos: [
        "Revisamos la modalidad (en vivo vs. autoguiado), duración declarada en la página oficial de cada institución, tipo de certificado e idioma al 15 de diciembre de 2026. No incluimos puntajes ni reseñas no verificables.",
      ],
    },
    {
      id: "tabla-comparativa-mx",
      titulo: "Tabla comparativa: modalidad, duración, certificado y formato",
      parrafos: [
        "Opciones verificadas para estudiar Power BI desde México:",
      ],
      tabla: {
        caption: "Comparativa de cursos de Power BI en México (fuentes oficiales consultadas el 15-12-2026).",
        encabezados: ["Institución / Plataforma", "Modalidad", "Duración", "Certificado"],
        filas: [
          ["ProgramBI", "En vivo por Zoom con profesor", "20 h por nivel (Básico, Intermedio, Avanzado)", "Certificado de aprobación"],
          ["Tecnológico de Monterrey (Educación Continua)", "En línea / Aula Virtual", "Variable según microcertificado o diplomado", "Insignia blockchain / microcertificado"],
          ["Microsoft Learn", "Autodirigido (gratis)", "A tu ritmo", "Insignias digitales (badges)"],
          ["Santander Open Academy", "Online por becas (gratis)", "Según convocatoria", "Certificado de finalización"],
        ],
      },
      ctaClaseGratisDespuesDeTabla: true,
    },
    {
      id: "cual-elegir-mx",
      titulo: "Cuál elegir según tu objetivo (trabajo, certificación PL-300, empresa)",
      parrafos: [
        "Si buscas partir sin costo y explorar la herramienta, Microsoft Learn y Santander Open Academy cubren los fundamentos. Si prefieres respaldo universitario de educación continua, revisa los microcertificados del Tecnológico de Monterrey. Si necesitas dominar Power Query, modelado estrella y DAX con profesor en vivo en horario de México, revisa nuestra ruta en [cómo aprender Power BI en México](/mx/guias/como-aprender-power-bi-en-mexico) o la comparativa [ProgramBI vs Coderhouse](/versus/programbi-vs-coderhouse-power-bi).",
      ],
    },
    {
      id: "curso-programbi-mx",
      titulo: "Cómo es el curso en vivo de ProgramBI: modalidad, certificado, clase gratis y 3 cuotas sin interés",
      parrafos: [
        "En ProgramBI aprendes Power BI en vivo por Zoom con profesor, casos prácticos de Latinoamérica, certificado al aprobar, acceso a clase gratis previa y 3 cuotas sin interés.",
      ],
    },
  ],
  erroresComunes: [
    { error: "Elegir solo por cantidad de horas grabadas", causa: "Acumular videos sin resolver dudas de DAX.", solucion: "Prioriza prácticas guiadas y feedback en vivo." },
    { error: "Saltar directo a visuales sin aprender Power Query", causa: "Ignorar la limpieza de datos.", solucion: "Asegura un módulo sólido de ETL en Power Query." },
    { error: "Confundir diploma del curso con examen PL-300", causa: "Creer que incluye la credencial oficial de Microsoft.", solucion: "Verifica si el programa prepara para el examen PL-300." },
  ],
  plantilla: {
    titulo: "Checklist para elegir un curso de Power BI (.xlsx)",
    descripcion: "Planilla editable para comparar modalidad, temario práctico, certificado y soporte en vivo.",
  },
  plantillaArchivo: PLANTILLAS_GUIAS.checklistPowerBiMx,
  faqs: [
    { q: "¿Cuál es el mejor curso de Power BI en México?", a: "Depende de tu objetivo: Microsoft Learn sirve para explorar gratis; universidades como el Tec ofrecen programas de educación continua; y opciones en vivo como ProgramBI destacan por acompañamiento directo en Power Query y DAX." },
    { q: "¿Cuánto dura un curso de Power BI?", a: "Los módulos prácticos intensivos suelen durar entre 20 y 40 horas; los diplomados universitarios extensivos pueden superar las 90 horas." },
    { q: "¿Sirve un curso gratis o conviene uno en vivo?", a: "Un curso gratis sirve para conocer la interfaz; uno en vivo acelera el dominio de modelado y DAX con dudas resueltas en clase." },
    { q: "¿Qué certificado necesito para trabajar con Power BI?", a: "Un portafolio de proyectos reales más un certificado de aprobación; en cargos senior suma la certificación oficial Microsoft PL-300." },
    { q: "¿ProgramBI tiene clase gratis?", a: "Sí, puedes coordinar una clase gratis por WhatsApp y pagar en hasta 3 cuotas sin interés." },
  ],
  relacionadas: [
    "como-aprender-power-bi-en-mexico",
    "plantilla-aguinaldo-excel",
    "calcular-nomina-excel-mexico",
  ],
  enlacesExternos: [
    { label: "Educación Continua — Tecnológico de Monterrey", url: "https://tec.mx", fuente: "Tec de Monterrey" },
    { label: "Microsoft Learn Power BI", url: "https://learn.microsoft.com/training/", fuente: "Microsoft" },
    { label: "Santander Open Academy", url: "https://www.santanderopenacademy.com", fuente: "Santander" },
  ],
  enlacesInternosExtra: [
    { label: "Curso de Power BI en México", href: "/mx/cursos/power-bi", descripcion: "Programa en vivo con clase gratis y 3 cuotas sin interés." },
  ],
};
