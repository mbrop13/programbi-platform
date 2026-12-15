import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_GUIAS } from "@/lib/leads-magnet";

const guia: GuiaPasoAPaso = {
  slug: "claude-para-contadores",
  pais: "cl",
  title: "Claude para contadores: conciliaciones y reportes",
  meta: "Cómo usar Claude en contabilidad: conciliaciones, análisis de cuentas, revisión de planillas y reportes en Excel. Prompts, límites y privacidad de datos.",
  h1: "Claude para contadores: conciliaciones, análisis de cuentas y reportes",
  subtitle:
    "Aplica flujos de trabajo reproducibles con Claude sobre datos contables anonimizados para acelerar conciliaciones bancarias, revisar planillas y redactar reportes mensuales.",
  keywordPrincipal: "claude para contadores",
  keywords: [
    "claude para contadores",
    "ia para contabilidad excel",
    "conciliacion bancaria con claude",
  ],
  curso: "claude",
  cursoSecundario: "excel",
  herramienta: "IA",
  nivel: "Intermedio",
  published: "2026-12-15",
  updated: "2026-12-15",
  totalTimeIso: "PT20M",
  esGuiaIA: true,
  fuentesConsultadas: "2026-12-15",
  avisoPrivacidad:
    "Nunca subas libros reales con RUT de clientes, cuentas corrientes ni nóminas nominales. Anonimiza razones sociales y usa códigos ficticios antes de procesar cualquier planilla.",
  en30Segundos: {
    queLogras: "Estructurar prompts contables seguros sobre datos ficticios para conciliar, revisar variaciones y resumir reportes.",
    herramienta: "Claude + Excel",
    tiempo: "20 min",
    bullets: [
      "Criterio claro sobre qué tareas contables delegar a Claude y cuáles mantener bajo revisión humana",
      "Flujos paso a paso para conciliación bancaria, revisión de remuneraciones/IVA y análisis de cuentas",
      "Reglas de privacidad y anonimización según términos comerciales y de consumo de Anthropic",
    ],
  },
  rutaVisual: [
    { numero: 1, titulo: "Qué delegar", resumen: "Alcance y control", anchorId: "paso-1-que-delegar", icono: "layers" },
    { numero: 2, titulo: "Conciliación", resumen: "Cruce de movimientos", anchorId: "paso-2-conciliacion", icono: "refresh" },
    { numero: 3, titulo: "Remuneraciones/IVA", resumen: "Revisión de planillas", anchorId: "paso-3-revision-planillas", icono: "table" },
    { numero: 4, titulo: "Variaciones", resumen: "Análisis mes a mes", anchorId: "paso-4-analisis-cuentas", icono: "chart" },
    { numero: 5, titulo: "Reportes", resumen: "Resumen al cliente", anchorId: "paso-5-reportes", icono: "file" },
    { numero: 6, titulo: "Privacidad", resumen: "Anonimizar datos", anchorId: "paso-6-privacidad", icono: "shield" },
  ],
  requisitos: {
    version: "Claude (Pro, Max, Team o Enterprise) + Excel",
    lista: ["Cuenta de Claude", "Libro contable de práctica con datos ficticios"],
    compatibilidadMacWeb: "Funciona en Claude Web/Desktop y con el complemento Claude para Excel.",
  },
  secciones: [
    {
      id: "paso-1-que-delegar",
      titulo: "Qué tareas contables sí conviene delegar a Claude (y cuáles no)",
      esPasoHowTo: true,
      parrafos: [
        "Claude aporta valor en la preparación de fórmulas de cruce, detección de formatos inconsistentes, explicación de variaciones y redacción de informes ejecutivos. La validación tributaria, el timbraje y la firma de estados financieros siguen siendo responsabilidad exclusiva del contador.",
      ],
      ctaClaseGratisDespuesDeTabla: false,
    },
    {
      id: "paso-2-conciliacion",
      titulo: "Conciliación bancaria asistida con un ejemplo",
      esPasoHowTo: true,
      parrafos: [
        "Con dos tablas anonimizadas (cartola bancaria y libro mayor), puedes pedirle a Claude la fórmula BUSCARX o SUMAR.SI.CONJUNTO para detectar partidas en tránsito y diferencias de centavos, complementando el método de [Claude para Excel](/guias/claude-para-excel-complemento).",
      ],
      codigos: [
        {
          titulo: "Prompt de conciliación bancaria (datos ficticios)",
          lenguaje: "prompt",
          codigo: "Compara las hojas Movimientos_Banco y Libro_Compras usando monto y fecha (±2 días). Lista los folios sin cruce y sugiere la fórmula de Excel en español para marcarlos.",
        },
      ],
    },
    {
      id: "paso-3-revision-planillas",
      titulo: "Revisión de una planilla de remuneraciones o de IVA",
      esPasoHowTo: true,
      parrafos: [
        "Pide a Claude revisar tasas de IVA (19 %) o cuadratura horizontal entre haberes, descuentos y líquido sobre una muestra sin nombres ni RUT.",
      ],
    },
    {
      id: "paso-4-analisis-cuentas",
      titulo: "Análisis de cuentas y variaciones mes a mes",
      esPasoHowTo: true,
      parrafos: [
        "Entrega una tabla agregada por cuenta contable y mes para que identifique las cinco variaciones más altas en monto y porcentaje y proponga preguntas de auditoría.",
      ],
    },
    {
      id: "paso-5-reportes",
      titulo: "Resumen de reportes para el cliente",
      esPasoHowTo: true,
      parrafos: [
        "Transforma la tabla de resultados en un resumen claro de 4 viñetas para enviar al directorio o al cliente pyme, manteniendo las cifras exactas de tu balance.",
      ],
    },
    {
      id: "paso-6-privacidad",
      titulo: "Confidencialidad y secreto profesional: qué datos anonimizar",
      esPasoHowTo: true,
      parrafos: [
        "Según los términos oficiales de Anthropic (consultados el 15 de diciembre de 2026), los planes comerciales Team y Enterprise no utilizan los datos para entrenar modelos. En cuentas individuales Pro o Max puedes desactivar el entrenamiento desde la configuración de privacidad.",
        "En todos los casos, reemplaza nombres de clientes, proveedores, RUT y cuentas bancarias por códigos genéricos antes de subir cualquier archivo. Si buscas revisar precios actualizados, consulta [cuánto cuesta Claude](/guias/cuanto-cuesta-claude-planes-precios).",
      ],
    },
  ],
  erroresComunes: [
    { error: "Subir un libro de compras real con RUT y razón social", causa: "Exportar directo desde el ERP sin filtrar columnas.", solucion: "Elimina o reemplaza RUT y nombres por IDs ficticios antes de adjuntar." },
    { error: "Aceptar un cálculo de impuestos sin revisar la fuente", causa: "Confiar en cifras de memoria generadas por el modelo.", solucion: "Pide fórmulas de Excel auditables y valida cada tasa contra el SII." },
    { error: "Pedir conclusiones de auditoría sin contexto contable", causa: "No indicar si la tabla está en valores netos o brutos.", solucion: "Especifica moneda, criterio (devengado/percibido) y si los montos incluyen IVA." },
  ],
  plantilla: {
    titulo: "Descarga el pack de ejemplos (.xlsx)",
    descripcion: "Libro con movimientos bancarios y libro de compras ficticios más los prompts de cada ejercicio.",
  },
  plantillaArchivo: PLANTILLAS_GUIAS.packContableClaude,
  faqs: [
    { q: "¿Puede Claude hacer una conciliación bancaria?", a: "Puede asistir el cruce de tablas ficticias o anonimizadas y escribir las fórmulas de Excel para detectar partidas en tránsito, siempre con validación final del contador." },
    { q: "¿Es seguro subir datos de clientes a Claude?", a: "Solo debes trabajar con datos anonimizados; en planes Team y Enterprise bajo términos comerciales, Anthropic excluye los datos del entrenamiento." },
    { q: "¿Claude reemplaza a un contador?", a: "No. Automatiza revisión operativa y redacción de reportes, pero el criterio contable y tributario sigue siendo humano." },
    { q: "¿Qué plan de Claude necesito?", a: "Pro o Max para uso individual (ajustando privacidad) o Team/Enterprise para estudios contables bajo términos comerciales." },
    { q: "¿Cómo reviso que Claude no se equivocó en los números?", a: "Exige fórmulas auditables en Excel, verifica sumas de control y contrasta siempre contra tus libros oficiales." },
  ],
  relacionadas: [
    "claude-para-excel-complemento",
    "cuanto-cuesta-claude-planes-precios",
    "prompts-para-excel",
  ],
  enlacesExternos: [
    { label: "Términos legales y comerciales de Anthropic", url: "https://www.anthropic.com/legal", fuente: "Anthropic" },
    { label: "Documentación oficial de Claude", url: "https://claude.com/docs", fuente: "Anthropic" },
  ],
  enlacesInternosExtra: [
    { label: "Curso de Claude en vivo", href: "/cursos/claude", descripcion: "Aprende flujos reales con Claude para datos y reportes." },
  ],
  herramientasHowTo: ["Claude", "Microsoft Excel"],
};

export default guia;
