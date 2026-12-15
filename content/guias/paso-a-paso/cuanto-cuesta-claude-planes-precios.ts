import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_GUIAS } from "@/lib/leads-magnet";

export const guia: GuiaPasoAPaso = {
  slug: "cuanto-cuesta-claude-planes-precios",
  title: "Cuánto cuesta Claude: planes, precio y cuál elegir",
  meta: "Planes de Claude (Free, Pro, Max y equipos): qué incluye cada uno, cómo se paga desde Latinoamérica y cuándo conviene aprenderlo en un curso.",
  h1: "Cuánto cuesta Claude: planes y precios (y cuál te conviene)",
  subtitle:
    "Revisa los precios oficiales vigentes de Anthropic (Free, Pro, Max y Team), límites reales de uso, formas de pago desde Chile, Perú, México y Colombia, comparativa frente a ChatGPT y Gemini, y qué plan necesitas para analizar datos y Excel.",
  keywordPrincipal: "cuanto cuesta claude",
  keywords: [
    "cuanto cuesta claude",
    "claude precio planes",
    "claude pro precio",
    "claude max precio",
  ],
  curso: "claude",
  cursoSecundario: "analisis-de-datos",
  herramienta: "IA",
  nivel: "Básico",
  updated: "2026-12-11",
  published: "2026-12-11",
  fuentesConsultadas: "2026-12-11",
  totalTimeIso: "PT20M",
  en30Segundos: {
    queLogras:
      "Conocer los precios oficiales actuales de Claude (Free, Pro, Max y Team), entender qué incluye cada nivel para analizar planillas, usar Proyectos o Claude Cowork, y elegir sin pagar de más.",
    herramienta: "Claude (Anthropic) Web, Desktop y Excel",
    tiempo: "20 minutos",
    bullets: [
      "Cuenta gratuita de Claude en claude.ai para probar el nivel Free",
      "Tarjeta internacional habilitada para suscripciones en USD si pasas a Pro o Max",
      "Archivos de ejemplo anonimizados antes de cargar planillas reales",
    ],
  },
  rutaVisual: [
    { numero: 1, titulo: "Planes y precios", resumen: "Free, Pro, Max y Team según claude.com.", anchorId: "planes-claude-hoy", icono: "table" },
    { numero: 2, titulo: "Límites", resumen: "Qué incluye cada nivel en uso real.", anchorId: "que-incluye-y-limites", icono: "settings" },
    { numero: 3, titulo: "Pago LatAm", resumen: "Cómo pagar desde Chile, PE, MX y CO.", anchorId: "como-pagar-desde-latam", icono: "shield" },
    { numero: 4, titulo: "Comparativa", resumen: "Claude vs ChatGPT vs Gemini por costo.", anchorId: "claude-vs-chatgpt-gemini-costo", icono: "chart" },
    { numero: 5, titulo: "Curso en vivo", resumen: "Aprende a usar Claude desde el 11 ene.", anchorId: "aprender-en-curso-claude", icono: "sparkles" },
  ],
  requisitos: {
    version: "Claude Web / Desktop (Anthropic, consultado el 11 de diciembre de 2026)",
    lista: [
      "Cuenta gratuita en claude.ai",
      "Tarjeta habilitada para compras internacionales en USD para planes pagos",
    ],
    compatibilidadMacWeb: "Funciona en navegador (Windows/Mac/Linux) y apps oficiales de escritorio y móvil.",
  },
  secciones: [
    {
      id: "planes-claude-hoy",
      titulo: "Planes de Claude hoy: Free, Pro, Max, Team (copiados de anthropic.com, con fecha)",
      esPasoHowTo: false,
      parrafos: [
        "Antes de suscribirte conviene revisar las cifras publicadas directamente en la página oficial de precios de Anthropic (`claude.com/pricing`, consultada el 11 de diciembre de 2026). Anthropic estructura sus planes en dos familias: individuales (Free, Pro y Max) y corporativos (Team y Enterprise). Si buscas usar el complemento oficial dentro de hojas de cálculo, revisa qué planes lo habilitan en la guía de [Claude para Excel](/guias/claude-para-excel-complemento).",
        "Los montos oficiales expresados en dólares estadounidenses (USD) antes de impuestos locales son los siguientes: Free tiene costo $0; Pro cuesta $20 USD al mes facturado mensualmente, o $17 USD al mes si pagas el año completo ($200 USD al año); Max ofrece dos tramos de alta capacidad a $100 USD al mes (5 veces el uso de Pro) y $200 USD al mes (20 veces el uso de Pro); y Team parte en $25 USD por usuario al mes en su modalidad Standard ($20 USD/mes con facturación anual) o $125 USD al mes en Team Premium ($100 USD/mes anual).",
        "Ten presente que al pagar desde Latinoamérica el cargo en tu tarjeta puede reflejar impuestos digitales locales según el país (por ejemplo IVA de servicios digitales en Chile, Colombia o México) y el tipo de cambio de tu banco.",
      ],
      tabla: {
        caption: "Precios oficiales de Claude según claude.com/pricing (consultado el 11 de diciembre de 2026)",
        encabezados: ["Plan", "Precio mensual", "Precio facturación anual", "Enfoque principal"],
        filas: [
          ["Free", "$0 USD", "$0 USD", "Pruebas puntuales, lectura de archivos y consultas básicas"],
          ["Pro", "$20 USD / mes", "$17 USD / mes ($200/año)", "Trabajo diario con Proyectos, Artefactos, análisis de datos y más capacidad"],
          ["Max (5x Pro)", "$100 USD / mes", "Mensual", "Uso intensivo diario, sesiones largas y flujos pesados con código"],
          ["Max (20x Pro)", "$200 USD / mes", "Mensual", "Uso profesional extremo de programación, agentes y automatización"],
          ["Team Standard", "$25 USD / usuario / mes", "$20 USD / usuario / mes", "Equipos (mínimo 5 asientos) con administración y mayor privacidad"],
          ["Team Premium", "$125 USD / usuario / mes", "$100 USD / usuario / mes", "Equipos con uso intensivo y acceso ampliado a herramientas avanzadas"],
        ],
      },
    },
    {
      id: "que-incluye-y-limites",
      titulo: "Qué incluye cada plan y sus límites de uso",
      esPasoHowTo: false,
      parrafos: [
        "La diferencia práctica entre Free y Pro no está solo en la cantidad de mensajes, sino en la continuidad del flujo de trabajo. En el plan Free los límites de sesión se alcanzan rápido cuando adjuntas archivos Excel, CSV o PDF extensos, porque cada documento consume ventana de contexto en cada turno de la conversación.",
        "Con Claude Pro obtienes un incremento sustancial de uso por ventana de 5 horas, acceso prioritario en horas pico, Proyectos con memoria e instrucciones persistentes, investigación extendida y herramientas pensadas para productividad diaria como Claude Desktop, integraciones con Microsoft 365 y mayor disponibilidad de modelos de razonamiento.",
        "Los planes Max (5x y 20x) no cambian la interfaz básica de chat para tareas simples; están pensados para desarrolladores y analistas que ejecutan agentes, Claude Code o flujos continuos durante toda la jornada laboral y chocan repetidamente con los topes de Pro.",
        "En entornos de empresa, Team añade administración centralizada de usuarios, facturación unificada, mayor límite por miembro y políticas empresariales donde los datos del equipo no se usan por defecto para entrenar modelos públicos.",
      ],
      lista: [
        "Plan Free: ideal para validar calidad de respuestas y probar prompts cortos.",
        "Plan Pro: el punto de equilibrio para analistas, financieros, contadores y consultores.",
        "Plan Max: solo justificable si ya agotas el límite de Pro varias veces por semana.",
        "Plan Team: recomendable cuando 5 o más personas comparten Proyectos y gobiernan datos corporativos.",
      ],
    },
    {
      id: "como-pagar-desde-latam",
      titulo: "Cómo pagar desde Chile, Perú, México y Colombia",
      esPasoHowTo: true,
      resumenHowTo:
        "Evita rechazos bancarios configurando correctamente la facturación internacional en USD.",
      parrafos: [
        "Para contratar Claude Pro, Max o Team desde Chile, Perú, México o Colombia necesitas una tarjeta de crédito o débito internacional habilitada para compras en dólares estadounidenses. La suscripción se gestiona directamente dentro de la configuración de tu cuenta en claude.ai o desde la app oficial.",
        "En varios países de la región aplican impuestos digitales automáticos o retenciones bancarias sobre servicios extranjeros. En Chile las plataformas internacionales cobran o aplican IVA digital según el caso; en México el banco convierte el cargo en USD a pesos mexicanos más comisiones cambiarias si usas tarjeta tradicional; en Colombia y Perú conviene verificar que la tarjeta tenga compras internacionales por internet activadas.",
        "Un consejo práctico antes de pagar un año completo: contrata primero un mes de Pro ($20 USD), mide cuántas horas reales te ahorra limpiando planillas, redactando informes o escribiendo SQL/DAX, y recién después evalúa si el descuento anual ($17 USD/mes) te conviene.",
      ],
      alerta: {
        tipo: "warning",
        titulo: "Cuidado con cuentas compartidas de terceros",
        texto:
          "Evita comprar supuestas cuentas Pro compartidas en redes sociales o revendedores no oficiales: violan los términos de Anthropic, exponen los archivos que subes al resto de los usuarios y suelen ser bloqueadas sin reembolso.",
      },
    },
    {
      id: "claude-vs-chatgpt-gemini-costo",
      titulo: "Claude vs ChatGPT vs Gemini: costo por uso",
      esPasoHowTo: false,
      parrafos: [
        "El precio base del plan individual estándar de las tres plataformas principales ronda exactamente los mismos $20 USD al mes. Por eso la elección rara vez pasa por ahorrar un dólar en la suscripción, sino por qué modelo te devuelve resultados más limpios y con menos correcciones en tu trabajo real.",
        "En tareas de análisis de datos, redacción ejecutiva en español, generación de fórmulas Excel complejas, código Python y estructuración de Artefactos interactivos, muchos analistas prefieren Claude Pro por su precisión al seguir restricciones y su menor tendencia a inventar cifras cuando se le pide auditar un archivo.",
        "Por su parte, ChatGPT suele destacar por su amplitud de conectores generalistas y generación multimedia, mientras que Gemini brilla cuando toda tu operación vive dentro de Google Workspace y Google Sheets. Para ver pruebas lado a lado sobre planillas reales, revisa nuestra comparativa de [Claude vs ChatGPT para análisis de datos](/guias/claude-vs-chatgpt-analisis-de-datos).",
      ],
      tabla: {
        caption: "Referencia rápida de planes personales estándar (~$20 USD/mes) en datos",
        encabezados: ["Herramienta", "Plan estándar mensual", "Punto fuerte en datos"],
        filas: [
          ["Claude Pro", "$20 USD ($17/mes anual)", "Seguimiento estricto de instrucciones, Artefactos, Proyectos y SQL/DAX/Excel"],
          ["ChatGPT Plus", "$20 USD", "Ecosistema amplio, análisis con Python integrado y tareas multimodales"],
          ["Google AI Pro (Gemini)", "~$19,99 USD", "Integración nativa con Google Drive, Docs y Google Sheets"],
        ],
      },
    },
    {
      id: "que-plan-para-datos-excel",
      titulo: "Qué plan necesitas para análisis de datos y Excel",
      esPasoHowTo: true,
      resumenHowTo:
        "Elige el plan mínimo necesario según el volumen de planillas y necesidades de privacidad.",
      parrafos: [
        "Si trabajas con Excel, Power BI o SQL todos los días, el plan Free te servirá apenas para pruebas aisladas: en cuanto subas dos archivos CSV de ventas o pidas depurar un script Python con varias iteraciones, alcanzarás el límite de mensajes y tendrás que esperar varias horas.",
        "Con Claude Pro ($20 USD/mes) cubres prácticamente todo el flujo profesional de un analista: puedes crear un Proyecto por área o cliente con el diccionario de tablas, pedir fórmulas en español con punto y coma (`;`), revisar medidas DAX y aprovechar la integración de Claude en Excel y PowerPoint cuando tu licencia lo habilite.",
        "Antes de subir archivos reales de remuneraciones o clientes, recuerda anonimizar columnas sensibles como RUT, nombres o salarios si estás en una cuenta individual, o migrar a un plan Team/Enterprise si tu compañía exige controles formales de cumplimiento.",
      ],
      codigos: [
        {
          titulo: "Prompt de bajo consumo de tokens para pedir fórmulas Excel en plan Free o Pro",
          lenguaje: "prompt",
          codigo: `No subo el archivo completo. Mis columnas en hoja Ventas son:
A: Fecha | B: Sucursal | C: Producto | D: Neto_CLP
Dame la fórmula en Excel español (separador ";") para sumar Neto_CLP de la sucursal en F2 durante el mes de G2. Explica cada argumento en 3 líneas.`,
          nota: "Describir el esquema en texto en vez de adjuntar 20.000 filas evita agotar tu límite de contexto.",
        },
      ],
    },
    {
      id: "aprender-en-curso-claude",
      titulo: "Aprender a usarlo: curso de Claude en vivo (inicio 11 ene)",
      esPasoHowTo: true,
      resumenHowTo:
        "Domina Claude en vivo por Zoom aplicado a datos, Excel, Proyectos y automatización.",
      parrafos: [
        "Pagar una suscripción de Claude Pro sin dominar cómo estructurar Proyectos, Artefactos, conectores MCP o Claude Cowork hace que termines usándolo igual que un buscador básico. Para sacarle retorno real en menos de un mes, la diferencia está en la metodología de trabajo.",
        "En nuestro [curso de Claude en vivo](/cursos/claude) (próximo inicio el 11 de enero, modalidad online por Zoom) recorres 20 horas prácticas en 11 módulos: desde Prompt Engineering y Artefactos hasta Proyectos con memoria persistente, Claude Cowork, conectores MCP, Research Mode e integración en Microsoft 365 (Excel, Word y PowerPoint).",
        "Si quieres revisar primero todos los detalles de horarios en Chile y modalidad paso a paso, consulta la [guía del curso de Claude en Chile](/guias/curso-claude-chile) o agenda tu clase gratis directamente desde la ficha del curso (con pago disponible en 3 cuotas sin interés).",
      ],
    },
  ],
  erroresComunes: [
    {
      error: "Subir archivos enormes de Excel cuando solo necesitas una fórmula",
      causa: "Cada turno vuelve a procesar el archivo adjunto y agota rápidamente la cuota de mensajes.",
      solucion: "Comparte solo el nombre de las columnas y 3 filas de ejemplo en texto cuando pidas fórmulas o consultas SQL.",
    },
    {
      error: "Contratar Max ($100 o $200 USD) desde el primer día",
      causa: "Confundir uso intensivo de programación agéntica con análisis cotidiano de reportes.",
      solucion: "Comienza siempre por Pro ($20 USD) y escala únicamente si ves avisos constantes de límite.",
    },
    {
      error: "Dejar habilitado el entrenamiento con datos sensibles en cuentas personales",
      causa: "No revisar la configuración de privacidad antes de pegar datos internos de la empresa.",
      solucion: "Anonimiza identificadores y ajusta los controles de privacidad o usa un plan Team/Enterprise corporativo.",
    },
  ],
  plantilla: {
    titulo: "Comparativa de planes Claude + calculadora rápida de ROI",
    descripcion:
      "Tabla editable en CSV con los precios oficiales de Free, Pro, Max y Team, criterios de selección y cálculo de ahorro mensual de horas.",
  },
  plantillaArchivo: {
    ...PLANTILLAS_GUIAS.cuantoCuestaClaude,
    etiquetaTipo: "Tabla comparativa CSV",
    etiquetaBoton: "Descargar comparativa gratis",
  },
  faqs: [
    {
      q: "¿Claude tiene versión gratis en 2026?",
      a: "Sí. El plan Free cuesta $0 USD y permite chatear, analizar archivos puntuales y probar capacidades básicas con límites de sesión que se renuevan periódicamente.",
    },
    {
      q: "¿Cuánto cuesta Claude Pro al mes?",
      a: "Según claude.com/pricing (diciembre 2026), Claude Pro cuesta $20 USD al mes con pago mensual, o $17 USD al mes ($200 USD anuales) si se paga por año.",
    },
    {
      q: "¿Qué es Claude Max y cuánto cuesta?",
      a: "Claude Max está orientado a uso muy intensivo y cuesta $100 USD al mes (5 veces la capacidad de Pro) o $200 USD al mes (20 veces la capacidad de Pro).",
    },
    {
      q: "¿Puedo pagar Claude desde Chile, México, Colombia o Perú?",
      a: "Sí, usando una tarjeta de crédito o débito internacional habilitada para cobros en USD. Ten en cuenta que pueden aplicarse impuestos digitales locales o conversión cambiaria de tu banco.",
    },
    {
      q: "¿Necesito Claude Pro para tomar el curso de Claude en vivo?",
      a: "Puedes seguir las demostraciones con cuenta gratuita, aunque para practicar Proyectos persistentes y sesiones largas sin topes diarios recomendamos activar Pro durante el mes del curso.",
    },
  ],
  relacionadas: [
    "claude-vs-chatgpt-analisis-de-datos",
    "curso-claude-chile",
    "como-usar-claude-para-analisis-de-datos",
  ],
  enlacesExternos: [
    {
      label: "Precios oficiales de Claude (Free, Pro, Max, Team y Enterprise)",
      url: "https://claude.com/pricing",
      fuente: "Anthropic",
    },
  ],
  enlacesInternosExtra: [
    { label: "Curso de Claude en vivo (inicio 11 de enero)", href: "/cursos/claude" },
    { label: "Claude vs ChatGPT para análisis de datos", href: "/guias/claude-vs-chatgpt-analisis-de-datos" },
    { label: "Guía del curso de Claude en Chile", href: "/guias/curso-claude-chile" },
  ],
};

export default guia;
