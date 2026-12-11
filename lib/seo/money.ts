/**
 * Titles / H1 / meta orientados a queries GSC reales (Chile, no-marca).
 * Title ≤60, description ≤155. Absolute titles incluyen marca.
 *
 * Regla del gate: ni las descripciones ni las FAQ de este archivo nombran
 * montos. El arancel vigente, los descuentos y las cuotas sin interés se
 * descargan en el brochure PDF de la ficha del curso.
 */

import { ISO_CHILE } from "@/config/paises";
import { textoCuotas } from "@/config/cuotas";
import { courseDurationHours } from "@/lib/data/courses";

export type MoneyFaq = {
  q: string;
  a: string;
  /**
   * Pregunta propia del mercado chileno (menciona a Chile o el checkout
   * local). Las fichas de otros países la filtran; ver CourseFaq y el JSON-LD.
   */
  soloChile?: boolean;
};

export const PAGE_SEO = {
  home: {
    title: "Cursos de análisis de datos en vivo en Chile | ProgramBI",
    h1: "Cursos de análisis de datos en vivo en Chile",
    description:
      "Cursos en vivo en Chile de Power BI, SQL, Python y análisis de datos por Zoom. Clases prácticas con certificado y cuotas sin interés en ProgramBI.",
  },
  empresas: {
    title: "Capacitación Power BI, Excel e IA para empresas | ProgramBI",
    description:
      "Capacitación in-company para empresas en Chile: Power BI, Excel, SQL, Python e IA. En vivo, con los datos de tu equipo y factura corporativa.",
  },
  cursos: {
    title: "Cursos de datos en vivo en Chile: Power BI, SQL, Python y Excel",
    description:
      "Catálogo de cursos de datos e IA en vivo en Chile: Análisis de Datos, Power BI, SQL, Python y Excel por Zoom. Con certificado y cuotas.",
  },
} as const;

export const COURSE_SEO: Record<
  string,
  {
    title: string;
    titleCl?: string;
    description: string;
    /**
     * Meta description de la ficha. Sin montos: remite al brochure PDF, donde
     * se descargan el arancel vigente, los descuentos y las 3 cuotas.
     * Ver generateMetadata en app/(marketing)/cursos/[slug]/page.tsx.
     */
    descriptionCl?: string;
    h1: string;
    h1Cl?: string;
    audience: string;
    intro?: string;
    faqs: MoneyFaq[];
  }
