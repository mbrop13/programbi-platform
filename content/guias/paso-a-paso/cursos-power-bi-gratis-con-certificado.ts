import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_GUIAS } from "@/lib/leads-magnet";

const guia: GuiaPasoAPaso = {
  slug: "cursos-power-bi-gratis-con-certificado",
  pais: "cl",
  title: "Cursos de Power BI gratis con certificado: opciones reales",
  meta: "Comparativa honesta de cursos de Power BI gratis con certificado: qué incluyen, qué no y cuándo conviene un curso en vivo. Con fuentes y clase gratis.",
  h1: "Cursos de Power BI gratis con certificado: qué incluyen y cuándo conviene uno en vivo",
  subtitle:
    "Revisa qué ofrecen realmente las plataformas gratuitas verificadas (Microsoft Learn y Santander Open Academy), qué limitaciones tienen y cuándo conviene dar el salto a un curso en vivo.",
  keywordPrincipal: "cursos de power bi gratis con certificado",
  keywords: [
    "curso power bi gratis con certificado",
    "microsoft learn power bi certificado",
    "santander open academy power bi",
  ],
  curso: "power-bi",
  herramienta: "Power BI",
  nivel: "Básico",
  published: "2026-12-15",
  updated: "2026-12-15",
  totalTimeIso: "PT15M",
  omitirHowTo: true,
  fuentesConsultadas: "2026-12-15",
  en30Segundos: {
    queLogras: "Distinguir qué plataformas gratuitas entregan constancia real, qué dejan fuera y cómo armar una ruta de 8 semanas.",
    herramienta: "Power BI Desktop",
    tiempo: "15 min",
    bullets: [
      "Opciones gratuitas verificadas al 15-12-2026: Microsoft Learn (insignias) y Santander Open Academy (becas con certificado)",
      "SENA y Capacítate para el Empleo sujetan su oferta de BI/datos a convocatorias abiertas",
      "Checklist descargable de 8 semanas y clase gratis en vivo",
    ],
  },
  rutaVisual: [
    { numero: 1, titulo: "Qué es gratis", resumen: "Alcance real", anchorId: "que-significa-gratis", icono: "layers" },
    { numero: 2, titulo: "Opciones reales", resumen: "Microsoft, Santander", anchorId: "opciones-gratuitas", icono: "table" },
    { numero: 3, titulo: "Comparativa", resumen: "Formato y certificado", anchorId: "tabla-comparativa-gratis", icono: "check" },
    { numero: 4, titulo: "Cuándo en vivo", resumen: "Feedback con profesor", anchorId: "cuando-conviene-en-vivo", icono: "sparkles" },
  ],
  requisitos: {
    version: "Power BI Desktop (gratuito en Windows)",
    lista: ["Computador con Windows (o máquina virtual)", "Cuenta de correo para registrarte en las plataformas gratuitas"],
    compatibilidadMacWeb: "Power BI Desktop corre de forma nativa en Windows; Power BI Service funciona en navegador.",
  },
  secciones: [
    {
      id: "que-significa-gratis",
      titulo: "Qué significa «gratis con certificado» (y qué suele quedar fuera)",
      parrafos: [
        "Muchas plataformas gratuitas ofrecen acceso sin costo a videos o lecturas, pero no todas emiten un certificado descargable verificable ni incluyen un profesor que revise tus medidas DAX. También es importante distinguir entre una insignia de ruta completada y la certificación oficial Microsoft PL-300 (examen de pago).",
      ],
    },
    {
      id: "opciones-gratuitas",
      titulo: "Opciones gratuitas verificadas: Microsoft Learn, Santander Open Academy, SENA y Fundación Carlos Slim",
      parrafos: [
        "Microsoft Learn (learn.microsoft.com/training/) ofrece rutas oficiales gratuitas y autodirigidas de Power BI, Power Query y DAX, entregando insignias digitales (badges) al completar módulos. Es la base oficial para preparar el examen PL-300.",
        "Santander Open Academy (santanderopenacademy.com) abre periódicamente convocatorias gratuitas de becas en cursos online como Fundamentos de Power BI y Power BI Intermedio, con certificado de superación al completar las evaluaciones.",
        "En SENA / Zajuna (sena.edu.co) y Capacítate para el Empleo de Fundación Carlos Slim (capacitateparaelempleo.org), la disponibilidad de cursos específicos de análisis de datos o BI depende de las convocatorias vigentes de cada mes; revisa sus buscadores oficiales antes de inscribirte.",
      ],
    },
    {
      id: "tabla-comparativa-gratis",
      titulo: "Tabla comparativa: formato, duración, certificado, idioma y requisitos",
      parrafos: [
        "Comparativa basada exclusivamente en la documentación pública de cada proveedor consultada el 15 de diciembre de 2026:",
      ],
      tabla: {
        caption: "Proveedores gratuitos de Power BI verificados (consultado el 15-12-2026).",
        encabezados: ["Proveedor", "Formato", "Certificado / Constancia", "Idioma", "Requisito"],
        filas: [
          ["Microsoft Learn", "Autodirigido (texto y ejercicios)", "Insignias digitales (badges)", "Español e inglés", "Cuenta Microsoft gratuita"],
          ["Santander Open Academy", "Online por convocatorias", "Certificado de finalización", "Español", "Postular en beca abierta"],
          ["ProgramBI (clase gratis)", "En vivo por Zoom con profesor", "Clase de prueba gratuita; curso completo con certificado", "Español", "Reserva sin costo"],
        ],
      },
      ctaClaseGratisDespuesDeTabla: true,
    },
    {
      id: "que-logras-gratis",
      titulo: "Qué puedes lograr solo con cursos gratuitos",
      parrafos: [
        "Con recursos gratuitos puedes instalar Power BI Desktop, conectar archivos Excel o CSV, entender los gráficos básicos y armar tus primeros tableros personales siguiendo la documentación oficial.",
      ],
    },
    {
      id: "cuando-conviene-en-vivo",
      titulo: "Cuándo conviene un curso en vivo con profesor",
      parrafos: [
        "Cuando necesitas modelar datos reales de tu empresa (modelo estrella con varias tablas), escribir medidas DAX con CALCULATE o Time Intelligence sin atascos y resolver dudas en tiempo real con un profesor. En ProgramBI contamos con clases en vivo, certificado y 3 cuotas sin interés; puedes comparar opciones en [mejores cursos de Power BI en Chile](/guias/mejores-cursos-power-bi-chile-2026), o revisar las comparativas locales de [mejores cursos de Power BI en México](/mx/guias/mejores-cursos-power-bi-mexico-2027), [mejores cursos de Power BI en Colombia](/co/guias/mejores-cursos-power-bi-colombia-2027) y [mejores cursos de Power BI en Argentina](/ar/guias/mejores-cursos-power-bi-argentina-2027).",
      ],
    },
  ],
  erroresComunes: [
    { error: "Confundir un certificado de curso gratis con la certificación PL-300", causa: "Pensar que completar rutas en Microsoft Learn otorga el título oficial.", solucion: "Microsoft Learn entrega insignias de avance; la certificación PL-300 requiere aprobar el examen oficial." },
    { error: "Aprender DAX memorizando fórmulas sueltas", causa: "Seguir tutoriales sin entender contexto de filtro ni modelo estrella.", solucion: "Sigue una ruta ordenada de modelado antes de pasar a DAX avanzado." },
    { error: "Postergar la práctica por no tener datos reales", causa: "Esperar bases del trabajo para abrir Power BI Desktop.", solucion: "Descarga nuestras plantillas gratuitas con datasets LATAM y practica desde el día uno." },
  ],
  plantilla: {
    titulo: "Descarga la ruta de aprendizaje de Power BI de 8 semanas (.xlsx)",
    descripcion: "Checklist semanal gratuita en Excel para organizar tu aprendizaje desde Power Query hasta DAX y visualización.",
  },
  plantillaArchivo: PLANTILLAS_GUIAS.rutaPowerBi8Semanas,
  faqs: [
    { q: "¿Hay cursos de Power BI gratis con certificado?", a: "Sí, opciones como Santander Open Academy entregan certificado al aprobar sus convocatorias y Microsoft Learn entrega insignias oficiales verificables." },
    { q: "¿El certificado de un curso gratuito sirve para el CV?", a: "Sirve como respaldo de formación inicial; para diferenciarte en entrevistas conviene acompañarlo con un portafolio de tableros reales o preparación para la certificación PL-300." },
    { q: "¿Qué diferencia hay entre un curso gratis y uno en vivo?", a: "El curso gratis es autodirigido y sin corrección personalizada; un curso en vivo te permite resolver dudas de DAX y modelado con profesor en el momento." },
    { q: "¿Cómo empiezo a aprender Power BI desde cero gratis?", a: "Descarga Power BI Desktop gratis en Windows, sigue la ruta inicial de Microsoft Learn y practica con un dataset real." },
    { q: "¿ProgramBI tiene clase gratis?", a: "Sí. Puedes coordinar una clase gratis de prueba en vivo por WhatsApp y el curso completo ofrece certificado y 3 cuotas sin interés." },
  ],
  relacionadas: [
    "como-aprender-power-bi-en-chile",
    "mejores-cursos-power-bi-chile-2026",
    "clases-de-power-bi-online-en-vivo",
  ],
  enlacesExternos: [
    { label: "Rutas oficiales gratuitas de Power BI", url: "https://learn.microsoft.com/training/", fuente: "Microsoft Learn" },
    { label: "Becas de formación Power BI", url: "https://www.santanderopenacademy.com", fuente: "Santander Open Academy" },
  ],
  enlacesInternosExtra: [
    { label: "Curso de Power BI en vivo", href: "/cursos/power-bi", descripcion: "20 horas por nivel con profesor, certificado y 3 cuotas sin interés." },
  ],
};

export default guia;
