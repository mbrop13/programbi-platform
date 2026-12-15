import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_GUIAS } from "@/lib/leads-magnet";

export const guia: GuiaPasoAPaso = {
  slug: "horas-extras-recargos-excel",
  pais: "co",
  title: "Horas extras y recargos 2027 en Excel (Colombia)",
  meta: "Calcula horas extras, recargo nocturno, dominicales y festivos en Excel con la ley colombiana. Plantilla gratis y fórmulas paso a paso.",
  h1: "Cómo calcular horas extras y recargos en Excel (Colombia)",
  subtitle:
    "Aplica en Excel la jornada máxima de 42 horas (divisor 210 h desde julio de 2026, Ley 2101) y los nuevos recargos de la Ley 2466 de 2025: recargo nocturno desde las 7:00 p. m. (35 %) y dominical/festivo al 90 % (hasta junio 2027) y 100 % (desde julio 2027).",
  keywordPrincipal: "horas extras y recargos excel colombia",
  keywords: [
    "horas extras y recargos excel colombia",
    "calcular recargo nocturno dominical excel 2027",
    "valor hora ordinaria smmlv 210 horas colombia",
    "plantilla horas extras colombia gratis",
  ],
  curso: "excel",
  cursoSecundario: "analisis-de-datos",
  herramienta: "Excel",
  nivel: "Intermedio",
  updated: "2026-12-11",
  published: "2026-12-11",
  fuentesConsultadas: "2026-12-11",
  totalTimeIso: "PT30M",
  en30Segundos: {
    queLogras:
      "Calcular en Excel el valor exacto de la hora ordinaria con el divisor de 210 horas, liquidar horas extras diurnas/nocturnas, recargos nocturnos desde las 7:00 p. m. y dominicales/festivos según la reforma laboral vigente.",
    herramienta: "Microsoft Excel / Google Sheets + Ley 2101 y Ley 2466",
    tiempo: "30 minutos",
    bullets: [
      "Salario básico mensual del trabajador",
      "Cantidad de horas extras o con recargo por tipo",
      "Divisor de 210 horas (jornada de 42 h) y recargos de la Ley 2466",
    ],
  },
  rutaVisual: [
    { numero: 1, titulo: "Ley 2101 y 2466", resumen: "Jornada 42 h y recargo nocturno 7 p. m.", anchorId: "jornada-maxima-y-ley", icono: "shield" },
    { numero: 2, titulo: "Porcentajes", resumen: "Tabla de factores vigentes 2026–2027.", anchorId: "recargo-nocturno-dominical-festivo", icono: "table" },
    { numero: 3, titulo: "Hora ordinaria", resumen: "Cálculo con el SMMLV vigente / 210.", anchorId: "valor-hora-ordinaria-smmlv", icono: "settings" },
    { numero: 4, titulo: "Fórmulas Excel", resumen: "BUSCARX y SI por fecha de corte.", anchorId: "formulas-excel-si-buscarx", icono: "code" },
    { numero: 5, titulo: "Nómina", resumen: "Integración con IBC y prestaciones.", anchorId: "integrar-liquidacion-nomina", icono: "check" },
  ],
  requisitos: {
    version: "Microsoft Excel 2019+ / Microsoft 365 / Google Sheets",
    lista: [
      "Salario básico mensual (sin incluir auxilio de transporte)",
      "Registro de horas extras y turnos dominicales o nocturnos",
    ],
    compatibilidadMacWeb: "Compatible con Excel en Windows, Mac y Google Sheets.",
  },
  secciones: [
    {
      id: "jornada-maxima-y-ley",
      titulo: "Jornada máxima y horas extras: qué dice la ley",
      esPasoHowTo: false,
      parrafos: [
        "En Colombia, la reducción gradual de la jornada laboral establecida por la Ley 2101 de 2021 completó su meta de 42 horas semanales el 15 de julio de 2026. Esto redujo el divisor mensual para calcular el valor de la hora ordinaria de trabajo a **210 horas al mes** (frente a las 240 horas antiguas).",
        "Por su parte, la reforma laboral (Ley 2466 de 2025) modificó dos pilares clave del cálculo de recargos: amplió la franja nocturna (ahora inicia a las 7:00 p. m. y va hasta las 6:00 a. m.) y estableció un incremento gradual del recargo dominical y festivo: 80 % desde julio de 2025, **90 % desde el 1 de julio de 2026**, y **100 % a partir del 1 de julio de 2027**.",
      ],
    },
    {
      id: "recargo-nocturno-dominical-festivo",
      titulo: "Recargo nocturno, dominical y festivo: porcentajes",
      esPasoHowTo: false,
      parrafos: [
        "Es fundamental distinguir entre un *recargo* (cuando trabajas dentro de tu jornada ordinaria pero en horario nocturno o en domingo/festivo, pagando solo el porcentaje adicional o el factor según cómo lo incluyas en el salario) y una *hora extra* (tiempo adicional que supera la jornada ordinaria, por lo cual se paga el 100 % de la hora más el recargo correspondiente).",
      ],
      tabla: {
        caption: "Factores multiplicadores vigentes en Colombia (Ley 2466 de 2025, consultado el 11 de diciembre de 2026)",
        encabezados: ["Concepto", "Recargo adicional", "Factor total en Excel", "Nota vigencia 2026–2027"],
        filas: [
          ["Hora extra diurna (6 a. m. – 7 p. m.)", "+25 %", "1,25", "Hora ordinaria + 25 %"],
          ["Hora extra nocturna (7 p. m. – 6 a. m.)", "+75 %", "1,75", "Franja nocturna desde 7:00 p. m. (Ley 2466)"],
          ["Recargo nocturno ordinario", "+35 %", "0,35 (solo recargo)", "Si la hora base ya está en el salario mensual"],
          ["Dominical o festivo diurno (hasta jun 2027)", "+90 %", "0,90 (recargo) / 1,90 (total)", "Sube a +100 % (2,00) desde el 1 jul 2027"],
          ["Hora extra dominical/festiva diurna (hasta jun 2027)", "+115 % (90 % + 25 %)", "2,15", "Sube a 2,25 desde el 1 jul 2027"],
          ["Hora extra dominical/festiva nocturna (hasta jun 2027)", "+165 % (90 % + 75 %)", "2,65", "Sube a 2,75 desde el 1 jul 2027"],
        ],
      },
    },
    {
      id: "valor-hora-ordinaria-smmlv",
      titulo: "Valor hora ordinaria con el SMMLV vigente",
      esPasoHowTo: true,
      resumenHowTo:
        "Dividí el salario básico mensual entre 210 horas usando el SMMLV vigente publicado oficialmente.",
      parrafos: [
        "Como el SMMLV 2027 aún no ha sido publicado por el Gobierno Nacional al 11 de diciembre de 2026, todos los cálculos de referencia en esta guía utilizan el **SMMLV 2026 vigente de $1.750.905 COP** (Decreto 1469 de 2025 / 0159 de 2026; sin incluir el auxilio de transporte de $249.095 COP, ya que el auxilio no forma base para horas extras). Puedes consultar el detalle histórico en [salario mínimo en Colombia](/co/datos/salario-minimo).",
        "Con un salario básico de $1.750.905 COP y el divisor de 210 horas semanales de 42 h, el valor de 1 hora ordinaria es `$1.750.905 / 210 = $8.337,64 COP` (aprox. `$8.338 COP`). En cuanto se decrete el SMMLV 2027 a finales de diciembre, solo cambias una celda en tu hoja `Parametros` y toda la plantilla se actualiza.",
      ],
      codigos: [
        {
          titulo: "Cálculo del valor hora ordinaria en Excel (divisor 210 h)",
          lenguaje: "excel",
          codigo: `=REDONDEAR(C2 / Parametros!$B$2; 2)`,
          codigoEn: `=ROUND(C2 / Parametros!$B$2, 2)`,
          nota: "C2 = Salario básico mensual; Parametros!$B$2 = 210 (horas mensuales con jornada de 42 h).",
        },
      ],
    },
    {
      id: "formulas-excel-si-buscarx",
      titulo: "Fórmulas de Excel con SI y BUSCARX",
      esPasoHowTo: true,
      resumenHowTo:
        "Usá BUSCARX para traer el factor exacto de cada tipo de hora extra o recargo y evitar errores al editar porcentajes en julio de 2027.",
      parrafos: [
        "En lugar de escribir `1,90` o `2,15` fijos dentro de veinte fórmulas distintas —lo cual te obligaría a rehacer la planilla cuando el recargo dominical suba al 100 % el 1 de julio de 2027—, crea una tabla maestra `Factores` y cruza el tipo de novedad con `BUSCARX` (o `SI` según fecha).",
      ],
      codigos: [
        {
          titulo: "Liquidar el valor de horas extras o recargos con BUSCARX y SI por fecha de corte (julio 2027)",
          lenguaje: "excel",
          codigo: `=REDONDEAR(D2 * E2 * BUSCARX(F2; Factores!$A$2:$A$7; SI(G2>=FECHA(2027;7;1); Factores!$C$2:$C$7; Factores!$B$2:$B$7)); 0)`,
          codigoEn: `=ROUND(D2 * E2 * XLOOKUP(F2, Factores!$A$2:$A$7, IF(G2>=DATE(2027,7,1), Factores!$C$2:$C$7, Factores!$B$2:$B$7)), 0)`,
          nota: "D2 = Valor hora ordinaria, E2 = Cantidad de horas, F2 = Código novedad, G2 = Fecha del turno, Factores!B = Factor 90% (hasta jun 2027), Factores!C = Factor 100% (desde jul 2027).",
        },
      ],
    },
    {
      id: "integrar-liquidacion-nomina",
      titulo: "Integrar con la liquidación de nómina",
      esPasoHowTo: false,
      parrafos: [
        "Todo lo devengado por horas extras y recargos constituye salario: suma directamente al Ingreso Base de Cotización (IBC) para salud, pensión y ARL, y también entra en la base de [prima de servicios](/co/guias/prima-de-servicios-excel), cesantías e intereses (no así para vacaciones disfrutadas, salvo que sea salario variable).",
        "Puedes conectar el total mensual de novedades directamente en nuestra plantilla de [liquidación de nómina en Excel Colombia](/co/guias/liquidacion-de-nomina-excel), revisar el cálculo tributario en [retención en la fuente por salarios en Excel](/co/guias/retencion-en-la-fuente-salarios-excel), o profundizar en automatización contable con la guía de [curso de Excel para contadores](/co/guias/curso-excel-para-contadores) y nuestro [curso de Excel en vivo en Colombia](/co/cursos/excel) (clase gratis y 3 cuotas sin interés).",
      ],
    },
    {
      id: "plantilla-descargable-xlsx",
      titulo: "Plantilla descargable (.xlsx)",
      esPasoHowTo: false,
      parrafos: [
        "Descarga gratis la plantilla CSV/Excel con la tabla de factores vigente (julio 2026 – junio 2027 y transición julio 2027), el divisor de 210 horas y las fórmulas listas para liquidar novedades de tu equipo.",
      ],
    },
  ],
  erroresComunes: [
    {
      error: "Seguir dividiendo el salario entre 240 o 220 horas",
      causa: "Usar plantillas antiguas anteriores a la jornada de 42 horas de julio de 2026.",
      solucion: "Actualiza el divisor en tu hoja de parámetros a 210 horas mensuales.",
    },
    {
      error: "Incluir el auxilio de transporte dentro del valor de la hora ordinaria",
      causa: "Sumar salario + auxilio antes de dividir entre 210.",
      solucion: "El valor de la hora extra y recargos se calcula únicamente sobre el salario básico.",
    },
    {
      error: "Aplicar recargo nocturno desde las 9:00 p. m. en lugar de las 7:00 p. m.",
      causa: "Usar la regla anterior a la Ley 2466 de 2025.",
      solucion: "Verifica que los turnos desde las 7:00 p. m. (19:00) se clasifiquen como jornada nocturna.",
    },
  ],
  plantilla: {
    titulo: "Plantilla de horas extras y recargos Colombia en Excel (210 h)",
    descripcion:
      "Descarga el archivo CSV/Excel con la tabla de factores Ley 2466, cálculo de hora ordinaria sobre 210 h y transición al 100 % en julio 2027.",
  },
  plantillaArchivo: {
    ...PLANTILLAS_GUIAS.horasExtrasRecargosCo,
    etiquetaTipo: "Plantilla Excel / CSV",
    etiquetaBoton: "Descargar plantilla gratis",
  },
  faqs: [
    {
      q: "¿Por qué divisor se divide el salario para sacar la hora ordinaria en Colombia?",
      a: "Desde el 15 de julio de 2026, al entrar en vigor la jornada máxima de 42 horas semanales (Ley 2101), el divisor mensual de referencia pasó a 210 horas.",
    },
    {
      q: "¿A qué hora empieza el recargo nocturno en Colombia?",
      a: "Según la reforma laboral (Ley 2466 de 2025), la jornada nocturna inicia a las 7:00 p. m. y termina a las 6:00 a. m.",
    },
    {
      q: "¿Cuándo sube el recargo dominical y festivo al 100 %?",
      a: "El recargo es del 90 % entre el 1 de julio de 2026 y el 30 de junio de 2027, y sube al 100 % a partir del 1 de julio de 2027.",
    },
    {
      q: "¿Las horas extras forman parte de la base de prima y cesantías?",
      a: "Sí. Las horas extras y recargos constituyen salario y se incluyen en el promedio para prima, cesantías e IBC de seguridad social.",
    },
  ],
  relacionadas: [
    "liquidacion-de-nomina-excel",
    "prima-de-servicios-excel",
    "liquidacion-de-contrato-excel",
  ],
  enlacesExternos: [
    {
      label: "Ministerio del Trabajo de Colombia",
      url: "https://www.mintrabajo.gov.co/",
      fuente: "Mintrabajo Colombia",
    },
  ],
  enlacesInternosExtra: [
    { label: "Liquidación de nómina en Excel (Colombia)", href: "/co/guias/liquidacion-de-nomina-excel" },
    { label: "Salario mínimo en Colombia", href: "/co/datos/salario-minimo" },
    { label: "Curso de Excel en vivo en Colombia", href: "/co/cursos/excel" },
  ],
};

export default guia;
