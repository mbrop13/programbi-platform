import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_GUIAS } from "@/lib/leads-magnet";

export const guia: GuiaPasoAPaso = {
  slug: "mejores-cursos-power-bi-argentina-2027",
  pais: "ar",
  title: "Mejores cursos de Power BI en Argentina (2027): comparativa",
  meta: "Los mejores cursos de Power BI en Argentina en 2027: formato, duración, certificado y para quién es cada uno. Comparativa con criterios y fuentes.",
  h1: "Mejores cursos de Power BI en Argentina (2027)",
  subtitle:
    "Comparamos las principales alternativas para aprender Power BI desde Argentina (cursos en vivo, UTN BA, UADE y plataformas gratuitas) con criterios verificables.",
  keywordPrincipal: "curso power bi argentina",
  keywords: ["mejores cursos power bi argentina 2027", "curso power bi argentina", "diplomatura power bi utn"],
  curso: "power-bi",
  herramienta: "Power BI",
  nivel: "Básico",
  published: "2026-12-15",
  updated: "2026-12-15",
  totalTimeIso: "PT12M",
  omitirHowTo: true,
  fuentesConsultadas: "2026-12-15",
  en30Segundos: {
    queLogras: "Comparar cursos en vivo, diplomaturas universitarias y opciones gratuitas de Power BI en Argentina.",
    herramienta: "Power BI",
    tiempo: "12 min",
    bullets: [
      "Comparativa verificada en sitios oficiales (fecha de consulta: 15 de diciembre de 2026)",
      "Incluye ProgramBI, UTN Buenos Aires e-Learning, UADE, Microsoft Learn y Santander Open Academy",
      "Checklist descargable en Excel, clase gratis y 3 cuotas sin interés",
    ],
  },
  rutaVisual: [
    { numero: 1, titulo: "Criterios", resumen: "Qué evaluamos", anchorId: "criterios-evaluacion-ar", icono: "settings" },
    { numero: 2, titulo: "Tabla", resumen: "Formato y duración", anchorId: "tabla-comparativa-ar", icono: "table" },
    { numero: 3, titulo: "Cuál elegir", resumen: "Según tu objetivo", anchorId: "cual-elegir-ar", icono: "check" },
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
        "Evaluamos modalidad, duración informada, certificación y requisitos de ingreso directamente desde las páginas oficiales de cada institución al 15 de diciembre de 2026.",
      ],
    },
    {
      id: "tabla-comparativa-ar",
      titulo: "Tabla comparativa: modalidad, duración, certificado y formato",
      parrafos: [
        "Comparativa de alternativas disponibles en Argentina:",
      ],
      tabla: {
        caption: "Cursos de Power BI en Argentina (fuentes oficiales consultadas el 15-12-2026).",
        encabezados: ["Institución / Plataforma", "Modalidad", "Duración", "Certificado"],
        filas: [
          ["ProgramBI", "En vivo por Zoom con profesor", "20 h por nivel (Básico, Intermedio, Avanzado)", "Certificado de aprobación"],
          ["UTN Buenos Aires (e-Learning)", "A distancia / encuentros en vivo", "25 lecciones (Inicial + Avanzado)", "Certificado universitario UTN BA"],
          ["UADE", "Presencial / En vivo online", "Corta a mediana duración", "Certificado UADE"],
          ["Microsoft Learn", "Autodirigido (gratis)", "A tu ritmo", "Insignias digitales (badges)"],
          ["Santander Open Academy", "Online por becas (gratis)", "Según convocatoria", "Certificado de finalización"],
        ],
      },
      ctaClaseGratisDespuesDeTabla: true,
    },
    {
      id: "cual-elegir-ar",
      titulo: "Cuál elegir según tu objetivo (trabajo, certificación PL-300, empresa)",
      parrafos: [
        "Si recién empezás sin presupuesto, Microsoft Learn y Santander Open Academy permiten validar las bases. Si buscás diplomatura universitaria local, UTN BA y UADE ofrecen programas formales. Si querés aprender rápido con profesor en vivo y casos de negocios de la región, revisá [cómo aprender Power BI en Argentina](/ar/guias/como-aprender-power-bi-en-argentina) o la comparativa [ProgramBI vs Coderhouse](/versus/programbi-vs-coderhouse-power-bi).",
      ],
    },
    {
      id: "curso-programbi-ar",
      titulo: "Cómo es el curso en vivo de ProgramBI: modalidad, certificado, clase gratis y 3 cuotas sin interés",
      parrafos: [
        "ProgramBI ofrece clases en vivo por Zoom con profesor, certificado de aprobación, clase gratis de prueba y 3 cuotas sin interés.",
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
    { q: "¿Cuánto dura un curso de Power BI?", a: "Desde 20 horas por nivel en cursos en vivo hasta 25 lecciones en diplomaturas universitarias." },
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
    { label: "Diplomatura en Power BI — UTN BA", url: "https://sceu.frba.utn.edu.ar", fuente: "UTN BA" },
    { label: "Programas Power BI — UADE", url: "https://www.uade.edu.ar", fuente: "UADE" },
    { label: "Microsoft Learn Power BI", url: "https://learn.microsoft.com/training/", fuente: "Microsoft" },
  ],
  enlacesInternosExtra: [
    { label: "Curso de Power BI en Argentina", href: "/ar/cursos/power-bi", descripcion: "En vivo por Zoom, certificado y 3 cuotas sin interés." },
  ],
};
