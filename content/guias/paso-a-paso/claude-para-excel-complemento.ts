import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_GUIAS } from "@/lib/leads-magnet";

const guia: GuiaPasoAPaso = {
  slug: "claude-para-excel-complemento",
  pais: "cl",
  title: "Claude para Excel: instalar el complemento y 10 usos",
  meta: "Cómo instalar y usar Claude en Excel: requisitos, planes, 10 usos con datos reales (limpiar, fórmulas, conciliar), límites y privacidad. Curso en vivo.",
  h1: "Claude para Excel: cómo instalar el complemento y qué puedes hacer",
  subtitle:
    "Conecta el complemento oficial de Anthropic dentro de Microsoft Excel para analizar libros de varias hojas, auditar fórmulas y acelerar tareas repetitivas sin salir de tu planilla.",
  keywordPrincipal: "claude para excel",
  keywords: [
    "claude para excel",
    "complemento claude excel",
    "claude in excel appsource",
    "ia para excel claude",
  ],
  curso: "claude",
  cursoSecundario: "excel",
  herramienta: "IA",
  nivel: "Básico",
  published: "2026-12-15",
  updated: "2026-12-15",
  totalTimeIso: "PT20M",
  esGuiaIA: true,
  fuentesConsultadas: "2026-12-15",
  avisoPrivacidad:
    "No subas bases reales con RUT, sueldos nominales ni datos confidenciales de clientes si tu cuenta no opera bajo un plan comercial con exclusión de entrenamiento. Anonimiza nombres y usa códigos ficticios antes de ejecutar prompts.",
  en30Segundos: {
    queLogras: "Instalar Claude para Excel desde AppSource y aplicar 10 flujos prácticos sobre datos de ejemplo.",
    herramienta: "Microsoft Excel + Claude",
    tiempo: "20 min",
    bullets: [
      "Requisitos y planes compatibles confirmados en la documentación oficial de Anthropic (Pro, Max, Team y Enterprise)",
      "Instalación paso a paso desde Microsoft AppSource en Excel Web, Windows o Mac",
      "10 usos concretos (limpieza, BUSCARX, auditoría de errores, conciliación y resumen ejecutivo) con libro de práctica",
    ],
  },
  rutaVisual: [
    { numero: 1, titulo: "Requisitos y planes", resumen: "Pro, Max, Team, Enterprise", anchorId: "paso-1-planes", icono: "settings" },
    { numero: 2, titulo: "Instalar AppSource", resumen: "Complemento oficial", anchorId: "paso-2-instalar", icono: "layers" },
    { numero: 3, titulo: "10 usos prácticos", resumen: "Limpiar y formular", anchorId: "paso-3-diez-usos", icono: "sparkles" },
    { numero: 4, titulo: "Cómo pedirlo", resumen: "Contexto y rango", anchorId: "paso-4-prompts", icono: "code" },
    { numero: 5, titulo: "Privacidad", resumen: "Anonimizar datos", anchorId: "paso-5-privacidad", icono: "shield" },
    { numero: 6, titulo: "Claude vs Copilot", resumen: "Cuándo usar cada uno", anchorId: "paso-6-claude-vs-copilot", icono: "check" },
  ],
  requisitos: {
    version: "Microsoft 365 (Excel Web, Windows build 16.0.13127.20296+ o Mac 16.46+ en macOS 13.3+)",
    lista: [
      "Cuenta activa de Claude en plan Pro, Max, Team o Enterprise",
      "Microsoft Excel Web o Microsoft 365 en Windows/Mac con acceso a complementos",
      "Libro de práctica descargable con 10 hojas ficticias",
    ],
    compatibilidadMacWeb: "Compatible con Excel en la web, Windows (Microsoft 365) y macOS 13.3 o superior.",
  },
  secciones: [
    {
      id: "paso-1-planes",
      titulo: "Qué es Claude para Excel y qué planes lo incluyen",
      esPasoHowTo: true,
      resumenHowTo: "Verifica compatibilidad de suscripción y versión de Excel antes de instalar.",
      parrafos: [
        "Claude para Excel es el complemento oficial de Anthropic publicado para Microsoft 365. Se abre como un panel lateral dentro de tu hoja de cálculo para leer múltiples pestañas, explicar fórmulas con citas a nivel de celda, depurar errores y construir modelos.",
        "De acuerdo con la documentación oficial de Anthropic (consultada el 15 de diciembre de 2026), el complemento está disponible para los planes Claude Pro, Max, Team y Enterprise. Para revisar valores actualizados en moneda local, consulta nuestra guía de [precios y planes de Claude](/guias/cuanto-cuesta-claude-planes-precios).",
      ],
      tabla: {
        caption: "Disponibilidad oficial de Claude para Excel (fuente: claude.com/docs, consultado el 15-12-2026).",
        encabezados: ["Plataforma / Plan", "Requisito confirmado", "Uso recomendado"],
        filas: [
          ["Planes Claude", "Pro, Max, Team y Enterprise", "Panel lateral integrado con tu cuenta de Anthropic"],
          ["Excel Web", "Navegador con cuenta Microsoft 365", "Acceso inmediato sin instalación local"],
          ["Excel Windows", "Microsoft 365 build 16.0.13127.20296 o superior", "Trabajo diario con libros grandes"],
          ["Excel Mac", "Versión 16.46+ sobre macOS 13.3 o superior", "Análisis y modelado financiero en Mac"],
        ],
      },
      ctaClaseGratisDespuesDeTabla: true,
    },
    {
      id: "paso-2-instalar",
      titulo: "Cómo instalarlo desde Microsoft AppSource",
      esPasoHowTo: true,
      resumenHowTo: "Agrega el complemento desde Complementos en Excel e inicia sesión.",
      parrafos: [
        "En Excel ve a la pestaña Inicio → Complementos (o Insertar → Obtener complementos), busca el complemento oficial de Claude by Anthropic en Microsoft AppSource y haz clic en Agregar.",
        "Si trabajas en una empresa con políticas de seguridad restrictivas, el administrador de Microsoft 365 debe habilitar el despliegue desde el Centro de administración.",
      ],
    },
    {
      id: "paso-3-diez-usos",
      titulo: "10 usos con datos de ejemplo (limpiar, fórmulas, tablas dinámicas, validar, conciliar, resumir)",
      esPasoHowTo: true,
      resumenHowTo: "Prueba 10 flujos concretos en el Excel de práctica sin tocar archivos productivos.",
      parrafos: [
        "El libro descargable de esta guía trae 10 hojas independientes con datos ficticios y su prompt sugerido: limpiar textos, unificar fechas mixtas, armar BUSCARX con control de errores, detectar folios duplicados, resumir tablas dinámicas, conciliar listas, auditar #DIV/0!, calcular márgenes, redactar resúmenes ejecutivos y revisar anonimización.",
        "Si necesitas una biblioteca general de instrucciones reutilizables, complementa este flujo con nuestra guía de [prompts para Excel](/guias/prompts-para-excel).",
      ],
      verificaResultado:
        "Pídele siempre a Claude que muestre las celdas de referencia exactas y verifica al menos 3 filas con cálculo manual antes de copiar una fórmula a toda la columna.",
    },
    {
      id: "paso-4-prompts",
      titulo: "Cómo pedirlo bien: contexto, rango y formato de respuesta",
      esPasoHowTo: true,
      resumenHowTo: "Estructura tus instrucciones indicando hoja, rango exacto y fórmula esperada.",
      parrafos: [
        "Evita pedidos genéricos como «arregla esta tabla». Indica siempre el nombre de la hoja, el rango de entrada (por ejemplo A2:C50), la columna destino y la función que prefieres (por ejemplo BUSCARX o SUMAR.SI.CONJUNTO en español).",
      ],
      codigos: [
        {
          titulo: "Plantilla de prompt precisa para Excel",
          lenguaje: "prompt",
          codigo: "En la hoja 03_Formulas_BUSCARX, escribe en B2:B5 una fórmula BUSCARX en español que busque el código de A2:A5 en D2:D4 y devuelva E2:E4. Si no existe, muestra \"Sin registro\".",
          nota: "Especificar rango, idioma de funciones y valor por defecto evita errores de sintaxis.",
        },
      ],
    },
    {
      id: "paso-5-privacidad",
      titulo: "Privacidad: qué datos no subir y cómo configurarlo en tu empresa",
      esPasoHowTo: true,
      resumenHowTo: "Separa planes comerciales de cuentas personales y anonimiza columnas sensibles.",
      parrafos: [
        "En los planes Team y Enterprise bajo términos comerciales, Anthropic excluye los datos del entrenamiento de modelos. En planes individuales (Pro y Max), puedes gestionar el uso de datos para entrenamiento desde la configuración de privacidad de tu cuenta.",
        "Como buena práctica transversal, reemplaza nombres propios, RUT, correos y cuentas bancarias por códigos ficticios antes de trabajar con IA en cualquier hoja de cálculo.",
      ],
    },
    {
      id: "paso-6-claude-vs-copilot",
      titulo: "Claude vs Copilot en Excel: cuándo conviene cada uno",
      esPasoHowTo: true,
      resumenHowTo: "Compara el flujo de trabajo con Copilot nativo frente al panel de Claude.",
      parrafos: [
        "Si tu organización ya estandarizó Microsoft 365 Copilot dentro del tenant corporativo, revisa cómo opera en nuestra guía de [cómo usar Copilot en Excel](/guias/como-usar-copilot-en-excel).",
        "Claude destaca especialmente al auditar libros complejos con varias hojas, explicar dependencias de fórmulas paso a paso y generar lógica estructurada; Copilot brilla cuando necesitas integración directa con Teams, Outlook y archivos internos de SharePoint.",
      ],
    },
  ],
  erroresComunes: [
    {
      error: "No aparece el botón de Complementos o queda bloqueado",
      causa: "El administrador de Microsoft 365 restringió la tienda Office Store en la cuenta corporativa.",
      solucion: "Prueba primero con una cuenta Microsoft personal en Excel Web o solicita al área de TI habilitar el complemento desde el Admin Center.",
    },
    {
      error: "Fórmulas entregadas en inglés cuando tu Excel está en español",
      causa: "No especificaste el idioma de la interfaz en el prompt.",
      solucion: "Indica explícitamente «escribe la fórmula en español usando punto y coma como separador».",
    },
    {
      error: "Cambios sobre el libro que rompen referencias posteriores",
      causa: "Aplicar ediciones masivas sin probar primero en una copia.",
      solucion: "Duplica la hoja antes de pedir transformaciones masivas y valida los totales con una suma de control.",
    },
  ],
  plantilla: {
    titulo: "Descarga el Excel de práctica con Claude (.xlsx)",
    descripcion:
      "Libro con 10 hojas ficticias listas para practicar limpieza, fórmulas BUSCARX, auditoría de errores, conciliación y resumen ejecutivo.",
  },
  plantillaVistaPrevia: {
    hoja: "Instrucciones",
    otrasHojas: ["01_Limpiar_Texto", "02_Fechas_Mixtas", "03_Formulas_BUSCARX"],
    filas: [
      ["A2", "01_Limpiar_Texto", "Espacios y mayúsculas", "dato"],
      ["A3", "02_Fechas_Mixtas", "Normalizar a YYYY-MM-DD", "dato"],
      ["A4", "03_Formulas_BUSCARX", "Cruce seguro con SI.ERROR", "calculo"],
      ["A5", "06_Conciliar_Listas", "Diferencias entre tablas", "resultado"],
    ],
  },
  plantillaArchivo: PLANTILLAS_GUIAS.claudeParaExcelPractica,
  faqs: [
    {
      q: "¿Claude tiene complemento para Excel?",
      a: "Sí. Anthropic ofrece el complemento oficial Claude para Excel (Claude for Microsoft 365) en Microsoft AppSource para Excel Web, Windows y Mac.",
    },
    {
      q: "¿Qué plan de Claude necesito para usarlo en Excel?",
      a: "De acuerdo con la documentación oficial de Anthropic, funciona con los planes Pro, Max, Team y Enterprise.",
    },
    {
      q: "¿Cómo se instala el complemento?",
      a: "Desde Excel en Inicio → Complementos (o Insertar → Obtener complementos), buscando Claude en Microsoft AppSource e iniciando sesión con tu cuenta.",
    },
    {
      q: "¿Es seguro subir datos de mi empresa a Claude?",
      a: "En planes Team y Enterprise bajo términos comerciales, los datos no se usan para entrenar modelos. Aun así, evita exponer datos personales identificables y anonimiza columnas sensibles.",
    },
    {
      q: "¿Claude o Copilot para Excel?",
      a: "Claude es muy sólido para explicar modelos multi-hoja y depurar fórmulas; Copilot se integra de forma nativa con todo el ecosistema Microsoft 365 (Teams, SharePoint y Outlook).",
    },
  ],
  relacionadas: [
    "prompts-para-excel",
    "cuanto-cuesta-claude-planes-precios",
    "como-usar-copilot-en-excel",
  ],
  enlacesExternos: [
    {
      label: "Documentación oficial de Claude en Excel",
      url: "https://claude.com/docs/office-agents/excel",
      fuente: "Anthropic (15-12-2026)",
    },
    {
      label: "Ficha de Claude by Anthropic for Excel en Microsoft Marketplace",
      url: "https://appsource.microsoft.com/marketplace/app/claude-by-anthropic-for-office/92415720-ae28-c513-7d61-4b76-9b1c-691128edd2b8",
      fuente: "Microsoft AppSource (15-12-2026)",
    },
    {
      label: "Términos comerciales y privacidad de Claude",
      url: "https://www.anthropic.com/legal",
      fuente: "Anthropic (15-12-2026)",
    },
  ],
  enlacesInternosExtra: [
    {
      label: "Curso de Claude en vivo",
      href: "/cursos/claude",
      descripcion: "Aprende flujos reales con Claude para Excel, análisis de datos y automatización.",
    },
    {
      label: "Precios y planes de Claude",
      href: "/guias/cuanto-cuesta-claude-planes-precios",
      descripcion: "Comparativa de planes Pro, Max, Team y Enterprise.",
    },
  ],
  herramientasHowTo: ["Microsoft Excel 365", "Complemento Claude para Excel"],
};

export default guia;
