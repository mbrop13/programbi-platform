import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_GUIAS } from "@/lib/leads-magnet";

export const guia: GuiaPasoAPaso = {
  slug: "power-bi-mineria-dashboard-oee",
  title: "Dashboard OEE en minería con Power BI: guía y plantilla",
  meta: "Crea un dashboard de OEE y mantenimiento de flota minera en Power BI: KPIs, modelo de datos y DAX. Plantilla gratis y curso para minería.",
  h1: "Dashboard de OEE para minería en Power BI (paso a paso)",
  subtitle:
    "Diseña un tablero operacional de OEE (Disponibilidad, Rendimiento y Calidad), MTBF y MTTR para flota de camiones CAEX, palas o chancadores en Power BI: modelo de datos de turnos, medidas DAX exactas, alertas para mantenimiento y plantilla descargable.",
  keywordPrincipal: "dashboard oee mineria power bi",
  keywords: [
    "dashboard oee mineria power bi",
    "oee power bi dax",
    "kpis mantenimiento mineria power bi",
    "mtbf mttr power bi mineria",
  ],
  curso: "analitica-mineria",
  cursoSecundario: "power-bi",
  herramienta: "Power BI",
  nivel: "Intermedio",
  updated: "2026-12-11",
  published: "2026-12-11",
  fuentesConsultadas: "2026-12-11",
  totalTimeIso: "PT30M",
  en30Segundos: {
    queLogras:
      "Implementar en Power BI un modelo estrella para turnos mineros y eventos de mantenimiento, escribir las medidas DAX de Disponibilidad, Rendimiento, Calidad, OEE, MTBF y MTTR, y descargar el dataset base de flota.",
    herramienta: "Power BI Desktop + DAX + Power Query",
    tiempo: "30 minutos",
    bullets: [
      "Power BI Desktop instalado en Windows",
      "Registro de turnos/horómetros y eventos de detención de equipos",
      "Nociones básicas de tablas y relaciones en Power BI",
    ],
  },
  rutaVisual: [
    { numero: 1, titulo: "Qué es OEE", resumen: "Disponibilidad, rendimiento y calidad en mina.", anchorId: "que-es-oee-y-por-que-importa", icono: "layers" },
    { numero: 2, titulo: "Datos base", resumen: "Tablas de turnos, producción y fallas.", anchorId: "datos-que-necesitas", icono: "database" },
    { numero: 3, titulo: "Modelo estrella", resumen: "Arquitectura sin relaciones muchos a muchos.", anchorId: "modelo-de-datos-recomendado", icono: "table" },
    { numero: 4, titulo: "Medidas DAX", resumen: "OEE %, MTBF y MTTR paso a paso.", anchorId: "medidas-dax-del-oee", icono: "code" },
    { numero: 5, titulo: "Tablero y flujo", resumen: "Visuales de alerta y descarga de plantilla.", anchorId: "visuales-alertas-mantenimiento", icono: "chart" },
  ],
  requisitos: {
    version: "Power BI Desktop (gratuito en local)",
    lista: [
      "Registro operacional por equipo y turno (A/B o Día/Noche)",
      "Log histórico de detenciones programadas y no programadas",
    ],
    compatibilidadMacWeb: "Power BI Desktop funciona de forma nativa en Windows; en macOS requiere máquina virtual.",
  },
  secciones: [
    {
      id: "que-es-oee-y-por-que-importa",
      titulo: "Qué es el OEE y por qué importa en minería",
      esPasoHowTo: false,
      parrafos: [
        "El OEE (Overall Equipment Effectiveness o Eficiencia General de los Equipos) resume en un solo porcentaje cuánto tiempo productivo real entrega un activo crítico —como un camión de extracción, una pala hidráulica o una línea de chancado— frente a su capacidad teórica ideal.",
        "En operaciones mineras, mirar solo toneladas movidas o disponibilidad física por separado oculta pérdidas importantes: un equipo puede tener 90 % de disponibilidad mecánica, pero operar a baja velocidad por cuellos de botella en ruta o generar rechazos/reprocesos en planta. El OEE conecta los tres mundos en una métrica unificada: Disponibilidad × Rendimiento × Calidad.",
        "Llevar este cálculo desde planillas de turno dispersas hacia Power BI elimina el cierre manual de fin de semana y permite a jefes de turno, planificación y confiabilidad detectar qué flota o modo de falla explica la caída de producción.",
      ],
      tabla: {
        caption: "Componentes del OEE y KPIs complementarios de confiabilidad en minería",
        encabezados: ["Indicador", "Fórmula conceptual", "Qué revela en operación minera"],
        filas: [
          ["Disponibilidad %", "Horas Operativas / Horas Planificadas", "Pérdidas por fallas mecánicas, mantenciones no programadas y esperas"],
          ["Rendimiento %", "Toneladas Reales / Capacidad Nominal", "Baja velocidad, congestión en ruta, tiempos de carguío o ciclos lentos"],
          ["Calidad %", "Toneladas Útiles / Toneladas Totales", "Material fuera de especificación, reproceso en planta o dilución"],
          ["MTBF (horas)", "Horas Operativas / N° Fallas no programadas", "Tiempo promedio entre detenciones; clave para confiabilidad de flota"],
        ],
      },
    },
    {
      id: "datos-que-necesitas",
      titulo: "Datos que necesitas: disponibilidad, rendimiento, calidad",
      esPasoHowTo: true,
      resumenHowTo:
        "Separa en tres tablas de hechos o columnas limpias los tiempos de turno, producción efectiva y detenciones.",
      parrafos: [
        "Para calcular OEE con rigor en minería necesitas tres pilares de información registrados de forma consistente por equipo y turno (A/B o Día/Noche):",
        "1) Disponibilidad: Tiempo Planificado de operación (por ejemplo 12 horas por turno menos detenciones programadas según tu estándar operacional) frente al Tiempo Operativo Real tras descontar fallas mecánicas, eléctricas o esperas.",
        "2) Rendimiento: Producción real (toneladas por hora efectiva o ciclos completados) dividida por la capacidad nominal de diseño del equipo o circuito.",
        "3) Calidad: Material o producto dentro de especificación (granulometría, ley objetivo o toneladas útiles sin reproceso) dividido por el total procesado.",
      ],
      lista: [
        "Tabla de Equipos (Flota, Modelo, Capacidad Nominal t/h, Área Mina/Planta).",
        "Registro de Turnos (Fecha, Turno, Equipo_ID, Horas Planificadas, Horas Operativas, Toneladas Reales, Toneladas Útiles).",
        "Log de Detenciones (Equipo_ID, Inicio, Fin, Tipo Programada/No Programada, Código de Falla).",
      ],
    },
    {
      id: "modelo-de-datos-recomendado",
      titulo: "Modelo de datos recomendado",
      esPasoHowTo: true,
      resumenHowTo:
        "Construye un esquema estrella donde las dimensiones filtren simultáneamente la tabla de producción y la de fallas.",
      parrafos: [
        "Un error típico en tableros de minería es intentar unir directamente la tabla de producción por turno con la tabla de eventos de falla (relación muchos a muchos). Eso genera ambigüedades y duplicación de toneladas.",
        "La arquitectura correcta es un esquema estrella limpio: dos tablas de hechos (`Hechos_Turnos` y `Hechos_Detenciones`) que no se conectan entre sí, sino que comparten dimensiones conformadas: `Dim_Calendario`, `Dim_Equipos` y `Dim_Turnos`.",
        "Al estructurar el modelo de este modo, cuando un jefe de mantenimiento selecciona el camión `CAEX-14` o el mes de noviembre en un segmentador del tablero, el filtro fluye de manera unidireccional desde las dimensiones hacia ambas tablas de hechos al mismo tiempo. Así puedes ver en una sola pantalla las horas operativas, las toneladas movidas, el OEE resultante y el detalle exacto de fallas hidráulicas o eléctricas ocurridas en ese mismo equipo y período.",
        "Adicionalmente, conviene incluir en `Dim_Equipos` atributos operativos clave como flota, fabricante, año de puesta en servicio, capacidad nominal en toneladas por hora y centro de costo o faena. Esos atributos te permitirán comparar no solo camión por camión, sino también evaluar si una flota específica pierde rendimiento frente a su estándar de diseño o si cierto turno nocturno concentra mayor proporción de esperas operacionales, optimizando así la programación de mantenciones preventivas y la asignación de rutas de acarreo.",
        "Si quieres revisar nuestra plantilla base ya armada para flota minera, puedes complementarla directamente en [plantilla OEE y mantenimiento minería Power BI](/plantillas/oee-mantenimiento-mineria-power-bi).",
      ],
    },
    {
      id: "medidas-dax-del-oee",
      titulo: "Medidas DAX del OEE",
      esPasoHowTo: true,
      resumenHowTo:
        "Escribe cada componente como medida separada usando DIVIDE y multiplícalos en la medida final de OEE.",
      parrafos: [
        "Nunca promedies porcentajes de OEE ya calculados fila por fila en Power Query: el OEE de una flota o de un mes debe calcularse agregando primero los numeradores y denominadores. Repasa nuestras recomendaciones de [funciones DAX más importantes](/guias/funciones-dax-mas-importantes) si estás partiendo con medidas.",
      ],
      codigos: [
        {
          titulo: "Medidas DAX para Disponibilidad, Rendimiento, Calidad, OEE, MTBF y MTTR",
          lenguaje: "dax",
          codigo: `Horas Planificadas = SUM(Hechos_Turnos[Horas_Planificadas])
Horas Operativas = SUM(Hechos_Turnos[Horas_Operativas])

Disponibilidad % =
DIVIDE([Horas Operativas], [Horas Planificadas])

Rendimiento % =
VAR TonReales = SUM(Hechos_Turnos[Toneladas_Reales])
VAR TonTeoricas =
    SUMX(
        Hechos_Turnos,
        Hechos_Turnos[Horas_Operativas] * RELATED(Dim_Equipos[Capacidad_Nominal_TH])
    )
RETURN
    DIVIDE(TonReales, TonTeoricas)

Calidad % =
DIVIDE(
    SUM(Hechos_Turnos[Toneladas_Utiles]),
    SUM(Hechos_Turnos[Toneladas_Reales])
)

OEE % =
[Disponibilidad %] * [Rendimiento %] * [Calidad %]

N Fallas =
CALCULATE(
    COUNTROWS(Hechos_Detenciones),
    Hechos_Detenciones[Tipo] = "No Programada"
)

MTBF (h) = DIVIDE([Horas Operativas], [N Fallas])`,
          nota: "DIVIDE protege tus tarjetas KPI cuando en un turno seleccionado no hubo fallas no programadas.",
        },
      ],
    },
    {
      id: "visuales-alertas-mantenimiento",
      titulo: "Visuales y alertas para mantenimiento",
      esPasoHowTo: true,
      resumenHowTo:
        "Organiza el lienzo en 3 niveles: tarjetas ejecutivas arriba, Pareto de fallas al centro y detalle por equipo abajo.",
      parrafos: [
        "Un dashboard de mantenimiento efectivo se lee en 10 segundos durante la reunión de cambio de turno. En la franja superior ubica cuatro tarjetas KPI con formato condicional: OEE %, Disponibilidad %, Rendimiento % y MTBF (horas entre fallas), comparadas contra la meta semanal de la faena y el promedio móvil del último mes.",
        "En la zona central combina una matriz o gráfico de barras horizontales por flota y un diagrama de Pareto de detenciones no programadas (horas perdidas por sistema: hidráulico, neumáticos, motor, eléctrico). En la parte inferior deja la tabla detalle por camión o pala para que planificación pueda filtrar equipos por debajo del umbral objetivo.",
        "También es muy útil añadir segmentadores por turno (Día/Noche), guardia y tipo de flota para detectar si una caída de rendimiento ocurre por condiciones de ruta o por atrasos en mantenciones preventivas.",
      ],
    },
    {
      id: "descarga-la-plantilla",
      titulo: "Descarga la plantilla",
      esPasoHowTo: true,
      resumenHowTo:
        "Reutiliza el dataset de flota minera disponible en nuestro repositorio de plantillas.",
      parrafos: [
        "Para que no tengas que inventar registros de turnos y fallas desde cero, puedes descargar el dataset de práctica directamente aquí abajo en el formulario o visitar la página dedicada de nuestra [plantilla OEE y mantenimiento para minería en Power BI](/plantillas/oee-mantenimiento-mineria-power-bi), donde además detallamos la estructura de columnas.",
        "Al abrir el archivo CSV en Power BI Desktop, el primer paso recomendado en Power Query es verificar los tipos de datos de fecha, hora de inicio/término y códigos de equipo, crear una tabla `Dim_Equipos` con valores únicos de ID de camión o pala, y separar los registros de detenciones programadas de las fallas imprevistas para que tus tarjetas de MTBF y Disponibilidad no mezclen mantenciones planificadas con averías reales.",
      ],
    },
    {
      id: "del-dashboard-al-curso-mineria",
      titulo: "Del dashboard al curso de analítica para minería",
      esPasoHowTo: false,
      parrafos: [
        "Construir el OEE en Power BI es el primer paso; en operaciones reales pronto necesitas consolidar bases Mina–Planta–RR. HH., consultar historiales en SQL, aplicar seguridad por jefe de área (RLS) y proyectar fallas con Python.",
        "Todo eso forma parte de nuestro [curso de Análisis de Datos para la Minería](/cursos/analitica-mineria) en vivo por Zoom (disponible con clase gratis y pago en 3 cuotas sin interés), cuya estructura por niveles puedes revisar también en la [guía del curso de analítica minera en Chile](/guias/curso-analitica-mineria-chile). Así conectas la reportabilidad diaria de planta y flota con herramientas modernas de análisis industrial.",
        "En operaciones reales, automatizar el tablero de OEE suele ahorrar varias horas semanales de consolidación manual en planillas de Excel entre turno día y turno noche, permitiendo que ingenieros de confiabilidad, supervisores de mantenimiento y planificadores trabajen sobre una única versión oficial de las cifras de disponibilidad y rendimiento.",
      ],
    },
  ],
  erroresComunes: [
    {
      error: "Promediar la columna OEE por fila con AVERAGE",
      causa: "Un turno de 2 horas operativas pesa igual que uno de 12 horas si usas promedio simple.",
      solucion: "Calcula siempre Disponibilidad, Rendimiento y Calidad agregando las sumas de horas y toneladas con medidas DAX.",
    },
    {
      error: "Unir directamente Hechos_Turnos con Hechos_Detenciones",
      causa: "Genera relaciones muchos a muchos y multiplica las toneladas reportadas.",
      solucion: "Mantén ambas tablas separadas y conéctalas a través de Dim_Calendario y Dim_Equipos.",
    },
    {
      error: "No estandarizar los códigos de detención entre turnos",
      causa: "Los supervisores escriben el mismo modo de falla con nombres distintos en cada guardia.",
      solucion: "Normaliza un catálogo maestro de códigos de falla en Power Query antes de alimentar el Pareto.",
    },
  ],
  plantilla: {
    titulo: "Dataset de OEE y mantenimiento de flota minera (.csv)",
    descripcion:
      "Descarga el mismo dataset utilizado en /plantillas/oee-mantenimiento-mineria-power-bi para armar tu modelo de Disponibilidad, MTBF y OEE en Power BI.",
  },
  plantillaArchivo: {
    ...PLANTILLAS_GUIAS.oeeMineriaPowerBi,
    etiquetaTipo: "Dataset minería CSV",
    etiquetaBoton: "Descargar dataset OEE",
  },
  faqs: [
    {
      q: "¿Qué porcentaje de OEE se considera bueno en minería?",
      a: "Depende del tipo de operación (rajo abierto vs planta de procesamiento), pero más importante que un número universal es medir la tendencia contra tu propia línea base y distinguir pérdidas por disponibilidad mecánica de pérdidas operacionales.",
    },
    {
      q: "¿Puedo calcular MTBF y MTTR en el mismo tablero de Power BI?",
      a: "Sí. Solo necesitas una tabla de hechos de detenciones con fecha/hora de inicio, término y clasificación de falla no programada conectada a la misma dimensión de equipos.",
    },
    {
      q: "¿Sirve este modelo si mis datos vienen de Dispatch o planillas de turno en Excel?",
      a: "Sí. Power Query permite unificar exportaciones CSV de sistemas de despacho con planillas manuales de taller bajo el mismo modelo estrella.",
    },
    {
      q: "¿Puedo probar el curso de Analítica para la Minería antes de matricularme?",
      a: "Sí. Puedes reservar una clase gratis en vivo y luego pagar en hasta 3 cuotas sin interés.",
    },
  ],
  relacionadas: [
    "funciones-dax-mas-importantes",
    "curso-analitica-mineria-chile",
    "dashboard-de-ventas-en-power-bi-paso-a-paso",
  ],
  enlacesExternos: [
    {
      label: "Documentación oficial de DAX en Power BI",
      url: "https://learn.microsoft.com/es-es/dax/dax-overview",
      fuente: "Microsoft Learn",
    },
  ],
  enlacesInternosExtra: [
    { label: "Curso de Análisis de Datos para la Minería", href: "/cursos/analitica-mineria" },
    { label: "Plantilla OEE mantenimiento minería Power BI", href: "/plantillas/oee-mantenimiento-mineria-power-bi" },
    { label: "Funciones DAX más importantes", href: "/guias/funciones-dax-mas-importantes" },
  ],
};

export default guia;