> = {
  "power-bi": {
    title: "Curso de Power BI en Chile: en vivo y clase gratis",
    titleCl: "Curso de Power BI en Chile: en vivo y clase gratis",
    description:
      "Curso de Power BI en Chile, en vivo: Power Query, DAX y dashboards. Clase gratis, 3 cuotas sin interés y certificado. Consulta temario y precios.",
    descriptionCl:
      "Curso de Power BI en Chile, en vivo: Power Query, DAX y dashboards. Clase gratis, 3 cuotas sin interés y certificado. Consulta temario y precios.",
    h1: "Curso Power BI en vivo en Chile",
    audience:
      "Para analistas, control de gestión y finanzas que hoy reportan en Excel y quieren armar dashboards propios en Power BI.",
    intro:
      `Este es un curso Power BI en Chile, en vivo por Zoom, para analistas, control de gestión y finanzas que hoy consolidan cifras en Excel y necesitan un dashboard que ellos mismos puedan mantener.\n\nEl curso abierto es básico-intermedio, ${courseDurationHours("power-bi")} horas (horario vespertino, hora de Chile, con grabaciones en el campus). Une Power Query (ETL) con el modelo estrella y DAX (CALCULATE, FILTER, time intelligence). El curso avanzado, también de ${courseDurationHours("power-bi")} horas, cubre publicación en Power BI Service y seguridad a nivel de fila. El objetivo es un tablero usable en el trabajo, no una captura de pantalla.\n\nSi buscas cursos de Power BI en Chile para formarte como persona, este es el camino. Si tu empresa necesita capacitar a un equipo en los dos niveles de ${courseDurationHours("power-bi")} horas (básico-intermedio y avanzado), cotiza en /cursos/power-bi#empresas. Un tablero en producción con datos propios vive en /empresas. El siguiente paso es usar el botón «Ver temario y precios» en esta página: tras dejar tus datos descargas al instante el PDF con temario, fechas y valores vigentes.`,
    faqs: [
      {
        q: "¿Hay un curso Power BI en Chile, en vivo?",
        a: `Sí. ProgramBI dicta el curso Power BI en vivo por Zoom, en horario vespertino, hora de Chile, con grabaciones en el campus. El curso abierto es básico-intermedio, ${courseDurationHours("power-bi")} horas: Power Query, modelo y DAX. El curso avanzado, de ${courseDurationHours("power-bi")} horas, cubre publicación y RLS.`,
      },
      {
        q: "¿Qué cubren los cursos de Power BI?",
        a: `Básico-intermedio son ${courseDurationHours("power-bi")} horas: Power Query, modelo estrella y DAX. El curso avanzado, de ${courseDurationHours("power-bi")} horas, cubre publicación en Power BI Service y seguridad a nivel de fila.`,
      },
      {
        q: "¿El curso Power BI es para empresas o para personas?",
        a: `Esta página es el curso básico-intermedio. Los dos niveles de ${courseDurationHours("power-bi")} horas (básico-intermedio y avanzado) para un equipo se cotizan desde la pestaña Empresas en /cursos/power-bi#empresas. Un tablero en producción con datos propios se cotiza en /empresas.`,
      },
      {
        q: "¿Necesito saber DAX antes de inscribirme?",
        a: "No. Básico-intermedio parte en Power Query y sigue con DAX y time intelligence. Publicación y RLS están en el curso avanzado.",
      },
      {
        q: "¿Cómo me inscribo al curso Power BI Chile?",
        a: "Usa el formulario «Ver temario y precios» en esta página para recibir el PDF inmediato con fechas, modalidades y aranceles vigentes; desde ahí o por WhatsApp puedes reservar tu cupo en la próxima cohorte.",
      },
      {
        q: "¿Cuánto cuesta el curso Power BI en Chile y se puede pagar en cuotas?",
        soloChile: true,
        a: `El arancel vigente del curso, los descuentos y las ${textoCuotas(ISO_CHILE)} están en el PDF de temario y precios de la ficha del curso. El PDF se descarga con tu nombre, email y WhatsApp, y el valor de la próxima cohorte se confirma en el checkout.`,
      },
      {
        q: "¿El curso incluye la certificación PL-300?",
        a: "El curso entrega un certificado digital de ProgramBI al completar. La PL-300 es un examen de Microsoft que se rinde y se paga aparte; el curso cubre fundamentos que evalúa, como preparar datos, modelar y visualizar.",
      },
      {
        q: "¿Sirve para trabajar con datos de una empresa?",
        a: "Sí. Los ejercicios usan archivos de ejemplo con la lógica de una empresa —presupuesto contra real, margen por línea, cuentas por cobrar— para que puedas repetir el flujo con tus propios extractos. El tablero del proyecto se puede mostrar en una entrevista o usar en tu trabajo.",
      },
    ],
  },
  "analisis-de-datos": {
    title: "Curso de analista de datos en Chile: SQL, Power BI y Python",
    titleCl: "Curso de analista de datos en Chile: SQL, Power BI y Python",
    description:
      "Curso de analista de datos en Chile, en vivo: SQL, Power BI y Python, 60 h por nivel. Clase gratis, 3 cuotas sin interés y certificado digital.",
    descriptionCl:
      "Curso de analista de datos en Chile, en vivo: SQL, Power BI y Python, 60 h por nivel. Clase gratis, 3 cuotas sin interés y certificado digital.",
    h1: "Curso de análisis de datos en vivo en Chile",
    audience:
      "Para profesionales de finanzas, control de gestión y operaciones que hoy reportan en Excel y quieren el oficio de analista de datos: SQL, Power BI y Python.",
    intro:
      `Este es un curso de análisis de datos en Chile, en vivo por Zoom, para profesionales de finanzas, control de gestión y operaciones que hoy arman reportes en Excel y necesitan un oficio completo de analista de datos.\n\nSon dos niveles de ${courseDurationHours("analisis-de-datos")} horas cada uno (horario vespertino, hora de Chile, con grabaciones en el campus). El básico-intermedio junta SQL Server, Power BI y Python, de fundamentos a modelado y visualización: ${courseDurationHours("power-bi")} horas por herramienta. El avanzado, también de ${courseDurationHours("analisis-de-datos")} horas, cubre automatización, inteligencia de tiempo y modelos. El programa completo son ${courseDurationHours("analisis-de-datos") * 2} horas.\n\nSi buscas cursos de análisis de datos para dar el salto de Excel a SQL, Power BI y Python, este es el programa de ProgramBI. Sales del básico-intermedio sabiendo consultar una base, armar un modelo y entregar un dashboard usable. El siguiente paso es usar «Ver temario y precios» en esta página para descargar al instante el PDF con el temario completo, fechas y valores vigentes.`,
    faqs: [
      {
        q: "¿Hay un curso de análisis de datos en Chile, en vivo?",
        a: `Sí. ProgramBI dicta el curso de análisis de datos en vivo por Zoom, en horario vespertino, hora de Chile, con grabaciones en el campus. En la misma página eliges básico-intermedio o avanzado, ${courseDurationHours("analisis-de-datos")} horas cada uno, con SQL Server, Power BI y Python —${courseDurationHours("power-bi")} horas por herramienta—. El programa completo son ${courseDurationHours("analisis-de-datos") * 2} horas.`,
      },
      {
        q: "¿Qué se aprende en los cursos de análisis de datos?",
        a: `En básico-intermedio, ${courseDurationHours("analisis-de-datos")} horas, extraes datos con SQL Server, armas tableros con Power Query y DAX, y limpias con Python y Pandas. En el nivel avanzado, también de ${courseDurationHours("analisis-de-datos")} horas, automatización, inteligencia de tiempo y modelos con las mismas tres herramientas.`,
      },
      {
        q: "¿Sirve como curso para analista de datos?",
        a: "Está pensado para profesionales que quieren el oficio de analista de datos: consultas propias, modelo de negocio y un dashboard publicable. No es solo el curso de Power BI.",
      },
      {
        q: "¿Es lo mismo que un curso Power BI suelto?",
        a: `El curso Power BI tiene básico-intermedio y avanzado, ${courseDurationHours("power-bi")} horas cada uno, en la misma página. Este programa cubre extracción (SQL), tableros (Power BI) y Python, ${courseDurationHours("analisis-de-datos")} horas por nivel. El catálogo de cursos sueltos está en /cursos.`,
      },
      {
        q: "¿Cómo me inscribo al curso de análisis de datos?",
        a: "Usa el formulario «Ver temario y precios» en esta página para descargar el PDF inmediato con fechas y arancel vigente, y luego reserva tu cupo o coordina por WhatsApp. Para cotizar para una empresa, entra a la pestaña Empresas en /cursos/analisis-de-datos#empresas o revisa /empresas.",
      },
      {
        q: "¿Cuánto cuesta el curso de análisis de datos y cómo se paga?",
        soloChile: true,
        a: `El arancel vigente de cada nivel de ${courseDurationHours("analisis-de-datos")} horas, los descuentos y las ${textoCuotas(ISO_CHILE)} están en el PDF de temario y precios de la ficha del curso. Incluye clases en vivo por Zoom, campus virtual con las clases y el material usado para que puedas practicar durante el curso y certificado digital al completar. El programa completo son dos niveles de ${courseDurationHours("analisis-de-datos")} horas y se paga por nivel.`,
      },
      {
        q: `¿Son ${courseDurationHours("analisis-de-datos")} horas por nivel o ${courseDurationHours("analisis-de-datos") * 2} horas en total?`,
        a: `Las dos cosas: cada nivel —básico-intermedio y avanzado— dura ${courseDurationHours("analisis-de-datos")} horas, con ${courseDurationHours("sql-server")} horas de SQL Server, ${courseDurationHours("power-bi")} de Power BI y ${courseDurationHours("python")} de Python. Si haces los dos niveles, el programa completo suma ${courseDurationHours("analisis-de-datos") * 2} horas.`,
      },
      {
        q: "¿Es lo mismo que el curso de análisis de datos para minería?",
        soloChile: true,
        a: "Es el mismo programa, con el mismo arancel vigente por nivel, y los ejemplos puestos en faena: turnos, flota, OEE y mantención. El detalle de aranceles y descuentos se descarga en el PDF de temario y precios del curso. Puedes ver ese enfoque en /power-bi-mineria-chile. El certificado es el mismo certificado digital de ProgramBI al completar.",
      },
    ],
  },
  "analitica-mineria": {
    title: "Curso de Power BI para minería en Chile: en vivo",
    description:
      "Curso de Power BI para minería en Chile, en vivo: reportes de faena, OEE y SQL. 60 h por nivel, clase gratis, 3 cuotas sin interés y certificado.",
    h1: "Power BI y análisis de datos para minería en Chile",
    audience:
      "Para analistas de faena, planificación y mantenimiento que reportan en Excel.",
    faqs: [
      {
        q: "¿El curso es Power BI aplicado a minería?",
        a: `Sí. Power BI para turnos y OEE, SQL a bases de faena y Python para logs. En la misma página eliges básico-intermedio o avanzado, ${courseDurationHours("analitica-mineria")} horas cada uno. Las empresas cotizan básico, intermedio y avanzado.`,
      },
      {
        q: "¿Trabajan con datos de mina reales?",
        a: "En el curso usamos casos de vertical minera (producción, flota, mantenimiento). Un proyecto in-company se arma con los datos de tu área, en /empresas.",
      },
      {
        q: "¿Es capacitación SENCE o con factura corporativa?",
        a: "ProgramBI factura directamente con factura electrónica y orden de compra para agilizar el inicio sin demoras administrativas. Si tu empresa evalúa franquicia tributaria SENCE o gestión vía OTIC, puedes consultar directamente con nuestro equipo corporativo en /empresas para armar una propuesta a medida.",
      },
    ],
  },
  access: {
    title: "Curso de Access Chile: en vivo y certificado | ProgramBI",
    description:
      `Curso de Microsoft Access en Chile, en vivo: tablas, consultas, formularios, informes y macros para personal administrativo. ${courseDurationHours("access")} horas.`,
    h1: "Curso de Access para administrativos en Chile",
    audience:
      "Para personal administrativo que necesita ordenar información de varias áreas y dejar de manejarla solo en Excel.",
    faqs: [
      {
        q: "¿El curso de Access es en vivo?",
        a: `Sí. Clases en vivo por Zoom, con grabaciones en el campus. Son ${courseDurationHours("access")} horas, en un solo programa.`,
      },
      {
        q: "¿Qué veo en el temario de Access?",
        a: "Tablas y relaciones, consultas (incluido SQL básico), formularios, informes exportables a PDF y Excel, macros y un proyecto de un proceso empresarial.",
      },
      {
        q: "¿Necesito saber programar?",
        a: "No. El curso parte de la interfaz de Access. SQL aparece al final, en consultas básicas y de acción.",
      },
    ],
  },
  excel: {
    title: "Curso Excel Chile: en vivo y con certificado | ProgramBI",
    description:
      "Curso de Excel en vivo en Chile: tablas dinámicas, fórmulas avanzadas, Power Query y dashboards para reportes de gestión. Consulta la próxima cohorte.",
    h1: "Curso de Excel en vivo en Chile",
    audience:
      "Para analistas y control de gestión que arman reportes en Excel y quieren ir más allá de las tablas dinámicas.",
    faqs: [
      {
        q: "¿El curso Excel es en vivo?",
        a: "Sí. Clases en vivo por Zoom, con grabaciones en el campus. Cupos abiertos: consulta la próxima cohorte.",
      },
      {
        q: "¿Qué veo en el temario de Excel?",
        a: "Básico-intermedio cubre fórmulas, tablas dinámicas y Power Query. Macros, VBA y el dashboard final son el curso avanzado.",
      },
    ],
  },
  python: {
    title: "Curso Python Chile: desde cero, en vivo y clase gratis",
    titleCl: "Curso Python Chile: desde cero, en vivo y clase gratis",
    description:
      "Curso Python Chile desde cero y en vivo para datos: Pandas y automatización. Agenda tu clase gratis, 3 cuotas sin interés y certificado.",
    descriptionCl:
      "Curso Python Chile desde cero y en vivo para datos: Pandas y automatización. Agenda tu clase gratis, 3 cuotas sin interés y certificado.",
    h1: "Curso Python para datos en vivo en Chile",
    h1Cl: "Curso de Python desde cero para datos, en vivo en Chile",
    audience:
      "Para profesionales que quieren analizar datos con Python y Pandas, sin un programa de ciencia de datos de meses.",
    faqs: [
      {
        q: "¿Hay cursos de Python en vivo en Chile?",
        a: "Sí. ProgramBI dicta el curso de Python para datos en vivo por Zoom, en horario vespertino hora de Chile, con 20 horas por nivel, grabaciones en el campus, clase gratis, 3 cuotas sin interés y certificado digital al completar.",
      },
      {
        q: "¿Qué incluye el curso de Python?",
        a: "Incluye 20 horas de clases en vivo por Zoom en horario vespertino de Chile, acceso al campus virtual con grabaciones y archivos de práctica, acompañamiento del profesor para resolver dudas con tus datos, clase gratis de prueba, pago en 3 cuotas sin interés y certificado digital al completar.",
      },
      {
        q: "¿El curso Python es para análisis de datos?",
        a: "Sí. Está enfocado en Pandas, limpieza, visualización y automatización de reportes, no en desarrollo de software genérico.",
      },
      {
        q: "¿Necesito saber programar antes?",
        a: "No. El nivel básico parte desde fundamentos de Python y sube hasta análisis con Pandas.",
      },
      {
        q: "¿Y si somos una empresa?",
        a: "El curso abierto es cupo individual. Para cotizar los niveles de un equipo, entra a la pestaña Empresas en /cursos/python#empresas. Un proyecto in-company se cotiza en /empresas.",
      },
    ],
  },
  "sql-server": {
    title: "Curso de SQL Server en Chile: en vivo, de básico a avanzado",
    titleCl: "Curso de SQL Server en Chile: en vivo, de básico a avanzado",
    description:
      "Curso de SQL Server en Chile, en vivo: consultas, JOINs y procedimientos de básico a avanzado. Clase gratis, 3 cuotas sin interés y certificado.",
    descriptionCl:
      "Curso de SQL Server en Chile, en vivo: consultas, JOINs y procedimientos de básico a avanzado. Clase gratis, 3 cuotas sin interés y certificado.",
    h1: "Curso SQL Server en vivo en Chile",
    audience:
      "Para analistas que salen de Excel y necesitan extraer datos de bases SQL Server con consultas propias.",
    faqs: [
      {
        q: "¿El curso SQL Server es en vivo en Chile?",
        a: "Sí. Clases en vivo por Zoom, horario de Chile, con grabaciones en el campus. Consulta la próxima cohorte.",
      },
      {
        q: "¿Qué cubre el temario?",
        a: `Básico-intermedio cubre SELECT, JOINs, CTEs y funciones de ventana, ${courseDurationHours("sql-server")} horas. El curso avanzado, de ${courseDurationHours("sql-server")} horas, cubre procedimientos almacenados y diseño de esquemas.`,
      },
      {
        q: "¿Y si somos una empresa?",
        a: "El curso abierto es cupo individual. Para cotizar los niveles de un equipo, entra a la pestaña Empresas en /cursos/sql-server#empresas. Un proyecto in-company se cotiza en /empresas.",
      },
    ],
  },
  "mercado-financiero": {
    title: "Curso mercado financiero en vivo en Chile | ProgramBI",
    description:
      `Curso para el mercado financiero en Chile, en vivo: Python, SQL, Power BI e IA para valorizar carteras, medir riesgo y armar dashboards. ${courseDurationHours("mercado-financiero")} horas.`,
    h1: "Curso para el mercado financiero en Chile: Python, Power BI y SQL",
    audience:
      "Para profesionales de finanzas, contabilidad, tesorería, riesgos, middle office y gestión de carteras.",
    faqs: [
      {
        q: "¿El curso de mercado financiero es en vivo?",
        a: `Sí. Son ${courseDurationHours("mercado-financiero")} horas en vivo por Zoom, en un solo programa, con grabaciones en el campus. La fecha de inicio se confirma con la cohorte.`,
      },
      {
        q: "¿Necesito saber Python, SQL o Power BI?",
        a: "No. Esas herramientas y la inteligencia artificial se enseñan desde cero. El requisito es Excel intermedio: tablas dinámicas, fórmulas avanzadas, gráficos y manejo de datos.",
      },
      {
        q: "¿Cómo se obtiene el certificado?",
        a: "Con asistencia mínima, participación en los ejercicios de los módulos y aprobación del Trabajo Aplicado Integrador. Ese trabajo reúne extracción de datos, SQL, análisis en Python, al menos dos técnicas de IA y un dashboard en Power BI.",
      },
    ],
  },
  "power-automate": {
    title: "Curso de Power Automate en Chile: flujos y RPA | ProgramBI",
    description:
      "Curso de Power Automate en vivo en Chile: automatiza correos, aprobaciones y tareas sin código con flujos, RPA y Microsoft 365. Certificado.",
    h1: "Curso Power Automate y RPA en vivo en Chile",
    audience:
      "Para analistas y operaciones que pierden horas en correos, aprobaciones y copiar datos entre Excel, Outlook y Teams.",
    intro:
      `Este es un curso Power Automate en Chile, en vivo por Zoom, para analistas y operaciones que pierden horas en correos, aprobaciones y copiar datos entre Excel, Outlook y Teams.\n\nEn ${courseDurationHours("power-automate")} horas (horario vespertino, hora de Chile, con grabaciones en el campus) armas flujos en la nube (automatizados, instantáneos y programados), conectores de Microsoft 365, expresiones y aprobaciones. También ves RPA de escritorio y Copilot para diseñar flujos sin código. Sales con automatizaciones que puedes publicar, no con una demo suelta.\n\nSi buscas un curso Power Automate o cursos Power Automate para el día a día en Chile, este es el programa. No hace falta programar: es no-code, con conectores de Microsoft 365. El siguiente paso es usar «Ver temario y precios» en esta página para descargar al instante el PDF con temario, fechas y arancel vigente. El catálogo completo está en /cursos.`,
    faqs: [
      {
        q: "¿Hay un curso Power Automate en Chile, en vivo?",
        a: `Sí. ProgramBI dicta el curso Power Automate en vivo por Zoom, en horario vespertino, hora de Chile, con grabaciones en el campus. Son ${courseDurationHours("power-automate")} horas, enfocadas en flujos reales.`,
      },
      {
        q: "¿Qué se aprende en un curso Power Automate?",
        a: "Flujos de nube (automatizados, instantáneos y programados), conectores de Outlook, Teams, OneDrive y SharePoint, expresiones, aprobaciones, RPA de escritorio y Copilot para diseñar flujos.",
      },
      {
        q: "¿Power Automate es lo mismo que RPA?",
        a: "Power Automate cubre flujos en la nube y RPA de escritorio. En este curso ves ambos: automatizar Microsoft 365 y procesos que hoy viven en el PC.",
      },
      {
        q: "¿Necesito saber programar?",
        a: "No. Es un curso no-code: conectores, condiciones y Copilot. Sirve si ya usas Excel, Outlook o Teams y quieres dejar de copiar datos a mano.",
      },
      {
        q: "¿Cómo me inscribo al curso Power Automate?",
        a: "Usa el formulario «Ver temario y precios» en esta página para descargar el PDF inmediato con fechas y arancel vigente, y luego coordina tu inscripción por WhatsApp o checkout. El resto de los programas está en /cursos.",
      },
    ],
  },
  "machine-learning": {
    title: "Curso de Machine Learning en vivo en Chile | ProgramBI",
    description:
      "Curso de Machine Learning en vivo en Chile: modelos predictivos con Python, Scikit-learn y redes neuronales aplicados a negocios.",
    h1: "Curso de Machine Learning en vivo en Chile",
    audience:
      "Para quienes ya manejan Python y quieren armar modelos predictivos aplicados a negocios.",
    faqs: [
      {
        q: "¿Qué conocimientos previos pide Machine Learning?",
        a: "Python intermedio (Pandas/NumPy) ayuda. El curso cubre regresión, clasificación, clustering y redes neuronales.",
      },
      {
        q: "¿Es un curso teórico?",
        a: "No. Se trabaja con modelos aplicados a negocios: predicción, clasificación y deploy básico.",
      },
    ],
  },
  copilot: {
    title: "Curso Copilot y Copilot Studio Chile | ProgramBI",
    description:
      `Curso Copilot y Copilot Studio en Chile, ${courseDurationHours("copilot")} h en vivo: usa IA en Excel, Outlook, PowerPoint y Word y crea agentes para Teams y web. Certificado.`,
    h1: "Curso de Copilot y Copilot Studio en vivo en Chile",
    audience:
      "Para profesionales que trabajan con Microsoft 365 y quieren aplicar Copilot en Excel, Outlook, PowerPoint y Word, y crear agentes propios en Copilot Studio.",
    intro:
      `Este es un curso de Copilot y Copilot Studio en Chile, en vivo por Zoom, para profesionales que usan Microsoft 365 a diario y quieren pasar de consultas sueltas a crear agentes propios para su área.\n\nSon ${courseDurationHours("copilot")} horas en horario vespertino, hora de Chile, con grabaciones en el campus. Primero aplicas Microsoft Copilot en Excel, Outlook, PowerPoint y Word para procesar datos, redactar correos, armar presentaciones y generar documentos. Luego diseñas, entrenas y publicas un agente en Copilot Studio con bases de conocimiento (SharePoint, PDF, Word, web y Dataverse), temas, entidades, variables, tarjetas adaptables y publicación en Teams y sitios web.\n\nSi buscas un curso de Copilot en Chile para dominar tanto Office como Copilot Studio, este programa cubre ambos en un solo nivel intermedio-avanzado y entrega certificado digital de ProgramBI. El siguiente paso es usar «Ver temario y precios» en esta página para descargar al instante el PDF con temario, fechas y valores vigentes. El catálogo completo está en /cursos.`,
    faqs: [
      {
        q: "¿Hay un curso de Copilot y Copilot Studio en Chile, en vivo?",
        a: `Sí. ProgramBI dicta el curso de Copilot y Copilot Studio en vivo por Zoom, en horario vespertino, hora de Chile, con grabaciones en el campus. Son ${courseDurationHours("copilot")} horas prácticas con proyecto final sobre un caso real de tu trabajo.`,
      },
      {
        q: "¿Qué diferencia hay entre Copilot en Office y Copilot Studio en este curso?",
        a: "El primer módulo cubre Copilot en Excel, Outlook, PowerPoint y Word para acelerar el trabajo diario. Los cuatro módulos siguientes enseñan Microsoft Copilot Studio y Power Platform: crear agentes, conectar fuentes de conocimiento como SharePoint o Dataverse, diseñar temas y publicar en Teams o la web.",
      },
      {
        q: "¿Qué necesito saber antes de inscribirme?",
        a: "Es un programa de nivel intermedio a avanzado pensado para quienes ya manejan herramientas de oficina de Microsoft 365. El curso repasa fundamentos de IA generativa, prompts y prompt engineering antes de construir el agente.",
      },
      {
        q: "¿Cuánto dura y entrega certificado?",
        a: `Dura ${courseDurationHours("copilot")} horas divididas en 5 módulos de 4 horas cada uno e incluye acceso al campus virtual con las clases y el material del curso, además de certificado digital de ProgramBI al completar.`,
      },
      {
        q: "¿Cómo se paga el curso en Chile y hay cuotas?",
        soloChile: true,
        a: `El arancel vigente, los descuentos y las ${textoCuotas(ISO_CHILE)} están en el PDF de temario y precios de la ficha del curso. Para empresas también puedes cotizar en /empresas.`,
      },
    ],
  },
  claude: {
    title: "Curso de Claude en Chile: en vivo y con certificado",
    description:
      "Curso de Claude en Chile, 20 h en vivo: Artefactos, Proyectos, Cowork, MCP, Skills, Design, Microsoft 365 y Chrome. Clase gratis y certificado.",
    h1: "Curso de Claude en vivo en Chile",
    audience:
      "Para profesionales, analistas y equipos que quieren dominar Claude AI en Chat, Artefactos, Proyectos, Cowork, conectores MCP, Design, Microsoft 365 y Chrome sin programar.",
    intro:
      `Este es un curso de Claude en Chile, en vivo por Zoom, para profesionales que quieren dominar el ecosistema completo de Claude AI (Anthropic) de forma práctica y sin necesidad de programar.\n\nEn ${courseDurationHours("claude")} horas (horario vespertino, hora de Chile, con grabaciones en el campus) recorres 11 módulos: Claude Chat, Claude Desktop, Prompt Engineering, Artefactos con "Claude en Claude", Proyectos y memoria persistente, Claude Cowork (CLAUDE.md, tareas programadas y Computer Use), conectores MCP, Skills y Plugins.\n\nTambién aplicas Research Mode, diseño gráfico con Claude Design, integración nativa en Microsoft 365 (Excel, PowerPoint, Word y Outlook) y automatización web con Claude in Chrome. Es un programa de nivel único de ${courseDurationHours("claude")} horas, válido para particulares y empresas, con certificado digital de ProgramBI al terminar. Usa «Ver temario y precios» en esta página para descargar al instante el PDF con temario, fechas y arancel vigente.`,
    faqs: [
      {
        q: "¿El curso de Claude es en vivo en Chile?",
        a: `Sí. ProgramBI dicta el curso de Claude en vivo por Zoom, en horario vespertino, hora de Chile, con acceso al campus virtual con las clases grabadas y el material usado. Son ${courseDurationHours("claude")} horas organizadas en 11 módulos prácticos.`,
      },
      {
        q: "¿Necesito saber programar para usar Claude Cowork, MCP o Artefactos en el curso?",
        a: "No. El curso parte desde cero y está pensado para profesionales de cualquier área: aprendes a crear aplicaciones con Artefactos, usar Claude Cowork con CLAUDE.md y Computer Use, conectar herramientas con MCP y crear Skills y Plugins sin programar.",
      },
      {
        q: "¿Qué herramientas y módulos de Claude se ven en el temario?",
        a: "El programa de 11 módulos cubre Claude AI y Claude Desktop, Prompt Engineering, Artefactos y \"Claude en Claude\", Proyectos y Memoria Persistente, Claude Cowork, conectores MCP, Skills, Plugins, Research Mode, Claude Design, Microsoft 365 (Excel, PowerPoint, Outlook, Word) y Claude in Chrome.",
      },
      {
        q: "¿Qué recibo al finalizar el curso de Claude?",
        a: "Acceso al campus virtual con las grabaciones y el material del curso, dominio práctico de proyectos aplicados en Artefactos, Proyectos, Cowork y Claude Design, y certificado digital de ProgramBI al completar.",
      },
      {
        q: "¿Cómo conozco el valor y las cuotas en Chile?",
        soloChile: true,
        a: `El arancel vigente, los descuentos y las ${textoCuotas(ISO_CHILE)} están en el PDF de temario y precios de la ficha del curso. Si cotizas para un equipo, revisa /empresas.`,
      },
    ],
  },
  chatgpt: {
    title: "Curso de ChatGPT Chile: en vivo y certificado | ProgramBI",
    description:
      "Curso de ChatGPT en Chile, 20 h en vivo: análisis de datos, Excel, Projects, ChatGPT Work y automatización ligera sin programar. Con certificado.",
    h1: "Curso de ChatGPT en vivo en Chile",
    audience:
      "Para profesionales, analistas, jefaturas y equipos administrativos que quieren usar ChatGPT en Excel, documentos, presentaciones y automatización diaria sin programar.",
    intro:
      `Este es un curso de ChatGPT en Chile, en vivo por Zoom, pensado para profesionales y equipos administrativos que quieren dominar la herramienta en su trabajo diario sin programar.\n\nEn ${courseDurationHours("chatgpt")} horas —horario vespertino, hora de Chile, con grabaciones en el campus— aprendes a escribir prompts claros, elegir el modo de razonamiento adecuado y aprovechar el modelo más reciente disponible en tu plan. Trabajas con archivos CSV y Excel (incluidas fórmulas en español con punto y coma), organizas áreas con Projects, creas presentaciones ejecutivas y conectas tus apps con plugins y skills.\n\nTambién aplicas ChatGPT Work y tareas programadas con criterios claros de privacidad y verificación. Es un programa completo de ${courseDurationHours("chatgpt")} horas válido para particulares y empresas, con certificado digital de ProgramBI.`,
    faqs: [
      {
        q: "¿El curso de ChatGPT entrega certificado y se dicta en vivo?",
        a: `Sí. Todas las clases se dictan en vivo por Zoom en horario vespertino (hora de Chile), con acceso al campus virtual, grabaciones y material descargable durante ${courseDurationHours("chatgpt")} horas en 5 módulos. Al completar obtienes tu certificado digital de ProgramBI.`,
      },
      {
        q: "¿Necesito pagar ChatGPT Plus o puedo partir con el plan gratuito?",
        a: "Puedes comenzar con una cuenta gratuita para aprender la estructura de prompts y flujos base. En el curso comparamos qué aporta cada plan pago (Plus o Business) para trabajar con el modelo más reciente disponible en tu plan, Projects, Deep Research y análisis de archivos.",
      },
      {
        q: "¿Cómo se trabaja Excel y Google Sheets con ChatGPT en el curso?",
        a: "Analizas y limpias bases en CSV y Excel directamente en el chat y generas fórmulas compatibles con Excel en español y Google Sheets usando punto y coma (;), evitando errores de configuración regional.",
      },
      {
        q: "¿Qué es ChatGPT Work y qué automatizaciones se ven sin programar?",
        a: "ChatGPT Work permite orquestar tareas recurrentes entre archivos, correo y calendario junto con tareas programadas. En el curso aprendes a configurar reportes periódicos y a distinguir qué automatizar tú y cuándo escalar un requerimiento técnico con Codex a TI.",
      },
      {
        q: "¿Es seguro usar ChatGPT con datos de mi empresa?",
        a: "Sí, siempre que se configure correctamente. En la primera y novena sesión revisamos ajustes de privacidad para no entrenar con tus datos, técnicas de anonimización y criterios alineados con leyes de protección de datos en Latinoamérica y Europa.",
      },
      {
        q: "¿Puedo agendar una clase gratis antes de inscribirme?",
        a: "Sí. Puedes agendar una clase gratis desde la ficha del curso para conocer la metodología en vivo por Zoom y resolver dudas antes de matricular.",
      },
    ],
  },
  gemini: {
    title: "Curso de Gemini Chile: en vivo y certificado | ProgramBI",
    description:
      "Curso de Gemini (Google) en Chile, 20 h en vivo: Gmail, Docs, Sheets, PDF, Gemini Notebook y Deep Research en tu trabajo diario. Con certificado.",
    h1: "Curso de Gemini en vivo en Chile",
    audience:
      "Para profesionales y equipos que usan Google Workspace (Gmail, Docs, Sheets, Meet, Slides) y quieren analizar PDF, investigar con Gemini Notebook y automatizar sin programar.",
    intro:
      `Este es un curso de Gemini en Chile, en vivo por Zoom, orientado a quienes trabajan en el ecosistema Google y buscan ahorrar horas cada semana en correos, documentos, planillas e investigación, sin programar.\n\nDurante ${courseDurationHours("gemini")} horas —en horario vespertino, hora de Chile, con grabaciones en el campus— usas el modelo más reciente disponible en tu plan en Gmail, Calendar, Meet, Docs, Slides y Google Sheets, distinguiendo con claridad qué funciones están en cuentas personales y cuáles requieren Google Workspace Business Standard+.\n\nAdemás, extraes tablas desde PDF extensos hacia Sheets, investigas con citas en Gemini Notebook (antes NotebookLM) y Deep Research, y automatizas flujos con Skills y Workspace Studio. Incluye certificado digital de ProgramBI.`,
    faqs: [
      {
        q: "¿Necesito Google Workspace de pago o sirve con Gmail personal?",
        a: "Puedes seguir el curso con tu cuenta personal gratuita para usar la app de Gemini, Gemini Notebook y Deep Research. Además, te mostramos qué integraciones nativas en Gmail, Docs, Meet y Sheets dependen de planes Google Workspace Business Starter o Standard+.",
      },
      {
        q: "¿Qué es Gemini Notebook (antes NotebookLM) y para qué sirve?",
        a: "Es el cuaderno de investigación de Google donde subes tus propios PDF, documentos y enlaces para consultar únicamente sobre esas fuentes con citas verificables, además de generar Audio Overviews, Video Overviews y sitios interactivos.",
      },
      {
        q: "¿Cómo se pasan tablas desde PDF a Google Sheets o Excel?",
        a: "En el módulo 3 trabajas flujos prácticos para extraer tablas, facturas o listados desde documentos PDF extensos hacia Google Sheets, validando totales y limpiando formatos para usarlos también en Excel.",
      },
      {
        q: "¿Qué tareas resuelve Gemini dentro de Google Sheets?",
        a: "Aprendes a generar fórmulas, tablas resumen y gráficos, además de usar Fill with Gemini para clasificar textos, normalizar categorías y completar columnas automáticamente dentro de la hoja de cálculo.",
      },
      {
        q: "¿Qué pasó con los Gems de Gemini y cómo funcionan los Skills?",
        a: "Los antiguos Gems de Gemini están en retiro y han sido reemplazados por Skills, que te permiten guardar instrucciones reutilizables, tono corporativo y documentos de referencia para estandarizar tareas del equipo.",
      },
      {
        q: "¿El curso entrega certificado y puedo agendar una clase gratis?",
        a: `Sí. Al finalizar las ${courseDurationHours("gemini")} horas recibes el certificado digital de ProgramBI. También puedes agendar una clase gratis desde esta página para probar la modalidad en vivo antes de inscribirte.`,
      },
    ],
  },
  "ia-productividad": {
    title: "Curso IA en Productividad en vivo en Chile | ProgramBI",
    description:
      `Curso de IA en Productividad en Chile, ${courseDurationHours("ia-productividad")} h en vivo: automatiza informes, Excel, Word y presentaciones con ChatGPT, Claude, Gemini y Copilot.`,
    h1: "Curso de IA en productividad en vivo en Chile",
    audience:
      "Para personal administrativo, finanzas, contabilidad y control de gestión que busca automatizar informes diarios, resúmenes y tareas de oficina con IA.",
    intro:
      `Este es un curso de IA en productividad en Chile, en vivo por Zoom, para personal administrativo y profesionales de finanzas, contabilidad y control de gestión que necesitan automatizar informes diarios, resúmenes y tareas repetitivas de oficina.\n\nEn ${courseDurationHours("ia-productividad")} horas distribuidas en 6 módulos (horario vespertino, hora de Chile, con grabaciones en el campus) comparas ChatGPT, Claude, Gemini y Copilot, aplicas ingeniería de prompts con plantillas reutilizables, procesas datos desde Excel y CSV, generas documentos en Word o Google Docs y presentaciones en PowerPoint o Google Slides, y conectas flujos sin código con Outlook, Gmail, Teams y Drive.\n\nEstá abierto a todos los niveles y culmina con un proyecto final donde automatizas tu propio informe diario real, validando datos para evitar alucinaciones. Al completar recibes certificado digital de ProgramBI. Usa «Ver temario y precios» en esta página para descargar al instante el PDF con temario, fechas y arancel vigente.`,
    faqs: [
      {
        q: "¿Hay un curso de IA en productividad en Chile, en vivo?",
        a: `Sí. ProgramBI dicta el curso de IA en Productividad en vivo por Zoom, en horario vespertino, hora de Chile, con grabaciones y material en el campus virtual. Son ${courseDurationHours("ia-productividad")} horas en 6 módulos prácticos.`,
      },
      {
        q: "¿Qué herramientas de IA se usan en el curso?",
        a: "Trabajas con ChatGPT, Claude, Gemini y Copilot aplicadas a tareas reales de oficina: Excel, CSV, Word, Google Docs, PowerPoint, Google Slides y flujos sin código conectados a Outlook, Gmail, Teams y Drive.",
      },
      {
        q: "¿Necesito conocimientos previos o saber programar?",
        a: "No. El curso es apto para todos los niveles y se enfoca en flujos sin código y plantillas de prompts reutilizables para informes de asistencia, ventas, incidencias, gastos y seguimiento de tareas.",
      },
      {
        q: "¿Cómo previenen errores o alucinaciones de la IA con datos de la empresa?",
        a: "El último módulo aborda privacidad de datos, confidencialidad, límites legales y validación de información generada por IA para evitar alucinaciones antes de enviar un reporte.",
      },
      {
        q: "¿Cuál es el valor en Chile y cómo se paga?",
        soloChile: true,
        a: `El arancel vigente, los descuentos y las ${textoCuotas(ISO_CHILE)} están en el PDF de temario y precios de la ficha del curso. Para capacitar a un equipo completo, revisa /empresas.`,
      },
    ],
  },
};

