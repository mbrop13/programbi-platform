import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_GUIAS } from "@/lib/leads-magnet";

export const guia: GuiaPasoAPaso = {
  slug: "cuanto-gana-un-analista-de-datos-mexico",
  pais: "mx",
  title: "¿Cuánto gana un analista de datos en México? (2027)",
  meta: "Sueldo de analista de datos en México por nivel y ciudad, con fuentes. Qué herramientas suben el salario y cómo empezar con un curso en vivo.",
  h1: "¿Cuánto gana un analista de datos en México?",
  subtitle:
    "Consulta los rangos salariales reales de un analista de datos en México por experiencia (junior, semi senior y senior) y por ciudad (CDMX, Monterrey y Guadalajara), con fuentes de mercado, herramientas que mejor pagan y ruta para dar el salto desde Excel.",
  keywordPrincipal: "cuanto gana un analista de datos en mexico",
  keywords: [
    "cuanto gana un analista de datos en mexico",
    "sueldo analista de datos cdmx monterrey guadalajara",
    "salario data analyst mexico 2027",
    "herramientas analista de datos mejor pagadas",
  ],
  curso: "analisis-de-datos",
  cursoSecundario: "power-bi",
  herramienta: "Power BI",
  nivel: "Básico",
  updated: "2026-12-11",
  published: "2026-12-11",
  fuentesConsultadas: "2026-12-11",
  totalTimeIso: "PT20M",
  en30Segundos: {
    queLogras:
      "Conocer bandas salariales verificables de analista de datos en México según seniority y plaza, entender qué habilidades multiplican tu compensación (SQL, Power BI, Python e inglés) y trazar un plan de 6 meses.",
    herramienta: "Power BI + SQL + Python + Excel",
    tiempo: "20 minutos",
    bullets: [
      "Bandas salariales en México por seniority y plaza (CDMX, Monterrey, Guadalajara)",
      "Herramientas que multiplican tu sueldo: SQL, Power BI y Python",
      "Ruta práctica de 6 meses para pasar de Excel a analista de datos",
    ],
  },
  rutaVisual: [
    { numero: 1, titulo: "Por nivel", resumen: "Junior, Semi Senior y Senior en MXN/USD.", anchorId: "rango-salarial-por-nivel", icono: "chart" },
    { numero: 2, titulo: "Por ciudad", resumen: "CDMX, Monterrey y Guadalajara.", anchorId: "sueldo-por-ciudad-cdmx-mty-gdl", icono: "layers" },
    { numero: 3, titulo: "Herramientas", resumen: "Power BI, SQL y Python en demanda.", anchorId: "que-herramientas-pagan-mas", icono: "code" },
    { numero: 4, titulo: "Roles", resumen: "Analista de datos vs BI vs Data Scientist.", anchorId: "analista-datos-vs-bi-vs-cientifico", icono: "table" },
    { numero: 5, titulo: "Ruta 6 meses", resumen: "Plan práctico desde Excel.", anchorId: "ruta-de-6-meses", icono: "sparkles" },
  ],
  requisitos: {
    version: "Referencias OCCMundial, Indeed, Glassdoor y Levels.fyi (dic 2026)",
    lista: [
      "Experiencia previa en áreas administrativas, finanzas, ventas u operaciones con Excel",
    ],
    compatibilidadMacWeb: "Guía informativa aplicable a carreras remotas e híbridas en México.",
  },
  secciones: [
    {
      id: "rango-salarial-por-nivel",
      titulo: "Rango salarial por nivel (junior, semi sr, sr) con fuente",
      esPasoHowTo: false,
      parrafos: [
        "De acuerdo con promedios y bandas salariales publicadas por portales de empleo y compensación en México (OCCMundial, Indeed México, Glassdoor México y Levels.fyi, consultados al 11 de diciembre de 2026), el sueldo bruto mensual de un analista de datos presenta una dispersión clara según experiencia e industria.",
        "En nivel Junior (0 a 2 años de experiencia), los sueldos brutos mensuales en empresas locales se ubican habitualmente entre $15,000 y $25,000 MXN al mes. En nivel Semi Senior o Mid (2 a 4 años), la banda sube a un rango de $28,000 a $42,000 MXN mensuales. Y en perfiles Senior o Lead (4+ años con dominio técnico sólido e inglés), las ofertas en México superan los $50,000 a $80,000+ MXN mensuales.",
        "Además, los profesionales bilingües que trabajan de forma remota para empresas de Estados Unidos pueden percibir compensaciones en dólares estadounidenses equivalentes a $2,500 a $4,000+ USD al mes según especialidad.",
      ],
      tabla: {
        caption: "Bandas referenciales de sueldo bruto mensual en México (OCCMundial, Indeed, Glassdoor, Levels.fyi — dic 2026)",
        encabezados: ["Nivel (Seniority)", "Experiencia típica", "Sueldo bruto mensual (MXN)", "Remoto USD (referencia bilingüe)"],
        filas: [
          ["Junior", "0 a 2 años", "$15,000 – $25,000 MXN", "$1,200 – $1,800 USD"],
          ["Semi Senior / Mid", "2 a 4 años", "$28,000 – $42,000 MXN", "$1,800 – $2,800 USD"],
          ["Senior / Lead", "4+ años", "$50,000 – $80,000+ MXN", "$2,500 – $4,000+ USD"],
        ],
      },
    },
    {
      id: "sueldo-por-ciudad-cdmx-mty-gdl",
      titulo: "Sueldo por ciudad: CDMX, Monterrey, Guadalajara",
      esPasoHowTo: false,
      parrafos: [
        "La ubicación sigue influyendo en el salario base y en las prestaciones superiores a la ley (vales, fondo de ahorro, gastos médicos mayores), especialmente en esquemas híbridos.",
        "Ciudad de México concentra la mayor densidad de corporativos financieros, retail, consumo masivo y startups fintech, con promedios ligeramente superiores en cargos Semi Senior y Senior ($32,000 a $65,000 MXN). Monterrey destaca por manufactura avanzada, logística y nearshoring industrial con fuerte demanda de analistas BI bilingües. Guadalajara compite activamente en tecnología, centros de servicios compartidos y consultoría IT.",
        "Si trabajas fuera de estas tres metrópolis, el trabajo remoto o híbrido te permite acceder a tabuladores de CDMX o Monterrey siempre que cuentes con portafolio comprobable en Power BI, SQL y Python.",
      ],
    },
    {
      id: "que-herramientas-pagan-mas",
      titulo: "Qué herramientas pagan más: Power BI, SQL, Python",
      esPasoHowTo: false,
      parrafos: [
        "Un perfil que solo maneja Excel suele quedarse estancado en vacantes administrativas de entrada ($14,000 a $20,000 MXN). El salto salarial real ocurre al incorporar tres herramientas complementarias:",
        "1) SQL: indispensable para consultar directamente bases de datos corporativas sin esperar a que Sistemas envíe un CSV. 2) Power BI (Power Query + modelado estrella + DAX): la herramienta de BI más solicitada por empresas mexicanas para automatizar tableros gerenciales. 3) Python (Pandas y automatización): abre la puerta a limpieza compleja, análisis estadístico y perfiles mejor remunerados en tecnología y finanzas.",
        "Puedes profundizar en la ruta local con nuestra guía de [cómo aprender Power BI en México](/mx/guias/como-aprender-power-bi-en-mexico) o revisar el detalle del [curso de Análisis de Datos en México](/mx/cursos/analisis-de-datos).",
      ],
    },
    {
      id: "analista-datos-vs-bi-vs-cientifico",
      titulo: "Analista de datos vs analista de BI vs científico de datos",
      esPasoHowTo: false,
      parrafos: [
        "Aunque muchas vacantes mezclan los títulos, en la práctica el mercado mexicano diferencia tres perfiles según su enfoque técnico y su banda salarial:",
      ],
      tabla: {
        caption: "Diferencias de rol, herramientas y enfoque en México",
        encabezados: ["Rol", "Foco principal", "Stack más pedido"],
        filas: [
          ["Analista de Datos", "Limpiar datos, responder preguntas de negocio, métricas y análisis exploratorio", "SQL, Excel avanzado, Power BI/Tableau, Python básico"],
          ["Analista de BI", "Modelado dimensional, ETL/Power Query, KPIs oficiales y gobierno de tableros", "Power BI (DAX), SQL Server, Power Automate / Fabric"],
          ["Científico de Datos", "Modelos predictivos, machine learning, experimentación estadística y despliegue", "Python avanzado, SQL, estadística, cloud / ML"],
        ],
      },
    },
    {
      id: "como-pasar-de-excel-a-analista",
      titulo: "Cómo pasar de Excel a analista de datos",
      esPasoHowTo: true,
      resumenHowTo:
        "Apóyate en tu conocimiento de negocio actual y reemplaza procesos manuales por SQL, Power BI y Python.",
      parrafos: [
        "Si hoy trabajas en ventas, finanzas, contabilidad, logística o recursos humanos usando Excel todos los días, ya tienes la mitad más difícil del perfil de analista: entiendes qué significan los números del negocio.",
        "En lugar de renunciar para estudiar dos años desde cero, transforma primero tus propios reportes mensuales en tableros automatizados de Power BI y aprende a consultar la base de origen con SQL. Eso construye experiencia verificable en tu empleo actual antes de postular a una vacante formal de Data Analyst.",
      ],
    },
    {
      id: "ruta-de-6-meses",
      titulo: "Ruta de 6 meses",
      esPasoHowTo: true,
      resumenHowTo:
        "Estructura tu transición en bloques prácticos con entregables visibles para tu CV.",
      parrafos: [
        "Meses 1–2: Domina SQL (SELECT, JOIN, GROUP BY, CTEs y funciones de ventana) y Power BI con modelado estrella y DAX.",
        "Meses 3–4: Suma Python con Pandas para limpieza de datos y automatización, más un proyecto de portafolio con datos reales de ventas, finanzas o rotación.",
        "Meses 5–6: Practica casos técnicos de entrevista y optimiza tu CV destacando ahorro de horas e impacto en KPIs. Si prefieres recorrer esta ruta guiado en vivo por Zoom con profesor, revisa el programa de [Análisis de Datos en México](/mx/cursos/analisis-de-datos) (clase gratis disponible y 3 cuotas sin interés) y su guía relacionada de [curso de análisis de datos en México](/mx/guias/curso-analisis-de-datos-mexico).",
      ],
    },
  ],
  erroresComunes: [
    {
      error: "Postular solo con certificados de cursos grabados sin ningún proyecto propio",
      causa: "Los reclutadores técnicos piden ver cómo modelas datos y resuelves preguntas reales en SQL o Power BI.",
      solucion: "Publica al menos 2 tableros o análisis documentados en tu portafolio usando datasets realistas.",
    },
    {
      error: "Aprender Machine Learning complejo antes de dominar SQL y Power BI",
      causa: "Más del 80 % de las vacantes de entrada en México priorizan SQL, BI y comunicación de métricas.",
      solucion: "Asegura primero Excel + SQL + Power BI y luego suma Python aplicado.",
    },
    {
      error: "Comparar sueldos brutos mensuales sin revisar prestaciones superiores o modalidad",
      causa: "Un sueldo ligeramente menor con fondo de ahorro, aguinaldo de 30 días y GMM puede superar a un esquema sin prestaciones.",
      solucion: "Calcula tu compensación total anualizada antes de negociar una oferta.",
    },
  ],
  plantilla: {
    titulo: "Guía comparativa de salarios y roadmap 6 meses (México)",
    descripcion:
      "Descarga la tabla referencial por nivel/ciudad y el checklist de habilidades técnicas para preparar tu cambio de perfil.",
  },
  plantillaArchivo: {
    ...PLANTILLAS_GUIAS.sueldoAnalistaMx,
    etiquetaTipo: "Tabla + Roadmap CSV",
    etiquetaBoton: "Descargar guía gratis",
  },
  faqs: [
    {
      q: "¿Cuánto gana un analista de datos junior en México?",
      a: "De acuerdo con referencias de OCCMundial, Indeed y Glassdoor México, un perfil junior percibe entre $15,000 y $25,000 MXN brutos mensuales.",
    },
    {
      q: "¿Qué necesito aprender para subir de sueldo como analista?",
      a: "Combinar SQL + Power BI (modelado y DAX) + Python (Pandas), además de inglés intermedio-avanzado si buscas plazas en corporativos multinacionales o trabajo remoto.",
    },
    {
      q: "¿Puedo empezar sin título en ingeniería en sistemas?",
      a: "Sí. Muchos analistas de datos en México provienen de administración, finanzas, economía, contaduría o ingeniería industrial y validan su perfil con proyectos técnicos y cursos especializados.",
    },
    {
      q: "¿Puedo probar el curso de Análisis de Datos antes de inscribirme?",
      a: "Sí. Puedes reservar una clase gratis en vivo y optar al pago en 3 cuotas sin interés.",
    },
  ],
  relacionadas: [
    "curso-analisis-de-datos-mexico",
    "como-aprender-power-bi-en-mexico",
    "plantilla-aguinaldo-excel",
  ],
  enlacesExternos: [
    {
      label: "Búsquedas y referencias salariales en OCCMundial México",
      url: "https://www.occ.com.mx/",
      fuente: "OCCMundial",
    },
  ],
  enlacesInternosExtra: [
    { label: "Curso de Análisis de Datos en México", href: "/mx/cursos/analisis-de-datos" },
    { label: "Guía del curso de Análisis de Datos en México", href: "/mx/guias/curso-analisis-de-datos-mexico" },
    { label: "Cómo aprender Power BI en México", href: "/mx/guias/como-aprender-power-bi-en-mexico" },
  ],
};

export default guia;
