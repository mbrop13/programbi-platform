import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_GUIAS } from "@/lib/leads-magnet";

export const guia: GuiaPasoAPaso = {
  slug: "mejores-cursos-power-bi-mexico-2027",
  pais: "mx",
  title: "Mejores cursos de Power BI en México (2027): comparativa",
  meta: "Los mejores cursos de Power BI en México en 2027: formato, duración, certificado y para quién es cada uno. Comparativa con criterios y fuentes.",
  h1: "Mejores cursos de Power BI en México (2027)",
  subtitle:
    "Comparamos opciones verificadas disponibles en México (cursos en vivo, plataformas autoguiadas y rutas gratuitas) según modalidad, duración, certificado y enfoque práctico.",
  keywordPrincipal: "mejores cursos power bi mexico",
  keywords: ["mejores cursos power bi mexico 2027", "curso power bi mexico en vivo", "diplomado power bi mexico"],
  curso: "power-bi",
  herramienta: "Power BI",
  nivel: "Básico",
  published: "2026-12-15",
  updated: "2026-12-15",
  totalTimeIso: "PT14M",
  omitirHowTo: true,
  fuentesConsultadas: "2026-12-15",
  en30Segundos: {
    queLogras: "Comparar con criterios claros los cursos de Power BI verificados en México y elegir el formato adecuado para tu objetivo.",
    herramienta: "Power BI",
    tiempo: "14 min",
    bullets: [
      "Comparativa verificada con URL específica de cada proveedor (consultada el 15 de diciembre de 2026)",
      "Diferencias entre cursos en vivo con profesor, opciones grabadas/autogestionadas y oferta universitaria",
      "Checklist descargable para evaluar temario, práctica y certificación sin precios publicados",
    ],
  },
  rutaVisual: [
    { numero: 1, titulo: "Criterios", resumen: "Qué evaluamos", anchorId: "criterios-evaluacion-mx", icono: "settings" },
    { numero: 2, titulo: "Tabla", resumen: "Formato y duración", anchorId: "tabla-comparativa-mx", icono: "table" },
    { numero: 3, titulo: "En vivo", resumen: "Con profesor", anchorId: "cursos-en-vivo-mx", icono: "sparkles" },
    { numero: 4, titulo: "Gratis", resumen: "Autoguiados", anchorId: "cursos-gratuitos-mx", icono: "layers" },
    { numero: 5, titulo: "Universidades", resumen: "Diplomados México", anchorId: "universidades-mx", icono: "file" },
    { numero: 6, titulo: "Cuál elegir", resumen: "Según objetivo", anchorId: "cual-elegir-mx", icono: "check" },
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
        "Revisamos la modalidad (en vivo vs. autoguiado), duración declarada en la página específica de cada programa, idioma y tipo de certificado al 15 de diciembre de 2026. No incluimos puntajes inventados, reseñas copiadas ni precios de ningún proveedor.",
      ],
    },
    {
      id: "tabla-comparativa-mx",
      titulo: "Tabla comparativa: modalidad, duración, certificado y formato (con fuente y fecha)",
      parrafos: [
        "Opciones con datos verificables al 15 de diciembre de 2026 en México:",
      ],
      tabla: {
        caption: "Comparativa de cursos de Power BI en México (fuentes oficiales consultadas el 15-12-2026).",
        encabezados: ["Proveedor", "Modalidad", "Duración", "Certificado", "Idioma"],
        filas: [
          ["ProgramBI", "En vivo por Zoom con profesor", "20 h por nivel (Básico, Intermedio, Avanzado)", "Certificado de aprobación", "Español"],
          ["Coderhouse", "En vivo (1 clase semanal de 2 h)", "≈10 h (5 semanas)", "Certificado de aprobación", "Español"],
          ["Platzi", "Grabado autogestionado (suscripción)", "A tu ritmo", "Certificado digital según plan", "Español"],
          ["Microsoft Learn", "Gratuito autoguiado", "A tu ritmo", "Insignias digitales (PL-300 aparte)", "Español"],
        ],
      },
      ctaClaseGratisDespuesDeTabla: true,
    },
    {
      id: "cursos-en-vivo-mx",
      titulo: "Cursos en vivo con profesor",
      parrafos: [
        "Los cursos en vivo resuelven dudas de Power Query y DAX en el momento con un profesor y entregas prácticas. En esta categoría destacan ProgramBI y Coderhouse; puedes revisar el detalle frente a frente en nuestra comparativa [ProgramBI vs Coderhouse](/mx/versus/programbi-vs-coderhouse-power-bi).",
      ],
    },
    {
      id: "cursos-gratuitos-mx",
      titulo: "Cursos gratuitos y autoguiados",
      parrafos: [
        "Microsoft Learn ofrece las rutas oficiales gratuitas de Power BI y la guía de estudio del examen PL-300. Plataformas de becas o capacitación gratuita como Santander Open Academy o Capacítate para el Empleo dependen de convocatorias vigentes, por lo que conviene validar su disponibilidad al momento de inscribirte.",
      ],
    },
    {
      id: "universidades-mx",
      titulo: "Universidades y diplomados en México",
      parrafos: [
        "Instituciones de educación continua en México como el Tecnológico de Monterrey integran visualización de datos y Power BI dentro de microcertificados o diplomados más amplios por cohortes, cuya duración y formato cambian según la convocatoria abierta.",
      ],
    },
    {
      id: "cual-elegir-mx",
      titulo: "Cuál elegir según tu objetivo (trabajo, certificación PL-300, empresa)",
      parrafos: [
        "Si estás explorando desde cero sin costo, parte por Microsoft Learn. Si buscas estudiar en vivo con casos de negocio en México y dudas resueltas en clase, revisa nuestra ruta [cómo aprender Power BI en México](/mx/guias/como-aprender-power-bi-en-mexico) o entra directo a la ficha del [curso de Power BI en México](/mx/cursos/power-bi).",
      ],
    },
    {
      id: "curso-programbi-mx",
      titulo: "Cómo es el curso en vivo de ProgramBI (sin precio): modalidad, certificado, clase gratis y 3 cuotas sin interés",
      parrafos: [
        "El curso de ProgramBI se dicta en vivo por Zoom con profesor (20 horas por nivel en Básico, Intermedio y Avanzado), incluye grabaciones, certificado de aprobación, opción de clase gratis de prueba y pago en 3 cuotas sin interés.",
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
    { q: "¿Cuál es el mejor curso de Power BI en México?", a: "Depende de tu objetivo: Microsoft Learn sirve para explorar gratis; Platzi ofrece videos grabados; y opciones en vivo como ProgramBI destacan por acompañamiento directo en Power Query y DAX." },
    { q: "¿Cuánto dura un curso de Power BI?", a: "Los cursos intensivos en vivo van de ~10 h (5 semanas) a 20 h por nivel." },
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
    { label: "Curso de Power BI — Coderhouse México", url: "https://www.coderhouse.com/mx/cursos/power-bi", fuente: "Coderhouse (15-12-2026)" },
    { label: "Curso de Power BI — Platzi", url: "https://platzi.com/cursos/powerbi/", fuente: "Platzi (15-12-2026)" },
    { label: "Certificación Power BI Data Analyst Associate (PL-300)", url: "https://learn.microsoft.com/es-es/credentials/certifications/power-bi-data-analyst-associate/", fuente: "Microsoft Learn (15-12-2026)" },
  ],
  enlacesInternosExtra: [
    { label: "Curso de Power BI en México", href: "/mx/cursos/power-bi", descripcion: "Programa en vivo con clase gratis y 3 cuotas sin interés." },
    { label: "ProgramBI vs Coderhouse en México", href: "/mx/versus/programbi-vs-coderhouse-power-bi", descripcion: "Comparativa de formato y horas en vivo." },
  ],
};