export const GUIDE_SEO = {
  "curso-power-bi": {
    path: "/curso-power-bi",
    title: "Curso Power BI Chile | Plantilla de ventas gratis",
    description:
      "Curso Power BI en Chile con plantilla de ventas CSV para practicar: Power Query, modelo de datos, DAX y tableros. Clases en vivo y grabaciones.",
    h1: "Curso Power BI en Chile con plantilla de ventas para practicar",
  },
  "por-que-fallan-proyectos-power-bi": {
    path: "/por-que-fallan-proyectos-power-bi",
    title: "Por qué fallan los proyectos Power BI | ProgramBI",
    description:
      "Los proyectos Power BI en Chile no fallan por el dashboard: fallan por adopción. Qué hacer distinto (Pack Adopción vs curso vs consultora).",
    h1: "Los proyectos Power BI no fallan por el dashboard",
  },
  "curso-power-bi-vs-pack-adopcion": {
    path: "/curso-power-bi-vs-pack-adopcion",
    title: "Curso Power BI vs Pack Adopción Chile | ProgramBI",
    description:
      "Curso Power BI en vivo (formación individual) vs Pack Adopción in-company (tablero en producción + equipo). Cuál te sirve en Chile.",
    h1: "Curso Power BI vs Pack Adopción: no es lo mismo",
  },
  "power-bi-mineria-chile": {
    path: "/power-bi-mineria-chile",
    title: "Power BI para minería en Chile | ProgramBI",
    description:
      `Power BI para minería en Chile: reportes de turno, flota, OEE y mantención. Curso en vivo de ${courseDurationHours("analitica-mineria")} horas o Pack Adopción in-company para equipos mineros.`,
    h1: "Power BI para minería en Chile",
  },
} as const;

