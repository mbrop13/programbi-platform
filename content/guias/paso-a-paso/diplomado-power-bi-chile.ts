import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_GUIAS } from "@/lib/leads-magnet";

export const guia: GuiaPasoAPaso = {
  slug: "diplomado-power-bi-chile",
  title: "Diplomado en Power BI vs curso en vivo: cuál elegir",
  meta: "¿Diplomado o curso de Power BI? Compara duración, costo, certificado y empleabilidad. Opción en vivo con clase gratis y 3 cuotas sin interés.",
  h1: "Diplomado de Power BI: ¿vale la pena frente a un curso en vivo?",
  subtitle:
    "Analiza con datos reales qué diferencia a un diplomado universitario de un curso práctico en vivo en Chile: carga horaria, aranceles referenciales con fuente, peso del certificado en el CV y qué contenidos técnicos (DAX, modelado y PL-300) no pueden faltar.",
  keywordPrincipal: "diplomado power bi chile",
  keywords: [
    "diplomado power bi chile",
    "diplomado business intelligence chile",
    "diplomado power bi vs curso",
    "mejor diplomado power bi chile",
  ],
  curso: "power-bi",
  cursoSecundario: "analisis-de-datos",
  herramienta: "Power BI",
  nivel: "Intermedio",
  updated: "2026-12-11",
  published: "2026-12-11",
  fuentesConsultadas: "2026-12-11",
  totalTimeIso: "PT20M",
  en30Segundos: {
    queLogras:
      "Comparar objetivamente un diplomado universitario en Business Intelligence o Power BI frente a un curso especializado en vivo por Zoom, evaluando duración, inversión, empleabilidad y profundidad en DAX y modelado.",
    herramienta: "Power BI Desktop + DAX + Power Query",
    tiempo: "20 minutos",
    bullets: [
      "Objetivo laboral definido: cambio de carrera, ascenso o automatización de reportes",
      "Conocimiento básico de hojas de cálculo (Excel o Google Sheets)",
      "Criterios objetivos para comparar horas prácticas vs credencial académica",
    ],
  },
  rutaVisual: [
    { numero: 1, titulo: "Diferencias", resumen: "Diplomado académico vs curso técnico.", anchorId: "que-es-un-diplomado", icono: "layers" },
    { numero: 2, titulo: "Costos y horas", resumen: "Carga horaria y aranceles referenciales.", anchorId: "duracion-carga-horaria-costo", icono: "table" },
    { numero: 3, titulo: "Valor en el CV", resumen: "Qué evalúan los reclutadores de datos.", anchorId: "certificado-y-valor-cv", icono: "check" },
    { numero: 4, titulo: "Temario clave", resumen: "Power Query, modelo estrella, DAX y PL-300.", anchorId: "que-debe-incluir-buen-programa", icono: "code" },
    { numero: 5, titulo: "Decisión", resumen: "Cómo elegir según tu meta en 90 días.", anchorId: "como-elegir-segun-objetivo", icono: "sparkles" },
  ],
  requisitos: {
    version: "Mercado de capacitación BI en Chile (consultado el 11 de diciembre de 2026)",
    lista: [
      "Excel básico o intermedio",
      "Disponibilidad semanal de 4 a 6 horas para práctica guiada",
    ],
    compatibilidadMacWeb: "Power BI Desktop requiere Windows; las sesiones en vivo por Zoom funcionan en Windows y Mac.",
  },
  secciones: [
    {
      id: "que-es-un-diplomado",
      titulo: "Qué es un diplomado y en qué se diferencia de un curso",
      esPasoHowTo: false,
      parrafos: [
        "En Chile, la palabra «diplomado» suele asociarse a programas de educación continua dictados por universidades o institutos profesionales, habitualmente de 3 a 6 meses de duración, que combinan gestión de datos, fundamentos de Business Intelligence y distintas herramientas de visualización.",
        "Un curso en vivo especializado de Power BI, en cambio, concentra todo el tiempo de clase en dominar una herramienta concreta con ejercicios aplicados: conexión de orígenes, limpieza en Power Query, modelado dimensional, medidas DAX y publicación colaborativa.",
        "Ninguno es universalmente superior al otro: la diferencia clave está en si necesitas una credencial académica amplia en gestión de BI durante varios meses, o si necesitas adquirir dominio práctico de Power BI en pocas semanas para usarlo en tu puesto actual o rendir la certificación oficial.",
        "También conviene considerar el momento profesional en que te encuentras. Quienes lideran áreas comerciales o gerencias sin operar directamente el software suelen buscar diplomados orientados a estrategia y toma de decisiones; en cambio, analistas financieros, ingenieros de control de gestión, contadores y profesionales que quieren construir modelos reales el lunes por la mañana aprovechan mucho más un programa 100 % práctico guiado por un docente en tiempo real.",
      ],
    },
    {
      id: "duracion-carga-horaria-costo",
      titulo: "Duración, carga horaria y costo típico (con fuentes)",
      esPasoHowTo: true,
      resumenHowTo:
        "Compara las 100 a 150 horas y aranceles de un diplomado frente a las 20 horas prácticas por nivel de un curso en vivo.",
      parrafos: [
        "Al revisar la oferta pública de educación continua en Chile (programas de Business Intelligence y Analítica de Datos de casas de estudio como UC Educación Continua, UChile FEN, PUCV y UAI, consultados en 2026), los diplomados universitarios de BI o visualización suelen tener entre 100 y 150 horas cronológicas totales repartidas en 4 a 6 meses.",
        "En términos de inversión, los aranceles publicados para diplomados universitarios de educación continua en Inteligencia de Negocios en Chile suelen ubicarse entre $1.200.000 y más de $2.400.000 CLP antes de becas o convenios de exalumnos, dependiendo de la institución y si incluye módulos de Python, SQL o estrategia corporativa.",
        "Por contraste, un programa especializado y acotado —como un curso en vivo de 20 horas por nivel (Básico-Intermedio y Avanzado)— requiere una fracción menor de tiempo y presupuesto, ofrece pago en 3 cuotas sin interés y permite evaluar primero la metodología mediante una clase gratis.",
      ],
      tabla: {
        caption: "Referencias de mercado en Chile (programas de educación continua universitaria vs curso técnico en vivo, consultado el 11 de diciembre de 2026)",
        encabezados: ["Variable", "Diplomado universitario en BI", "Curso especializado en vivo (ProgramBI)"],
        filas: [
          ["Duración típica", "4 a 6 meses (100 a 150 horas aprox.)", "5 semanas por nivel (20 horas en vivo por nivel)"],
          ["Inversión referencial", "~$1.200.000 a $2.400.000+ CLP (según institución)", "Arancel acotado por nivel o pack, con 3 cuotas sin interés"],
          ["Foco principal", "Visión general de BI, gestión, varias herramientas", "Práctica directa en Power Query, modelo estrella y DAX"],
          ["Prueba previa", "Charlas informativas generales", "Clase gratis práctica disponible antes de inscribirse"],
        ],
      },
    },
    {
      id: "certificado-y-valor-cv",
      titulo: "Qué certificado recibes y qué valor tiene en el CV",
      esPasoHowTo: false,
      parrafos: [
        "El diploma universitario tiene peso institucional cuando postulas a cargos ejecutivos en sectores tradicionales (banca, minería, sector público o grandes corporaciones) donde el área de Recursos Humanos filtra primero por institución académica.",
        "Sin embargo, en entrevistas técnicas para analista de datos, control de gestión o especialista BI, el título del diplomado no responde la pregunta clave del jefe del área: si sabes resolver un cálculo complejo en DAX, modelar una tabla de hechos con múltiples dimensiones o depurar una consulta lenta en Power Query.",
        "Por eso, tanto si haces un diplomado como si tomas un [curso de Power BI en vivo](/cursos/power-bi), lo que realmente diferencia tu currículum es contar con un portafolio verificable y, idealmente, complementar tu certificado de aprobación con la [certificación oficial PL-300 de Microsoft](/guias/certificacion-pl-300-power-bi).",
      ],
    },
    {
      id: "tabla-comparativa-diplomado-vs-curso",
      titulo: "Diplomado universitario vs curso en vivo: tabla comparativa",
      esPasoHowTo: false,
      parrafos: [
        "Antes de comprometer varios meses de presupuesto y tiempo vespertino, evalúa las diferencias operativas en esta matriz de decisión:",
      ],
      tabla: {
        caption: "Matriz de decisión: diplomado vs curso en vivo",
        encabezados: ["Aspecto", "Diplomado universitario", "Curso en vivo por Zoom"],
        filas: [
          ["Velocidad para aplicar en el trabajo", "Media-lenta (muchos módulos teóricos al inicio)", "Inmediata (desde la primera semana trabajas en Desktop)"],
          ["Profundidad en DAX y modelado", "Variable; a veces solo 2 o 3 clases de Power BI", "Alta; foco exclusivo en Power Query, modelo y DAX"],
          ["Acceso a grabaciones", "Depende de la universidad", "Incluido en campus virtual durante el programa"],
          ["Interacción con docente", "Grupos a menudo de 25 a 45 alumnos", "Grupos acotados con resolución de dudas en pantalla"],
          ["Complemento recomendado", "Practicar proyectos reales aparte", "Combinar Power BI + SQL + Python en Análisis de Datos"],
        ],
      },
    },
    {
      id: "que-debe-incluir-buen-programa",
      titulo: "Qué debería incluir un buen programa (DAX, modelado, PL-300)",
      esPasoHowTo: true,
      resumenHowTo:
        "Audita el temario línea por línea antes de matricularte en cualquier programa.",
      parrafos: [
        "Sin importar si eliges un diplomado o un curso técnico, desconfía de los programas que prometen «dominar Power BI» pero dedican el 70 % de las horas a arrastrar gráficos y colores. Un programa sólido debe cubrir cuatro pilares técnicos concretos.",
        "Primero, transformación reproducible en Power Query (lenguaje M básico, limpieza de encabezados, unpivot, merge y append). Segundo, modelado dimensional en esquema estrella (tablas de hechos vs dimensiones, cardinalidad 1 a muchos y tabla calendario dedicada).",
        "Tercero, lenguaje DAX real: diferencia entre columnas calculadas y medidas, contexto de fila frente a contexto de filtro, uso correcto de CALCULATE, funciones de inteligencia de tiempo y variables VAR. Cuarto, gobierno y publicación en Power BI Service (áreas de trabajo, seguridad por filas RLS y actualización programada), alineado con los dominios del examen PL-300.",
      ],
      codigos: [
        {
          titulo: "Ejemplo de patrón DAX obligatorio en todo buen programa: uso de VAR y CALCULATE",
          lenguaje: "dax",
          codigo: `Margen % Acumulado Año =
VAR VentasYTD =
    TOTALYTD([Ventas Netas], Calendario[Fecha])
VAR CostoYTD =
    TOTALYTD([Costo Directo], Calendario[Fecha])
RETURN
    DIVIDE(VentasYTD - CostoYTD, VentasYTD)`,
          nota: "Si un temario no enseña variables VAR ni contexto de filtro con CALCULATE, es solo un taller introductorio de gráficos.",
        },
      ],
    },
    {
      id: "como-elegir-segun-objetivo",
      titulo: "Cómo elegir según tu objetivo",
      esPasoHowTo: true,
      resumenHowTo:
        "Alinea tu inversión de tiempo y dinero con el resultado concreto que buscas en los próximos 90 días.",
      parrafos: [
        "Elige un diplomado universitario si tu empresa te lo financia completo vía franquicia o beca, necesitas una credencial universitaria amplia en gestión de BI y dispones de 4 a 6 meses sin urgencia técnica inmediata.",
        "Elige un curso especializado en vivo —o el programa integral de [análisis de datos](/cursos/analisis-de-datos) que une Power BI, SQL y Python— si necesitas automatizar reportes este trimestre, prepararte para postulaciones reales, aprender directo con un profesor y pagar en 3 cuotas sin interés después de probar una clase gratis.",
        "También puedes profundizar en nuestra comparativa de formatos en [curso online vs presencial de Power BI](/guias/curso-online-vs-presencial-power-bi) para terminar de definir tu plan de estudio. Una regla útil al evaluar cualquier alternativa es preguntar qué proyectos concretos tendrás terminados al finalizar el primer mes y cuántas horas de clase se dedican específicamente a modelado dimensional y lenguaje DAX frente a teoría introductoria.",
      ],
    },
  ],
  erroresComunes: [
    {
      error: "Pagar un diplomado esperando aprender Power BI avanzado en profundidad",
      causa: "Muchos diplomados dedican gran parte de su malla a estrategia, arquitectura general o talleres breves de varias herramientas.",
      solucion: "Revisa cuántas horas exactas corresponden a Power Query, modelado estrella y DAX antes de inscribirte.",
    },
    {
      error: "Elegir solo por el nombre de la institución sin mirar el portafolio resultante",
      causa: "En selección técnica de datos, las pruebas prácticas evalúan modelado y DAX por encima del logo del diploma.",
      solucion: "Asegúrate de terminar el programa con al menos 2 o 3 tableros reales y prepara la certificación PL-300.",
    },
    {
      error: "Subestimar la curva de aprendizaje de DAX cuando no hay práctica semanal",
      causa: "Escuchar clases teóricas extensas sin resolver ejercicios propios en Power BI Desktop.",
      solucion: "Elige un programa con ejercicios obligatorios, archivos reales y retroalimentación directa del profesor.",
    },
  ],
  plantilla: {
    titulo: "Matriz comparativa: Diplomado vs Curso en vivo de Power BI",
    descripcion:
      "Descarga la tabla evaluadora con 12 preguntas para comparar temarios, horas reales de DAX, costos y retorno laboral.",
  },
  plantillaArchivo: {
    ...PLANTILLAS_GUIAS.diplomadoPowerBiChile,
    etiquetaTipo: "Matriz evaluadora CSV",
    etiquetaBoton: "Descargar matriz gratis",
  },
  faqs: [
    {
      q: "¿Un diplomado en Power BI pesa más que un curso en el CV?",
      a: "En empresas tradicionales o sector público la marca universitaria ayuda en el primer filtro de RR. HH., pero en entrevistas técnicas de datos pesa más demostrar dominio de modelado estrella, DAX, Power Query y certificaciones como PL-300.",
    },
    {
      q: "¿Cuánto dura un curso práctico de Power BI frente a un diplomado?",
      a: "Un diplomado universitario suele tomar entre 4 y 6 meses (100 a 150 horas). Un curso en vivo enfocado en Power BI permite dominar desde cero hasta publicación en 20 horas por nivel.",
    },
    {
      q: "¿Puedo prepararme para el examen PL-300 sin hacer un diplomado?",
      a: "Sí. El examen PL-300 de Microsoft evalúa competencias técnicas específicas de preparación, modelado, visualización y administración en Power BI que se cubren directamente en cursos especializados y práctica guiada.",
    },
    {
      q: "¿Puedo probar el curso en vivo antes de decidirme?",
      a: "Sí, puedes agendar una clase gratis en vivo y, si decides continuar, pagar tu inscripción en hasta 3 cuotas sin interés.",
    },
  ],
  relacionadas: [
    "certificacion-pl-300-power-bi",
    "curso-online-vs-presencial-power-bi",
    "automatizar-reportes-con-power-bi",
  ],
  enlacesExternos: [
    {
      label: "Examen oficial Microsoft Certified: Power BI Data Analyst Associate (PL-300)",
      url: "https://learn.microsoft.com/es-es/credentials/certifications/data-analyst-associate/",
      fuente: "Microsoft Learn",
    },
  ],
  enlacesInternosExtra: [
    { label: "Curso de Power BI en vivo en Chile", href: "/cursos/power-bi" },
    { label: "Certificación PL-300 de Power BI", href: "/guias/certificacion-pl-300-power-bi" },
    { label: "Curso online vs presencial de Power BI", href: "/guias/curso-online-vs-presencial-power-bi" },
  ],
};

export default guia;
