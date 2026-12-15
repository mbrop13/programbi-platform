import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_GUIAS } from "@/lib/leads-magnet";

const guia: GuiaPasoAPaso = {
  slug: "libro-de-remuneraciones-excel",
  pais: "cl",
  title: "Libro de remuneraciones en Excel para el LRE (Chile)",
  meta: "Arma el libro de remuneraciones en Excel: haberes, descuentos y líquido por trabajador, listo para el LRE de la Dirección del Trabajo. Plantilla gratis.",
  h1: "Libro de remuneraciones en Excel: plantilla para cargar el LRE",
  subtitle:
    "Estructura haberes imponibles, no imponibles, descuentos legales y líquido por trabajador en Excel y prepáralo en formato CSV delimitado por punto y coma para el Libro de Remuneraciones Electrónico (LRE).",
  keywordPrincipal: "libro de remuneraciones en excel",
  keywords: [
    "libro de remuneraciones excel",
    "libro de remuneraciones electronico lre chile",
    "plantilla lre direccion del trabajo",
  ],
  curso: "excel",
  herramienta: "Excel",
  nivel: "Intermedio",
  published: "2026-12-15",
  updated: "2026-12-15",
  totalTimeIso: "PT25M",
  fuentesConsultadas: "2026-12-15",
  en30Segundos: {
    queLogras: "Consolidar las liquidaciones mensuales en un libro de remuneraciones cuadrado y exportarlo al formato CSV exigido por la Dirección del Trabajo.",
    herramienta: "Excel (desktop o web)",
    tiempo: "25 min",
    bullets: [
      "Obligatorio desde 5 trabajadores simultáneos según Art. 62 del Código del Trabajo (DT)",
      "Plazo de declaración dentro de los 15 días hábiles del mes siguiente en Mi DT",
      "Hoja de exportación en CSV (;) con totales cuadrados frente a la liquidación",
    ],
  },
  rutaVisual: [
    { numero: 1, titulo: "Qué exige DT", resumen: "Art. 62 y 5+ personas", anchorId: "paso-1-exige-dt", icono: "shield" },
    { numero: 2, titulo: "Columnas", resumen: "Estructura estándar", anchorId: "paso-2-columnas", icono: "table" },
    { numero: 3, titulo: "Fórmulas", resumen: "Haberes y descuentos", anchorId: "paso-3-formulas", icono: "code" },
    { numero: 4, titulo: "Cuadratura", resumen: "Control vs liquidación", anchorId: "paso-4-cuadratura", icono: "check" },
    { numero: 5, titulo: "Exportar LRE", resumen: "CSV con punto y coma", anchorId: "paso-5-exportar-lre", icono: "file" },
  ],
  requisitos: {
    version: "Excel 2016, Microsoft 365 o Google Sheets",
    lista: ["Liquidaciones del mes ya calculadas", "Acceso al portal Mi DT con ClaveÚnica o Clave Tributaria"],
    compatibilidadMacWeb: "Compatible con Windows, Mac y Excel Web.",
  },
  secciones: [
    {
      id: "paso-1-exige-dt",
      titulo: "Qué es el libro de remuneraciones y qué exige la Dirección del Trabajo",
      esPasoHowTo: true,
      parrafos: [
        "Conforme al artículo 62 del Código del Trabajo y las instrucciones de la Dirección del Trabajo (dt.gob.cl), el Libro de Remuneraciones Electrónico (LRE) es obligatorio para empleadores con 5 o más trabajadores de forma simultánea y se declara dentro de los 15 días hábiles del mes siguiente al pago.",
      ],
      ctaClaseGratisDespuesDeTabla: false,
    },
    {
      id: "paso-2-columnas",
      titulo: "Estructura de columnas de la hoja",
      esPasoHowTo: true,
      parrafos: [
        "Organiza una fila por trabajador con RUT sin puntos y con guion, sueldo base, gratificación, bonos imponibles, asignaciones no imponibles, cotizaciones (AFP, salud, AFC), impuesto único y sueldo líquido.",
      ],
    },
    {
      id: "paso-3-formulas",
      titulo: "Fórmulas de haberes, descuentos y líquido",
      esPasoHowTo: true,
      parrafos: [
        "Usa las mismas constantes de topes imponibles (90 UF AFP y 135,2 UF AFC) que detallamos en nuestra guía de [liquidación de sueldo en Excel](/guias/liquidacion-de-sueldo-en-excel-chile).",
      ],
      codigos: [
        {
          titulo: "Total haberes y líquido por fila",
          lenguaje: "excel",
          codigo: "D2: =B2+C2\nG2: =D2-E2-F2",
          codigoEn: "D2: =B2+C2\nG2: =D2-E2-F2",
        },
      ],
    },
    {
      id: "paso-4-cuadratura",
      titulo: "Totales y cuadratura con la liquidación",
      esPasoHowTo: true,
      parrafos: [
        "Antes de exportar, agrega una fila de totales con SUMA() y cruza que la suma de líquidos del libro coincida al peso con el total pagado por banco y con el resumen de Previred.",
      ],
    },
    {
      id: "paso-5-exportar-lre",
      titulo: "Exportar al formato de carga del LRE",
      esPasoHowTo: true,
      parrafos: [
        "El portal Mi DT exige archivo CSV o TXT delimitado por punto y coma (;), manteniendo exactamente las columnas estandarizadas del Suplemento LRE (con 0 en los conceptos que no aplican). En Excel guarda la hoja Export_LRE como CSV UTF-8.",
      ],
    },
  ],
  erroresComunes: [
    { error: "Eliminar columnas del CSV porque están en cero", causa: "Limpiar columnas vacías rompe la estructura oficial de carga masiva.", solucion: "Conserva todas las columnas del Suplemento LRE y rellena con 0." },
    { error: "Usar coma en vez de punto y coma como separador", causa: "Configuración regional distinta al guardar CSV.", solucion: "Verifica en Bloc de notas que el delimitador sea `;` antes de subir a Mi DT." },
    { error: "No cuadrar montos con las liquidaciones firmadas", causa: "Modificar una liquidación individual sin actualizar el libro consolidado.", solucion: "Vincula el libro directamente a la hoja de cálculo de liquidaciones." },
  ],
  plantilla: {
    titulo: "Descarga la plantilla del libro de remuneraciones (.xlsx)",
    descripcion: "Incluye Parametros compartidos de Chile, tabla consolidada por trabajador y hoja Export_LRE.",
  },
  plantillaArchivo: PLANTILLAS_GUIAS.libroRemuneracionesCl,
  faqs: [
    { q: "¿Qué es el libro de remuneraciones electrónico (LRE)?", a: "Es el registro mensual obligatorio de remuneraciones que se declara electrónicamente en el portal Mi DT de la Dirección del Trabajo." },
    { q: "¿Quiénes deben presentarlo?", a: "Empleadores con 5 o más trabajadores simultáneos (la obligación se mantiene aunque luego baje la dotación); empresas menores pueden usarlo voluntariamente." },
    { q: "¿Cómo preparo el libro en Excel?", a: "Centralizando haberes y descuentos por trabajador en una tabla estructurada conectada a Parametros y verificando la suma de control." },
    { q: "¿Qué columnas pide la Dirección del Trabajo?", a: "Las definidas en el Manual y Suplemento LRE oficial (identificación, haberes imponibles/no imponibles, descuentos y aportes), sin suprimir columnas." },
    { q: "¿Cómo cuadro el libro con las liquidaciones?", a: "Comparando la fila SUMA() de Total Haberes, Descuentos Previsionales y Líquido contra el resumen de nómina y Previred." },
  ],
  relacionadas: [
    "liquidacion-de-sueldo-en-excel-chile",
    "curso-excel-para-recursos-humanos",
    "calcular-finiquito-chile-excel",
  ],
  enlacesExternos: [
    { label: "Manual de Usuario y Suplemento LRE", url: "https://www.dt.gob.cl", fuente: "Dirección del Trabajo" },
  ],
  enlacesInternosExtra: [
    { label: "Curso de Excel para Recursos Humanos", href: "/guias/curso-excel-para-recursos-humanos", descripcion: "Domina nómina, dotación y reportes en vivo." },
  ],
  herramientasHowTo: ["Microsoft Excel"],
};

export default guia;
