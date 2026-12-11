import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_GUIAS } from "@/lib/leads-magnet";

export const guia: GuiaPasoAPaso = {
  slug: "cuanto-gana-un-analista-de-datos-argentina",
  pais: "ar",
  title: "¿Cuánto gana un analista de datos en Argentina?",
  meta: "Sueldo de analista de datos en Argentina por nivel y provincia, con fuentes. Qué herramientas suben el salario y cómo formarte con un curso en vivo.",
  h1: "¿Cuánto gana un analista de datos en Argentina?",
  subtitle:
    "Conocé los rangos salariales actualizados para analistas de datos en Argentina (en pesos argentinos y referencias remotas en USD) según seniority y provincia, qué habilidades suben más la remuneración y cómo hacer la transición desde Excel.",
  keywordPrincipal: "cuanto gana un analista de datos en argentina",
  keywords: [
    "cuanto gana un analista de datos en argentina",
    "sueldo analista de datos argentina sysarmy",
    "salario data analyst remoto dolares argentina",
    "herramientas analista de datos mejor pagadas argentina",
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
      "Comparar bandas salariales reales de analista de datos en Argentina en relación de dependencia local (ARS) y modalidad contractor/remota (USD), y definir tu ruta práctica para crecer desde Excel.",
    herramienta: "Power BI + SQL + Python + Excel",
    tiempo: "20 minutos",
    bullets: [
      "Bandas locales en ARS (Sysarmy / Glassdoor) y remotas en USD",
      "Cómo comparar relación de dependencia (13 sueldos) vs contractor",
      "Habilidades mejor pagadas: SQL, Power BI, Python e inglés",
    ],
  },
  rutaVisual: [
    { numero: 1, titulo: "Por nivel", resumen: "Junior, Semi Senior y Senior en ARS/USD.", anchorId: "rango-salarial-por-nivel", icono: "chart" },
    { numero: 2, titulo: "ARS vs USD", resumen: "Cómo comparar relación local y contractor.", anchorId: "sueldo-pesos-y-dolares", icono: "table" },
    { numero: 3, titulo: "Stack técnico", resumen: "Power BI, SQL y Python en demanda.", anchorId: "herramientas-que-mas-pagan", icono: "code" },
    { numero: 4, titulo: "Remoto exterior", resumen: "Oportunidades para EE. UU. y Europa.", anchorId: "trabajo-remoto-exterior", icono: "layers" },
    { numero: 5, titulo: "Ruta práctica", resumen: "Cómo dar el salto desde Excel.", anchorId: "ruta-pasar-excel-a-analista", icono: "sparkles" },
  ],
  requisitos: {
    version: "Referencias Sysarmy y Glassdoor Argentina (consultado el 11 de diciembre de 2026)",
    lista: [
      "Base en Excel u operaciones de negocio para reconvertirse a analítica",
    ],
    compatibilidadMacWeb: "Guía informativa aplicable a modalidad local, híbrida y remota en Argentina.",
  },
  secciones: [
    {
      id: "rango-salarial-por-nivel",
      titulo: "Rango salarial por nivel con fuente y fecha",
      esPasoHowTo: false,
      parrafos: [
        "Según las encuestas de sueldos del sector tecnológico y portales de compensación en Argentina (relevamiento Sysarmy y reportes de Glassdoor Argentina, consultados al 11 de diciembre de 2026), el sueldo bruto mensual de un analista de datos en relación de dependencia local varía fuertemente según seniority, tamaño de empresa e industria.",
        "En posiciones Junior (0 a 2 años), las remuneraciones brutas locales se ubican entre $1.300.000 y $1.785.000 ARS mensuales. En perfiles Semi Senior (2 a 4 años), la banda sube a $1.820.000 – $2.558.000 ARS mensuales. Y en roles Senior (4+ años), los salarios brutos locales alcanzan entre $2.650.000 y $3.382.000+ ARS por mes en empresas locales competitivas, especialmente en banca, fintech, telecomunicaciones y e-commerce.",
        "Por plaza geográfica, CABA y GBA concentran el mayor volumen de búsquedas híbridas y los techos salariales locales más altos, seguidos de Córdoba, Rosario (Santa Fe) y Mendoza con polos de software y servicios compartidos en crecimiento.",
      ],
      tabla: {
        caption: "Bandas referenciales de analista de datos en Argentina (Sysarmy / Glassdoor AR, consultado el 11 de diciembre de 2026)",
        encabezados: ["Nivel", "Local bruto mensual (ARS)", "Remoto exterior (USD / mes)"],
        filas: [
          ["Junior (0–2 años)", "$1.300.000 – $1.785.000 ARS", "$800 – $1.100 USD"],
          ["Semi Senior (2–4 años)", "$1.820.000 – $2.558.000 ARS", "$1.300 – $2.100 USD"],
          ["Senior (4+ años)", "$2.650.000 – $3.382.000+ ARS", "$2.100 – $4.300+ USD"],
        ],
      },
    },
    {
      id: "sueldo-pesos-y-dolares",
      titulo: "Sueldo en pesos y en dólares: cómo leerlo",
      esPasoHowTo: false,
      parrafos: [
        "En Argentina conviven dos mercados distintos para el mismo rol. En relación de dependencia local en pesos (ARS), el paquete incluye aguinaldo (SAC), vacaciones pagas, obra social o prepaga y ajustes periódicos por paritarias o inflación —podés seguir la evolución oficial mensual en nuestra sección de [datos económicos de Argentina](/ar/datos).",
        "En contratos contractor en USD para empresas del exterior, el ingreso nominal suele ser mayor en niveles Semi Senior y Senior, pero no incluye aguinaldo, licencias pagas ni cobertura médica por defecto, además de requerir monotributo o exportación de servicios según tu encuadre fiscal. Comparar ambos esquemas exige mirar el ingreso neto anualizado de 13 sueldos locales frente a 12 meses facturados.",
      ],
    },
    {
      id: "herramientas-que-mas-pagan",
      titulo: "Herramientas que más pagan: Power BI, SQL, Python",
      esPasoHowTo: false,
      parrafos: [
        "El mayor salto dentro de la grilla salarial no ocurre solo por sumar años en el CV, sino por pasar de armar reportes manuales en Excel a dominar el tridente técnico más pedido en búsquedas argentinas:",
        "1) SQL para consultar bases relacionales y armar vistas limpias. 2) Power BI con modelado estrella y DAX avanzado para tableros automáticos. 3) Python (Pandas y automatización) para análisis estadístico y limpieza de grandes volúmenes de datos. Si todavía no definiste por cuál empezar, revisá nuestra guía de [cómo aprender Power BI en Argentina](/ar/guias/como-aprender-power-bi-en-argentina).",
      ],
    },
    {
      id: "trabajo-remoto-exterior",
      titulo: "Trabajo remoto para empresas del exterior",
      esPasoHowTo: false,
      parrafos: [
        "Argentina tiene una ventaja horaria directa para trabajar de forma remota con Estados Unidos y Latinoamérica. En roles de Data Analyst o BI Analyst para clientes del exterior, la barrera de entrada rara vez es el título universitario: lo decisivo es manejar inglés conversacional fluido (B2+), resolver pruebas técnicas en SQL y Power BI en vivo y mostrar casos reales en tu portafolio.",
        "Con dos años de experiencia sólida en empresas locales y buen nivel de inglés, muchos analistas argentinos logran dar el salto a bandas de $1.500 a $2.500+ USD mensuales.",
      ],
    },
    {
      id: "ruta-pasar-excel-a-analista",
      titulo: "Ruta para pasar de Excel a analista",
      esPasoHowTo: true,
      resumenHowTo:
        "Aprovechá tu experiencia de negocio en administración, finanzas o ventas y sumá SQL, Power BI y Python en vivo.",
      parrafos: [
        "No necesitás abandonar tu trabajo actual para reconvertirte en analista de datos. Empezá automatizando un reporte real de tu área con Power BI, incorporá SQL para dejar de depender de exportaciones manuales y sumá Python para manipular tablas complejas.",
        "Para recorrer esa ruta acompañado por un profesor en vivo por Zoom (con clases grabadas, clase gratis de prueba y pago en cuotas), conocé el programa de [Análisis de Datos en Argentina](/ar/cursos/analisis-de-datos) y la [guía del curso de Análisis de Datos en Argentina](/ar/guias/curso-analisis-de-datos-argentina).",
      ],
    },
  ],
  erroresComunes: [
    {
      error: "Comparar un salario bruto en ARS contra un honorario contractor en USD sin descontar costos",
      causa: "Olvidar el peso del SAC (13° sueldo), prepaga familiar e impuestos.",
      solucion: "Calculá siempre el neto anual de bolsillo incluyendo aguinaldo y cobertura médica.",
    },
    {
      error: "Postular a búsquedas en el exterior sin un portafolio en SQL y Power BI",
      causa: "Confiar solo en el manejo de Excel intermedio.",
      solucion: "Armá al menos 2 proyectos completos documentados con consultas SQL y medidas DAX.",
    },
    {
      error: "Subestimar el inglés al apuntar a bandas salariales en dólares",
      causa: "Dominar Power BI y SQL pero no poder defender un tablero en una entrevista de 30 minutos en inglés.",
      solucion: "Practicá explicar tus métricas y proyectos en voz alta en inglés técnico mientras armás tu portafolio.",
    },
  ],
  plantilla: {
    titulo: "Comparativa salarial ARS vs USD + checklist técnico Argentina",
    descripcion:
      "Descargá la planilla CSV para comparar propuestas en pesos (con SAC y prepaga) frente a contratos en dólares y revisar las habilidades más demandadas.",
  },
  plantillaArchivo: {
    ...PLANTILLAS_GUIAS.sueldoAnalistaAr,
    etiquetaTipo: "Comparativa + Checklist CSV",
    etiquetaBoton: "Descargar guía gratis",
  },
  faqs: [
    {
      q: "¿Cuánto gana un analista de datos junior en Argentina?",
      a: "Según Sysarmy y Glassdoor Argentina (diciembre 2026), un perfil junior en relación de dependencia local ronda entre $1.300.000 y $1.785.000 ARS brutos mensuales.",
    },
    {
      q: "¿Necesito inglés para trabajar como analista de datos en Argentina?",
      a: "Para empresas locales no siempre es excluyente, aunque abre puertas en multinacionales. Para trabajar remoto en dólares para EE. UU. o Europa, el inglés intermedio-avanzado sí es indispensable.",
    },
    {
      q: "¿Qué curso me conviene si ya sé Excel y quiero ser analista de datos?",
      a: "Un programa práctico que integre Power BI, SQL y Python aplicados a casos reales de negocio, como el curso en vivo de Análisis de Datos de ProgramBI.",
    },
    {
      q: "¿Puedo probar una clase gratis antes de inscribirme?",
      a: "Sí. En la ficha del curso de Análisis de Datos en Argentina podés agendar una clase gratis y pagar en cuotas sin interés.",
    },
  ],
  relacionadas: [
    "recibo-de-sueldo-excel-argentina",
    "calcular-aguinaldo-excel",
    "como-ser-analista-de-datos",
  ],
  enlacesExternos: [
    {
      label: "Encuesta de sueldos Sysarmy Argentina",
      url: "https://sueldos.sysarmy.com/",
      fuente: "Sysarmy",
    },
  ],
  enlacesInternosExtra: [
    { label: "Curso de Análisis de Datos en Argentina", href: "/ar/cursos/analisis-de-datos" },
    { label: "Guía del curso de Análisis de Datos en Argentina", href: "/ar/guias/curso-analisis-de-datos-argentina" },
    { label: "Cómo aprender Power BI en Argentina", href: "/ar/guias/como-aprender-power-bi-en-argentina" },
  ],
};

export default guia;