const VANITY_RE =
  /tokenizad|neuralink|spacex|glm\b|mundial|criptomoned|bitcoin|openai\b|chatgpt|claude|fable|\bgpt\b|anthropic|en-bolsa|ia[-\s]+global|gran[\s-]*partido|bolsa[-\s]de[-\s]trabajo/i;

const SPORTS_RE = /\b(deporte|futbol|fútbol|running|mundial|partido|u de chile|colo[\s-]?colo)\b/i;

export function isVanityBlogPost(
  title?: string | null,
  excerpt?: string | null,
  slug?: string | null
): boolean {
  const hay = `${title || ""} ${excerpt || ""} ${slug || ""}`;
  return VANITY_RE.test(hay) || SPORTS_RE.test(hay);
}

/** Higher score → list first on /blog (Power BI, SQL, Python, datos en Chile). */
export function blogIcpScore(
  title?: string | null,
  excerpt?: string | null,
  slug?: string | null,
  category?: string | null
): number {
  if (isVanityBlogPost(title, excerpt, slug)) return -100;
  const cat = (category || "").toLowerCase();
  if (["deporte", "futbol", "running", "deportes"].includes(cat)) return -50;
  const hay = `${title || ""} ${excerpt || ""} ${slug || ""} ${category || ""}`;
  let score = 0;
  if (/power\s*bi|dax|power query|powerquery/i.test(hay)) score += 5;
  if (/\bsql\b|sql server|t-sql/i.test(hay)) score += 4;
  if (/python|pandas|numpy/i.test(hay)) score += 4;
  if (/an[áa]lisis de datos|business intelligence|dashboard|tablero/i.test(hay)) score += 3;
  if (["power-bi", "sql", "python", "tecnologia"].includes(cat)) score += 2;
  if (score > 0 && /chile/i.test(hay)) score += 2;
  return score;
}