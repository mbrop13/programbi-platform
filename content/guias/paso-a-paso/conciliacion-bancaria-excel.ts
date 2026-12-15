import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_GUIAS } from "@/lib/leads-magnet";

const guia: GuiaPasoAPaso = {
  slug: "conciliacion-bancaria-excel",
  pais: "cl",
  title: "Conciliación bancaria en Excel paso a paso (plantilla)",
  meta: "Haz la conciliación bancaria en Excel: cruza el libro contable con la cartola, detecta diferencias y partidas en tránsito. Plantilla gratis con fórmulas.",
  h1: "Conciliación bancaria en Excel: paso a paso y con plantilla",
  subtitle:
    "Cruza los movimientos de tu libro contable contra la cartola bancaria usando BUSCARX y SUMAR.SI.CONJUNTO, identifica partidas en tránsito y cuadra el saldo real.",
  keywordPrincipal: "conciliacion bancaria en excel",
  keywords: [
    "conciliacion bancaria en excel",
    "plantilla conciliacion bancaria excel",
    "cruzar cartola bancaria en excel buscarx",
  ],
  curso: "excel",
  herramienta: "Excel",
  nivel: "Intermedio",
  published: "2026-12-15",
  updated: "2026-12-15",
  totalTimeIso: "PT20M",
  fuentesConsultadas: "2026-12-15",
  en30Segundos: {
    queLogras: "Cruzar el libro banco con la cartola bancaria en minutos y aislar automáticamente partidas en tránsito y diferencias.",
    herramienta: "Excel (desktop o web)",
    tiempo: "20 min",
    bullets: [
      "Estructura limpia de dos tablas (Libro_Contable y Cartola_Bancaria) con datos ficticios",
      "Fórmulas de cruce con CONTAR.SI, BUSCARX y SUMAR.SI.CONJUNTO",
      "Hoja de conciliación con saldo contable, saldo bancario y control de diferencias en cero",
    ],
  },
  rutaVisual: [
    { numero: 1, titulo: "Qué es", resumen: "Objetivo del cuadre", anchorId: "paso-1-que-es", icono: "file" },
    { numero: 2, titulo: "Dos tablas", resumen: "Libro y cartola", anchorId: "paso-2-tablas", icono: "table" },
    { numero: 3, titulo: "Cruce", resumen: "BUSCARX / CONTAR.SI", anchorId: "paso-3-cruce", icono: "code" },
    { numero: 4, titulo: "En tránsito", resumen: "Cheques y comisiones", anchorId: "paso-4-transito", icono: "refresh" },
    { numero: 5, titulo: "Saldo conciliado", resumen: "Cuadratura final", anchorId: "paso-5-saldo", icono: "check" },
  ],
  requisitos: {
    version: "Excel 2016, Microsoft 365 o Google Sheets",
    lista: ["Exportación mensual de cartola bancaria", "Mayor contable de la cuenta banco"],
    compatibilidadMacWeb: "Compatible con Windows, Mac y Excel Web.",
  },
  secciones: [
    {
      id: "paso-1-que-es",
      titulo: "Qué es una conciliación bancaria y para qué sirve",
      esPasoHowTo: true,
      parrafos: [
        "Conciliar es explicar con respaldo la diferencia entre el saldo contable de la empresa y el saldo que informa el banco a una fecha de cierre. Permite detectar comisiones no contabilizadas, cheques girados no cobrados y posibles errores de registro.",
      ],
      ctaClaseGratisDespuesDeTabla: false,
    },
    {
      id: "paso-2-tablas",
      titulo: "Prepara las dos tablas: libro contable y cartola",
      esPasoHowTo: true,
      parrafos: [
        "Asegura que ambas hojas tengan el mismo criterio de signos (ingresos positivos y egresos negativos) y fechas en formato real de Excel.",
      ],
    },
    {
      id: "paso-3-cruce",
      titulo: "Cruza los movimientos con BUSCARX y SUMAR.SI.CONJUNTO",
      esPasoHowTo: true,
      parrafos: [
        "Usa CONTAR.SI o BUSCARX para verificar si cada monto del libro aparece en la cartola. Puedes profundizar estas funciones en [BUSCARV y BUSCARX en Excel](/guias/buscarv-y-buscarx-en-excel).",
      ],
      codigos: [
        {
          titulo: "Marcar movimientos conciliados vs en tránsito",
          lenguaje: "excel",
          codigo: '=SI(CONTAR.SI(Cartola_Bancaria!$C$2:$C$50;C2)>0;"Conciliado";"En tránsito")',
          codigoEn: '=IF(COUNTIF(Cartola_Bancaria!$C$2:$C$50,C2)>0,"Conciliado","En tránsito")',
        },
      ],
    },
    {
      id: "paso-4-transito",
      titulo: "Partidas en tránsito, cheques girados y no cobrados",
      esPasoHowTo: true,
      parrafos: [
        "Filtra las filas marcadas como «En tránsito» para separar cheques emitidos aún no cobrados, depósitos del último día hábil y cargos bancarios pendientes de contabilizar.",
      ],
    },
    {
      id: "paso-5-saldo",
      titulo: "Saldo conciliado y control de diferencias",
      esPasoHowTo: true,
      parrafos: [
        "En la hoja Conciliación suma el saldo contable más/menos las partidas identificadas hasta comprobar que la diferencia no explicada sea exactamente $0. Si quieres automatizar este proceso a escala, revisa nuestro caso real de [automatización de conciliaciones](/casos/automatizacion-conciliaciones).",
      ],
    },
  ],
  erroresComunes: [
    { error: "Cruzar montos cuando un pago único agrupa dos facturas", causa: "Buscar coincidencia exacta 1 a 1 en vez de agrupar por folio o referencia.", solucion: "Crea una columna auxiliar de clave compuesta o usa SUMAR.SI.CONJUNTO." },
    { error: "Signos invertidos entre cartola y libro mayor", causa: "El banco muestra abonos en positivo y el mayor en columnas Debe/Haber.", solucion: "Normaliza una única columna Monto_Neto antes de ejecutar el cruce." },
    { error: "Montos guardados como texto al importar CSV del banco", causa: "Espacios o puntos de miles heredados de la descarga.", solucion: "Convierte con Power Query o VALOR() antes de conciliar." },
  ],
  plantilla: {
    titulo: "Descarga la plantilla de conciliación bancaria (.xlsx)",
    descripcion: "Incluye hojas Libro_Contable, Cartola_Bancaria y Conciliacion con datos ficticios y control de diferencias.",
  },
  plantillaArchivo: PLANTILLAS_GUIAS.conciliacionBancariaExcel,
  faqs: [
    { q: "¿Qué es una conciliación bancaria?", a: "Es el proceso de comparar y cuadrar los registros contables de una empresa contra la cartola emitida por el banco." },
    { q: "¿Cómo se hace una conciliación bancaria en Excel?", a: "Normalizando signos en dos tablas (libro y cartola), cruzando movimientos con CONTAR.SI o BUSCARX y resumiendo las partidas en tránsito." },
    { q: "¿Qué son las partidas en tránsito?", a: "Movimientos registrados por la empresa (como cheques emitidos) que aún no se reflejan en el banco al cierre del mes, o viceversa." },
    { q: "¿Cada cuánto se debe conciliar?", a: "Como mínimo al cierre de cada mes antes de preparar impuestos y estados financieros; en empresas con alto volumen, semanalmente." },
    { q: "¿Se puede automatizar la conciliación?", a: "Sí, combinando Power Query en Excel o scripts de Python/SQL para cruzar miles de filas en segundos." },
  ],
  relacionadas: [
    "buscarv-y-buscarx-en-excel",
    "claude-para-contadores",
    "sumar-si-conjunto-excel-ventas",
  ],
  enlacesExternos: [],
  enlacesInternosExtra: [
    { label: "Caso real: automatización de conciliaciones", href: "/casos/automatizacion-conciliaciones", descripcion: "Cómo reducir horas de cruce manual en equipos de finanzas." },
  ],
  herramientasHowTo: ["Microsoft Excel"],
};

export default guia;
