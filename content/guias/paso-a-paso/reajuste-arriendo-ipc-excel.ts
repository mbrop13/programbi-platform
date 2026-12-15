import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_GUIAS } from "@/lib/leads-magnet";

export const guia: GuiaPasoAPaso = {
  slug: "reajuste-arriendo-ipc-excel",
  title: "Reajuste de arriendo por IPC en Excel (plantilla)",
  meta: "Calcula el reajuste de tu arriendo, sueldo o contrato por IPC con plantilla Excel gratis y la calculadora del INE. Fórmulas y ejemplo en Chile.",
  h1: "Cómo calcular el reajuste de un arriendo por IPC en Excel",
  subtitle:
    "Aplica exactamente la fórmula oficial del INE con la razón entre el índice IPC de destino y el índice IPC de origen, arma tu planilla en Excel para reajustes semestrales o anuales, compara con la UF y descarga la plantilla lista para usar.",
  keywordPrincipal: "reajuste arriendo ipc excel",
  keywords: [
    "reajuste arriendo ipc excel",
    "como calcular reajuste ipc arriendo chile",
    "formula ipc acumulado excel",
    "plantilla reajuste arriendo ipc",
  ],
  curso: "excel",
  cursoSecundario: "analisis-de-datos",
  herramienta: "Excel",
  nivel: "Básico",
  updated: "2026-12-11",
  published: "2026-12-11",
  fuentesConsultadas: "2026-12-11",
  totalTimeIso: "PT20M",
  en30Segundos: {
    queLogras:
      "Calcular el nuevo valor de un arriendo, sueldo o contrato usando la fórmula oficial del Índice de Precios al Consumidor (IPC) del INE en Excel y validar el resultado contra nuestra calculadora pública.",
    herramienta: "Excel + Serie oficial IPC del INE",
    tiempo: "20 minutos",
    bullets: [
      "Contrato o fecha de último reajuste (mes y año base)",
      "Monto actual del arriendo o sueldo en pesos chilenos",
      "Excel en español (separador ';') o inglés (separador ',')",
    ],
  },
  rutaVisual: [
    { numero: 1, titulo: "Contrato y mes", resumen: "Cuándo reajustar y qué índice usar.", anchorId: "cuando-se-reajusta-y-que-ipc", icono: "calendar" },
    { numero: 2, titulo: "Ejemplo real", resumen: "Cálculo en pesos con serie INE.", anchorId: "calculo-manual-ejemplo-pesos", icono: "table" },
    { numero: 3, titulo: "Fórmula Excel", resumen: "BUSCARX y variación 12 meses.", anchorId: "formula-excel-acumulado-12-meses", icono: "code" },
    { numero: 4, titulo: "Plantilla", resumen: "Descarga el archivo listo para usar.", anchorId: "plantilla-descargable-xlsx", icono: "file" },
    { numero: 5, titulo: "IPC vs UF vs UTM", resumen: "Cuándo aplica cada indicador.", anchorId: "diferencia-ipc-uf-utm", icono: "layers" },
  ],
  requisitos: {
    version: "Microsoft Excel 2016+ / Microsoft 365 / Google Sheets",
    lista: [
      "Monto base en CLP y fechas de inicio y término del período",
      "Serie oficial del IPC publicada por el INE",
    ],
    compatibilidadMacWeb: "Las fórmulas BUSCARX y REDONDEAR funcionan igual en Excel Windows, Mac y Google Sheets.",
  },
  secciones: [
    {
      id: "cuando-se-reajusta-y-que-ipc",
      titulo: "Cuándo se reajusta un arriendo y qué IPC usar",
      esPasoHowTo: true,
      resumenHowTo:
        "Revisa la cláusula de reajustabilidad de tu contrato para identificar la periodicidad y el mes de rezago.",
      parrafos: [
        "En Chile, el reajuste de un contrato de arriendo pactado en pesos no es automático ni uniforme: depende estrictamente de lo que firmaron arrendador y arrendatario en el contrato. Lo más habitual en contratos residenciales y comerciales es un reajuste cada 6 meses o cada 12 meses según la variación del Índice de Precios al Consumidor (IPC) publicado por el Instituto Nacional de Estadísticas (INE).",
        "Un detalle práctico fundamental es el mes de publicación: el INE publica el IPC de cada mes durante la primera quincena del mes siguiente (por ejemplo, el IPC de noviembre de 2026 se conoce en diciembre de 2026). Por eso muchos contratos especifican tomar el índice del mes inmediatamente anterior al cobro, o bien usar el acumulado entre dos meses exactos.",
        "Nunca sumes manualmente las variaciones porcentuales mes a mes (por ejemplo sumar 0,4 % + 0,5 % + 0,6 %): el IPC es un índice compuesto, por lo que la única forma exacta y reconocida por el INE es dividir el índice del mes final por el índice del mes inicial, o comprobarlo al instante en nuestra [calculadora de inflación e IPC de Chile](/datos/inflacion).",
      ],
      alerta: {
        tipo: "info",
        titulo: "Serie oficial INE usada en esta guía",
        texto:
          "Todos los ejemplos numéricos de esta página utilizan exactamente la misma serie mensual oficial del INE que alimenta /datos/inflacion (base año 2023 = 100): noviembre 2025 = 109,47 y noviembre 2026 = 114,77.",
      },
    },
    {
      id: "calculo-manual-ejemplo-pesos",
      titulo: "Cálculo manual con un ejemplo en pesos",
      esPasoHowTo: true,
      resumenHowTo:
        "Divide el índice IPC del mes de destino entre el índice del mes de origen y multiplica por tu arriendo actual.",
      parrafos: [
        "La fórmula oficial del INE para actualizar cualquier monto por IPC es directa: Nuevo Monto = Monto Original × (IPC_destino / IPC_origen). Y la variación porcentual acumulada del período es (IPC_destino / IPC_origen) - 1.",
        "Veamos un ejemplo real con cifras oficiales de la serie del INE: supón que pagas un arriendo de $650.000 CLP desde noviembre de 2025 y corresponde su reajuste anual con el índice de noviembre de 2026.",
        "De acuerdo con la serie oficial del INE, el índice de noviembre de 2025 es 109,47 y el de noviembre de 2026 es 114,77. Al dividir 114,77 / 109,47 obtenemos un factor de 1,04841509 (equivalente a una variación acumulada de +4,84 % en 12 meses). Multiplicando $650.000 × 1,04841509 resulta un nuevo arriendo de $681.470 CLP.",
      ],
      tabla: {
        caption: "Ejemplo real de reajuste anual con serie oficial INE (noviembre 2025 a noviembre 2026)",
        encabezados: ["Concepto", "Valor", "Observación"],
        filas: [
          ["Arriendo base (noviembre 2025)", "$650.000 CLP", "Monto pactado al inicio del período"],
          ["IPC origen (2025-11, INE)", "109,47", "Índice mensual base 2023 = 100"],
          ["IPC destino (2026-11, INE)", "114,77", "Último índice publicado en la serie"],
          ["Factor de reajuste", "1,048415", "114,77 / 109,47 (+4,84 %)"],
          ["Nuevo arriendo reajustado", "$681.470 CLP", "Redondeado al peso más cercano"],
        ],
      },
    },
    {
      id: "formula-excel-acumulado-12-meses",
      titulo: "Fórmula en Excel (acumulado 12 meses)",
      esPasoHowTo: true,
      resumenHowTo:
        "Usa BUSCARX para extraer los índices desde una tabla histórica del INE y evitar errores manuales.",
      parrafos: [
        "Si administras varios departamentos, contratos de proveedores o nóminas en una empresa, copiar el porcentaje a mano cada mes genera errores. Lo recomendable es mantener una hoja `Serie_IPC` con dos columnas (`Mes` en formato `YYYY-MM` e `Indice_IPC`) y usar `BUSCARX` para cruzar las fechas automáticamente.",
        "Incluso puedes automatizar la obtención de indicadores chilenos en Excel siguiendo nuestra guía de [UF, UTM e IPC en Excel automático](/guias/uf-utm-ipc-en-excel-automatico) o calcular aumentos salariales en [reajuste de sueldos por IPC para RR. HH.](/guias/reajuste-sueldo-ipc-excel). A continuación tienes las fórmulas exactas listas para copiar tanto en Excel en español (`;`) como en inglés (`,`).",
      ],
      codigos: [
        {
          titulo: "Fórmula en Excel para reajustar un arriendo por IPC con BUSCARX",
          lenguaje: "excel",
          codigo: `=REDONDEAR(C2*(BUSCARX(E2;Serie_IPC!$A$2:$A$60;Serie_IPC!$B$2:$B$60)/BUSCARX(D2;Serie_IPC!$A$2:$A$60;Serie_IPC!$B$2:$B$60));0)`,
          codigoEn: `=ROUND(C2*(XLOOKUP(E2,Serie_IPC!$A$2:$A$60,Serie_IPC!$B$2:$B$60)/XLOOKUP(D2,Serie_IPC!$A$2:$A$60,Serie_IPC!$B$2:$B$60)),0)`,
          nota: "C2 = monto base, D2 = mes origen ('2025-11'), E2 = mes destino ('2026-11').",
        },
        {
          titulo: "Fórmula para mostrar la variación porcentual exacta del período",
          lenguaje: "excel",
          codigo: `=(BUSCARX(E2;Serie_IPC!$A$2:$A$60;Serie_IPC!$B$2:$B$60)/BUSCARX(D2;Serie_IPC!$A$2:$A$60;Serie_IPC!$B$2:$B$60))-1`,
          codigoEn: `=(XLOOKUP(E2,Serie_IPC!$A$2:$A$60,Serie_IPC!$B$2:$B$60)/XLOOKUP(D2,Serie_IPC!$A$2:$A$60,Serie_IPC!$B$2:$B$60))-1`,
          nota: "Aplica formato de Porcentaje con 2 decimales a la celda resultado.",
        },
      ],
    },
    {
      id: "plantilla-descargable-xlsx",
      titulo: "Plantilla descargable (.xlsx)",
      esPasoHowTo: true,
      resumenHowTo:
        "Descarga la tabla base en formato compatible con Excel e ingresa tus fechas de contrato.",
      parrafos: [
        "En el bloque inferior de descarga puedes solicitar la plantilla gratuita con la serie histórica reciente del IPC del INE y las columnas preparadas para calcular reajustes semestrales o anuales de arriendo, sueldos y contratos comerciales.",
        "Solo debes abrir el archivo en Excel, reemplazar el monto base y seleccionar el mes de origen y destino para obtener el factor compuesto y el monto actualizado al instante. Si quieres aprender a construir modelos financieros automatizados, tabla dinámica y reportes desde cero con un profesor, conoce nuestro [curso de Excel en vivo](/cursos/excel) (puedes agendar una clase gratis y pagar en hasta 3 cuotas sin interés).",
      ],
    },
    {
      id: "reajuste-sueldo-contratos",
      titulo: "Reajuste de sueldo y contratos por IPC",
      esPasoHowTo: false,
      parrafos: [
        "El mismo mecanismo matemático aplica cuando un empleador reajusta remuneraciones por IPC semestral o anual según contrato colectivo o anexo individual, así como cuando actualizas tarifas de prestación de servicios, honorarios recurrentes, gastos comunes con cláusula de variación o pensiones pactadas en pesos.",
        "En recursos humanos y compensaciones, un error frecuente al revisar aumentos de sueldo es comparar el incremento nominal contra el IPC de diciembre del año anterior sin verificar exactamente desde qué mes no se reajustaba el sueldo base. Si el último aumento ocurrió en julio del año pasado, el cálculo justo debe medir la variación acumulada entre julio de origen y el mes actual de revisión.",
        "Para verificar rápidamente si un aumento salarial superó o quedó por debajo de la inflación real de Chile en cualquier rango de meses, también puedes usar la pestaña «¿Mi sueldo le ganó al IPC?» dentro de nuestra [calculadora oficial de IPC en /datos/inflacion](/datos/inflacion), que calcula la variación exacta con la serie completa del INE. Si necesitas llevar este control para decenas de trabajadores en Excel, basta replicar la misma fórmula de BUSCARX cambiando el monto del arriendo por el sueldo base de cada persona y la fecha de su último reajuste.",
      ],
    },
    {
      id: "diferencia-ipc-uf-utm",
      titulo: "Diferencia entre IPC, UF y UTM",
      esPasoHowTo: false,
      parrafos: [
        "Aunque los tres indicadores están ligados a la inflación chilena, no se comportan igual en tu presupuesto ni en Excel. Comprender cuál rige en tu contrato evita confusiones al negociar renovaciones o proyectar flujos de caja anuales:",
      ],
      tabla: {
        caption: "Diferencias prácticas entre IPC, UF y UTM en Chile",
        encabezados: ["Indicador", "Publicador", "Frecuencia de actualización", "Uso más común"],
        filas: [
          ["IPC", "INE", "Mensual (publicado a inicios del mes siguiente)", "Medir inflación oficial y reajustar contratos en pesos"],
          ["UF", "Banco Central (con base IPC INE)", "Diaria (del día 10 de un mes al 9 del siguiente)", "Créditos hipotecarios, arriendos en UF, seguros y propiedades"],
          ["UTM", "SII", "Mensual", "Multas, impuestos y tramos tributarios en Chile"],
        ],
      },
      lista: [
        "Si tu contrato está en UF, el reajuste ocurre cada mes de forma diaria automática al convertir UF a pesos.",
        "Si tu contrato está en pesos reajustables por IPC, el monto se mantiene fijo hasta cumplir el semestre o año pactado.",
        "En la práctica, antes de enviar la liquidación de reajuste al arrendatario o a Recursos Humanos conviene verificar tres detalles en tu archivo: que el mes base corresponda exactamente al último reajuste efectivo, que la serie del INE no mezcle empalmes de bases antiguas sin ajustar, y que el redondeo al peso entero coincida con la cláusula contractual.",
      ],
    },
  ],
  erroresComunes: [
    {
      error: "Sumar las variaciones mensuales del IPC en lugar de dividir los índices",
      causa: "El IPC es acumulativo compuesto; sumar porcentajes simples subestima o distorsiona el factor real.",
      solucion: "Usa siempre (IPC_destino / IPC_origen) - 1 con los índices publicados por el INE.",
    },
    {
      error: "Usar el mes de cobro cuando el IPC de ese mes aún no se publica",
      causa: "El INE publica el IPC de cada mes al mes siguiente.",
      solucion: "Revisa si tu contrato establece 1 mes de rezago (usar el último índice publicado) y déjalo documentado en la planilla.",
    },
    {
      error: "Mezclar índices de distintas bases del INE sin empalme",
      causa: "Copiar valores históricos anteriores a 2024 sin verificar que estén convertidos a la base vigente (2023 = 100).",
      solucion: "Descarga o consulta siempre la serie homogénea continua en la calculadora oficial del INE o /datos/inflacion.",
    },
  ],
  plantilla: {
    titulo: "Plantilla de reajuste de arriendo y contratos por IPC (Excel / CSV)",
    descripcion:
      "Descarga el archivo con la serie oficial del IPC del INE, fórmulas con BUSCARX y simulador de reajuste en pesos.",
  },
  plantillaArchivo: {
    ...PLANTILLAS_GUIAS.reajusteArriendoIpc,
    etiquetaTipo: "Plantilla Excel / CSV",
    etiquetaBoton: "Descargar plantilla gratis",
  },
  faqs: [
    {
      q: "¿Cómo se calcula el reajuste de un arriendo por IPC?",
      a: "Se multiplica el arriendo actual por el índice IPC del mes de término y se divide por el índice IPC del mes de inicio: Monto × (IPC_destino / IPC_origen).",
    },
    {
      q: "¿Puedo sumar los porcentajes mensuales del IPC en Excel?",
      a: "No es exacto. Como la inflación es compuesta, debes dividir los índices oficiales del INE (o multiplicar 1 + variación mensual) para obtener el factor acumulado correcto.",
    },
    {
      q: "¿Cada cuánto tiempo sube el arriendo por IPC en Chile?",
      a: "Según lo pactado en el contrato firmado entre las partes; lo más frecuente es cada 6 meses o cada 12 meses.",
    },
    {
      q: "¿Dónde reviso el índice IPC oficial antes de enviarlo al arrendatario?",
      a: "En el portal del INE o directamente en la calculadora pública de /datos/inflacion de ProgramBI, que usa la misma serie mensual oficial del INE.",
    },
  ],
  relacionadas: [
    "uf-utm-ipc-en-excel-automatico",
    "liquidacion-de-sueldo-en-excel-chile",
    "formulas-de-excel-mas-usadas",
  ],
  enlacesExternos: [
    {
      label: "Instituto Nacional de Estadísticas (INE) — Calculadora IPC",
      url: "https://www.ine.gob.cl/estadisticas/economia/indices-de-precio-e-inflacion",
      fuente: "INE Chile",
    },
  ],
  enlacesInternosExtra: [
    { label: "Calculadora de inflación e IPC en Chile", href: "/datos/inflacion" },
    { label: "UF, UTM e IPC en Excel automático", href: "/guias/uf-utm-ipc-en-excel-automatico" },
    { label: "Curso de Excel en vivo", href: "/cursos/excel" },
  ],
};

export default guia;
