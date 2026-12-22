import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_GUIAS } from "@/lib/leads-magnet";

export const guia: GuiaPasoAPaso = {
  slug: "clases-de-power-bi-online-en-vivo",
  title: "Clases de Power BI online en vivo: precio y horarios",
  meta: "Clases de Power BI en vivo por Zoom con profesor: grupales vs particulares, horarios, certificado, 3 cuotas sin interés y clase gratis.",
  h1: "Clases de Power BI online en vivo (con profesor y certificado)",
  subtitle:
    "Compara clases grupales en vivo y sesiones particulares por Zoom, revisa qué incluye cada nivel (Básico-Intermedio y Avanzado), horarios vespertinos en Chile, pago en 3 cuotas sin interés y cómo reservar tu clase gratis antes de inscribirte.",
  keywordPrincipal: "clases de power bi online en vivo",
  keywords: [
    "clases de power bi online en vivo",
    "clases particulares power bi",
    "curso power bi en vivo por zoom",
    "clases de power bi con profesor chile",
  ],
  curso: "power-bi",
  cursoSecundario: "analisis-de-datos",
  herramienta: "Power BI",
  nivel: "Básico",
  updated: "2026-12-11",
  published: "2026-12-11",
  fuentesConsultadas: "2026-12-11",
  totalTimeIso: "PT20M",
  en30Segundos: {
    queLogras:
      "Evaluar si te conviene una cohorte grupal en vivo por Zoom o clases particulares de Power BI, conocer los horarios vespertinos, el plan de estudios por nivel, las opciones de 3 cuotas sin interés y agendar una clase gratis de prueba.",
    herramienta: "Power BI Desktop + Zoom + Campus Virtual",
    tiempo: "20 minutos de lectura",
    bullets: [
      "Computador con Windows (para Power BI Desktop nativo) o entorno compatible",
      "Excel básico: tablas, filtros y fórmulas simples",
      "Conexión estable a internet para las sesiones en vivo por Zoom",
    ],
  },
  rutaVisual: [
    { numero: 1, titulo: "Formato", resumen: "Grupales en vivo vs clases particulares.", anchorId: "particulares-vs-grupales", icono: "layers" },
    { numero: 2, titulo: "Temario", resumen: "Qué cubre Básico-Intermedio y Avanzado.", anchorId: "que-se-aprende-por-nivel", icono: "table" },
    { numero: 3, titulo: "Horarios", resumen: "Zoom vespertino y grabaciones.", anchorId: "horarios-modalidad-zoom", icono: "calendar" },
    { numero: 4, titulo: "Inversión", resumen: "Cómo funcionan las 3 cuotas sin interés.", anchorId: "cuanto-cuestan-cuotas", icono: "shield" },
    { numero: 5, titulo: "Clase gratis", resumen: "Reserva tu sesión de prueba en vivo.", anchorId: "clase-gratis-como-reservarla", icono: "sparkles" },
  ],
  requisitos: {
    version: "Power BI Desktop (gratuito) + Zoom",
    lista: [
      "Computador con Windows 10/11 (o máquina virtual en Mac)",
      "Conocimientos básicos de Excel",
      "Conexión estable a internet",
    ],
    compatibilidadMacWeb: "Power BI Desktop requiere Windows nativo o virtualización (Parallels/UTM) en macOS.",
  },
  secciones: [
    {
      id: "particulares-vs-grupales",
      titulo: "Clases particulares vs clases grupales en vivo: cuál te conviene",
      esPasoHowTo: true,
      resumenHowTo:
        "Evalúa ritmo, presupuesto, tipo de proyecto y necesidad de retroalimentación para elegir entre cohorte grupal o mentoría 1 a 1.",
      parrafos: [
        "Cuando buscas clases de Power BI online en vivo, la primera decisión es elegir entre un curso grupal en vivo (cohorte con calendario fijo) y clases particulares 1 a 1. Aunque ambos formatos ocurren por Zoom con profesor en tiempo real y pantalla compartida, resuelven necesidades muy distintas.",
        "Las clases grupales en vivo destacan cuando quieres recorrer una ruta completa de principio a fin sin saltarte fundamentos: desde la conexión a archivos Excel o SQL y la limpieza en Power Query, hasta el modelado en estrella, las medidas DAX y la publicación en Power BI Service. Además, las preguntas de otros profesionales de finanzas, operaciones o recursos humanos te exponen a escenarios reales que probablemente enfrentarás en tu propio trabajo.",
        "Las clases particulares tienen más sentido cuando ya manejas lo básico y necesitas destrabar un tablero urgente de tu empresa, revisar un modelo con errores de cardinalidad o preparar una entrevista técnica en pocos días. Sin embargo, tomar solo sesiones 1 a 1 para aprender desde cero suele resultar menos estructurado y más costoso por hora que completar un programa grupal de 20 horas con campus virtual y ejercicios guiados.",
      ],
      tabla: {
        caption: "Comparativa entre clases grupales en vivo y clases particulares de Power BI",
        encabezados: ["Criterio", "Curso grupal en vivo (20 h)", "Clases particulares (1 a 1)"],
        filas: [
          ["Formato", "Zoom en vivo, grupos acotados con profesor", "Sesión privada 1 a 1 por Zoom"],
          ["Estructura", "Temario secuencial por módulos y proyecto final", "Agenda abierta según tu archivo o duda puntual"],
          ["Grabaciones y material", "Campus virtual con clases grabadas y datasets", "Depende del acuerdo con el instructor"],
          ["Certificado", "Certificado digital al aprobar el nivel", "Normalmente no incluye certificación estructurada"],
          ["Ideal para", "Aprender Power BI completo desde cero o subir a DAX avanzado", "Resolver un cuello de botella puntual en un reporte"],
        ],
      },
      verificaResultado:
        "Si nunca armaste un modelo relacional en Power BI o vienes de hacer reportes manuales en Excel, parte por una cohorte grupal en vivo y reserva una clase gratis para validar el ritmo.",
    },
    {
      id: "que-se-aprende-por-nivel",
      titulo: "Qué se aprende en cada nivel (Básico-Intermedio y Avanzado)",
      esPasoHowTo: true,
      resumenHowTo:
        "Revisa los contenidos reales de ambos niveles antes de elegir por dónde empezar.",
      parrafos: [
        "Un error frecuente al tomar clases de Power BI es mezclar temas avanzados de DAX o seguridad por filas antes de dominar Power Query y el modelado en estrella. Por eso los programas bien diseñados dividen el aprendizaje en dos niveles progresivos de 20 horas cada uno.",
        "En el nivel Básico-Intermedio (20 horas) partes instalando Power BI Desktop, conectando múltiples hojas de Excel, CSV y carpetas, limpiando columnas en Power Query (anular dinamización, tipos de datos, consultas combinadas y anexadas) y diseñando un modelo relacional limpio con tabla calendario. Luego escribes tus primeras medidas DAX reales con SUM, DIVIDE, CALCULATE y funciones de inteligencia de tiempo (TOTALYTD, SAMEPERIODLASTYEAR) y publicas el tablero en Power BI Service.",
        "En el nivel Avanzado (20 horas) profundizas en modelado complejo, optimización con DAX Studio o analizador de rendimiento, variables VAR, iteradores (SUMX, AVERAGEX), manejo avanzado de contexto de filtro (ALL, ALLEXCEPT, REMOVEFILTERS, USERELATIONSHIP), seguridad a nivel de fila (RLS), parámetros de campo, integración con SQL y automatización de actualizaciones con Power Automate.",
        "Si además buscas combinar Power BI con SQL Server, Python y análisis de negocio en una sola ruta, puedes revisar el programa de [análisis de datos en vivo](/cursos/analisis-de-datos), comparar alternativas en nuestra guía de [mejores cursos de Power BI en Chile](/guias/mejores-cursos-power-bi-chile-2026) o revisar [cursos de Power BI gratis con certificado](/guias/cursos-power-bi-gratis-con-certificado).",
      ],
      codigos: [
        {
          titulo: "Ejemplo de medida DAX que aprendes en Básico-Intermedio: variación interanual segura",
          lenguaje: "dax",
          codigo: `Ventas Año Anterior =
CALCULATE(
    [Ventas Totales],
    SAMEPERIODLASTYEAR(Calendario[Fecha])
)

Variación % YoY =
DIVIDE(
    [Ventas Totales] - [Ventas Año Anterior],
    [Ventas Año Anterior]
)`,
          nota: "Usar DIVIDE evita errores de división por cero cuando un producto no tuvo ventas el año anterior.",
        },
      ],
      lista: [
        "Nivel Básico-Intermedio: Power Query, modelo estrella, tabla calendario, DAX esencial y publicación.",
        "Nivel Avanzado: DAX con VAR e iteradores, contexto de evaluación, RLS, SQL y optimización.",
        "Ambos niveles incluyen ejercicios aplicados con bases comerciales, financieras y operacionales.",
      ],
    },
    {
      id: "horarios-modalidad-zoom",
      titulo: "Horarios y modalidad: Zoom, dos veces por semana, grabaciones",
      esPasoHowTo: true,
      resumenHowTo:
        "Compatibiliza el estudio con tu jornada laboral gracias a sesiones vespertinas y respaldo grabado.",
      parrafos: [
        "Las clases de Power BI online en vivo están pensadas para personas que trabajan jornada completa. Por eso las sesiones se dictan dos veces por semana en horario vespertino (hora de Chile continental), en bloques prácticos donde el profesor comparte su pantalla, construye la solución paso a paso y responde dudas al instante por micrófono o chat.",
        "Cada sesión queda grabada y disponible en el campus virtual junto con los archivos Excel, CSV, scripts y presentaciones del módulo. De ese modo, si un día tienes una reunión extendida o quieres repetir una fórmula DAX compleja antes de aplicarla en tu oficina, puedes repasar la grabación sin perder el hilo de la cohorte.",
        "En el detalle oficial del [curso de Power BI en Chile](/cursos/power-bi) puedes consultar las fechas de inicio de las próximas cohortes, descargar el temario en PDF y revisar los días específicos disponibles para tu nivel.",
      ],
      alerta: {
        tipo: "info",
        titulo: "Requisito técnico importante si usas Mac",
        texto:
          "Power BI Desktop se ejecuta de forma nativa en Windows. Si trabajas en macOS, puedes participar en las clases por Zoom y practicar usando una máquina virtual (como Parallels o UTM) o un equipo Windows auxiliar durante el curso.",
      },
    },
    {
      id: "cuanto-cuestan-cuotas",
      titulo: "Cuánto cuestan y cómo funcionan las 3 cuotas sin interés",
      esPasoHowTo: false,
      parrafos: [
        "El valor de un curso de Power BI en vivo en Chile varía según si eliges un nivel individual (Básico-Intermedio o Avanzado), un paquete con ambos niveles o capacitación cerrada para un equipo de empresa. Para evitar cifras desactualizadas en artículos editoriales, el arancel vigente y las promociones activas se entregan directamente junto al temario oficial.",
        "Al inscribirte puedes pagar en hasta 3 cuotas sin interés con tarjeta de crédito, o consultar por alternativas de pago para empresas y órdenes de compra si tu jefatura financia la capacitación. En la ficha del [curso de Power BI](/cursos/power-bi) dispones del botón «Ver temario y precios» para recibir al instante el PDF con el programa completo, fechas de inicio y el valor actualizado según tu país.",
        "Si prefieres conversar primero con el equipo académico sobre tu nivel actual o pedir una cotización para más de una persona, también puedes escribir directo por WhatsApp desde la misma ficha del curso o descargar el checklist comparativo al final de esta página.",
      ],
      lista: [
        "Pago individual en hasta 3 cuotas sin interés.",
        "Descuentos vigentes al tomar el pack de niveles o en fechas de lanzamiento.",
        "Opción de factura y modalidad in-company para equipos de finanzas, control de gestión y TI.",
      ],
    },
    {
      id: "clase-gratis-como-reservarla",
      titulo: "Clase gratis: cómo es y cómo reservarla",
      esPasoHowTo: true,
      resumenHowTo:
        "Prueba la dinámica real del profesor y resuelve tus dudas antes de pagar.",
      parrafos: [
        "Antes de inscribirte en cualquier programa en vivo conviene ver cómo explica el profesor, qué nivel de profundidad tienen los ejercicios y si la modalidad se adapta a tu forma de aprender. Por eso puedes agendar un [curso de Power BI en vivo](/cursos/power-bi) sin compromiso.",
        "La clase gratis no es un video pregrabado de marketing: es una instancia práctica donde conoces la metodología aplicada a casos reales de negocio, ves cómo se pasa de planillas sueltas a un modelo en Power BI y puedes preguntar directamente qué nivel te conviene según tu experiencia previa en Excel o bases de datos.",
        "Para reservarla, solo eliges tu curso de interés en la página de clase gratis o dejas tus datos en el formulario de recurso descargable de esta guía; recibirás los próximos horarios disponibles para conectarte por Zoom.",
      ],
    },
    {
      id: "presencial-vs-online",
      titulo: "Presencial vs online: qué cambia",
      esPasoHowTo: false,
      parrafos: [
        "Muchas personas dudan entre buscar un curso presencial en Santiago o tomar clases de Power BI online en vivo. En la práctica, el aprendizaje de una herramienta técnica como Power BI suele ser más eficiente en vivo por Zoom que en una sala física: ves cada clic, cada paso de Power Query y cada línea de DAX en tu propia pantalla en resolución nítida, sin depender de un proyector lejano.",
        "Además, evitas tiempos de traslado después del trabajo, trabajas directamente en tu computador habitual con tus atajos de teclado y conservas las grabaciones para repasar cuando armes tu propio tablero laboral. Si quieres analizar este punto en detalle —incluyendo cuándo sí conviene una jornada presencial para equipos cerrados— revisa nuestra comparativa dedicada de [curso online vs presencial de Power BI](/guias/curso-online-vs-presencial-power-bi).",
        "Finalmente, recuerda que en el mercado laboral chileno los empleadores valoran el portafolio y tu capacidad de resolver preguntas de negocio con DAX y Power Query por encima de si la clase fue en una sala o por Zoom; el certificado digital verificable respalda tus horas prácticas en ambos formatos.",
      ],
    },
  ],
  erroresComunes: [
    {
      error: "Inscribirse en cursos 100 % grabados esperando terminar en un mes",
      causa: "Sin fechas fijas ni profesor a quien preguntarle cuando falla una fórmula DAX, la tasa de abandono supera ampliamente a las cohortes en vivo.",
      solucion: "Elige clases online en vivo con calendario fijo, ejercicios guiados y grabaciones de respaldo.",
    },
    {
      error: "Saltarse Power Query y el modelo estrella para ir directo a gráficos",
      causa: "Los tableros se vuelven lentos y las medidas DAX arrojan totales incorrectos por relaciones mal definidas.",
      solucion: "Asegura primero el nivel Básico-Intermedio enfocándote en modelado dimensional antes de pasar a DAX complejo.",
    },
    {
      error: "No revisar la compatibilidad del equipo antes de empezar",
      causa: "Power BI Desktop no tiene versión nativa para macOS.",
      solucion: "Valida en tu clase gratis o antes del inicio cómo correr Windows o una máquina virtual si usas Mac.",
    },
  ],
  plantilla: {
    titulo: "Checklist para elegir clases de Power BI en vivo + temario base",
    descripcion:
      "Descarga el checklist comparativo de modalidades (grupal vs particular), preguntas clave para validar un temario y guía de preparación previa.",
  },
  plantillaArchivo: {
    ...PLANTILLAS_GUIAS.clasesPowerBiEnVivo,
    etiquetaTipo: "Checklist + guía PDF/CSV",
    etiquetaBoton: "Descargar checklist gratis",
  },
  faqs: [
    {
      q: "¿Las clases de Power BI son grabadas o en vivo?",
      a: "Son clases 100 % en vivo por Zoom con profesor en tiempo real. Además, cada sesión queda grabada en el campus virtual para que puedas repasarla cuando quieras.",
    },
    {
      q: "¿Puedo tomar las clases si parto completamente desde cero?",
      a: "Sí. El nivel Básico-Intermedio parte desde la instalación de Power BI Desktop y la conexión a archivos Excel simples, sin requerir experiencia previa en DAX ni programación.",
    },
    {
      q: "¿Cómo funcionan las 3 cuotas sin interés y la clase gratis?",
      a: "Puedes reservar una clase gratis antes de inscribirte para conocer la metodología en vivo. Al matricularte en el programa, puedes pagar en hasta 3 cuotas sin interés con tarjeta de crédito.",
    },
    {
      q: "¿Entregan certificado al terminar las clases?",
      a: "Sí. Al completar el programa y aprobar los ejercicios aplicados recibes un certificado digital emitido por ProgramBI que puedes sumar a tu CV y perfil de LinkedIn.",
    },
    {
      q: "¿Qué pasa si falto a una clase en vivo por trabajo?",
      a: "No pierdes la clase: la grabación y los archivos trabajados se suben al campus virtual para que te pongas al día antes de la siguiente sesión.",
    },
  ],
  relacionadas: [
    "curso-online-vs-presencial-power-bi",
    "como-aprender-power-bi-en-chile",
    "automatizar-reportes-con-power-bi",
  ],
  enlacesExternos: [
    {
      label: "Documentación oficial de Power BI Desktop",
      url: "https://learn.microsoft.com/es-es/power-bi/fundamentals/desktop-getting-started",
      fuente: "Microsoft Learn",
    },
  ],
  enlacesInternosExtra: [
    { label: "Curso de Power BI en vivo en Chile", href: "/cursos/power-bi" },
    { label: "Curso de Análisis de Datos", href: "/cursos/analisis-de-datos" },
    { label: "Certificación PL-300 de Power BI", href: "/guias/certificacion-pl-300-power-bi" },
  ],
};

export default guia;
