import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_ECUADOR_2027 } from "@/lib/leads-magnet";

export const guia: GuiaPasoAPaso = {
  slug: "utilidades-excel",
  pais: "ec",
  title: "Utilidades 2027 en Ecuador: cálculo en Excel",
  meta: "Calcula en Excel las utilidades que se pagan en Ecuador hasta el 15 de abril de 2027, con ejemplo por trabajador y cargas familiares.",
  h1: "Cómo calcular las utilidades 2027 en Excel (Ecuador)",
  subtitle:
    "Reparte el 15 % de la utilidad líquida de la empresa en Ecuador antes del 15 de abril de 2027. Esta guía separa el 10 % por días trabajados y el 5 % por cargas familiares con fórmulas listas.",
  keywordPrincipal: "utilidades 2027 excel ecuador",
  keywords: [
    "utilidades 2027 ecuador excel",
    "como calcular utilidades en excel ecuador",
    "reparto utilidades 10 y 5 por ciento",
    "cargas familiares utilidades ecuador 2027",
  ],
  curso: "excel",
  cursoSecundario: "analisis-de-datos",
  herramienta: "Excel",
  nivel: "Básico",
  updated: "2026-12-23",
  published: "2026-12-23",
  totalTimeIso: "PT20M",
  en30Segundos: {
    queLogras:
      "Una plantilla de Excel que reparte el 10 % según los días trabajados y el 5 % según días por cargas familiares, sumando exactamente el 15 % de la utilidad líquida.",
    herramienta: "Microsoft Excel (365, 2021, 2019 o Excel Web)",
    tiempo: "20 minutos",
    bullets: [
      "Fecha límite de pago: 15 de abril de 2027. Cargas acreditadas hasta el 31 de marzo de 2027.",
      "Sin tope de 24 salarios básicos (declarado inconstitucional en sentencia 002-18-SIN-CC).",
      "Fórmulas con SUMA y SUMAPRODUCTO listas para copiar a todos los trabajadores.",
      "Plantilla descargable en .xlsx con ejemplo comprobado de USD 12.000.",
    ],
  },
  rutaVisual: [
    {
      numero: 1,
      titulo: "Cuánto se reparte",
      resumen: "Revisa la regla del 15 % (10 % + 5 %) y el plazo del 15 de abril.",
      anchorId: "cuanto-se-reparte-y-cuando",
      icono: "calendar",
    },
    {
      numero: 2,
      titulo: "Cargas familiares",
      resumen: "Confirma quién cuenta como carga y la fecha del 31 de marzo.",
      anchorId: "quien-cuenta-como-carga",
      icono: "shield",
    },
    {
      numero: 3,
      titulo: "Prepara la hoja",
      resumen: "Ubica la utilidad en B1 y la lista de personas desde la fila 5.",
      anchorId: "prepara-la-hoja",
      icono: "table",
    },
    {
      numero: 4,
      titulo: "Calcula el 10 %",
      resumen: "Divide según los días trabajados sin mirar sueldo ni cargo.",
      anchorId: "calcula-el-10",
      icono: "code",
    },
    {
      numero: 5,
      titulo: "Calcula el 5 %",
      resumen: "Usa SUMAPRODUCTO para repartir por días y cargas familiares.",
      anchorId: "calcula-el-5",
      icono: "check",
    },
  ],
  requisitos: {
    version: "Excel 365, Excel 2021, Excel 2019 o Excel para la Web",
    lista: [
      "Microsoft Excel en Windows, macOS o Excel Web.",
      "Monto de utilidad líquida de la empresa.",
      "Días trabajados y número de cargas acreditadas de cada trabajador.",
    ],
    compatibilidadMacWeb:
      "Las fórmulas usan SUMA, SUMAPRODUCTO y REDONDEAR. Si tu Excel separa argumentos con comas, cambia los punto y coma por comas.",
    avisoEducativo:
      "Guía informativa. No reemplaza la asesoría de un profesional laboral.",
  },
  herramientasHowTo: ["Microsoft Excel"],
  insumosHowTo: [
    "Utilidad líquida de la empresa",
    "Días trabajados y cargas familiares acreditadas al 31 de marzo de 2027",
  ],
  secciones: [
    {
      id: "cuanto-se-reparte-y-cuando",
      titulo: "Cuánto se reparte y cuándo",
      esPasoHowTo: true,
      resumenHowTo:
        "Divide el 15 % de la utilidad líquida en 10 % por días trabajados y 5 % por días multiplicados por cargas.",
      parrafos: [
        "En Ecuador se reparte el 15 % de la utilidad líquida de la empresa. Las utilidades de 2026 se pagan hasta el 15 de abril de 2027.",
        "El 10 % se divide según los días trabajados de cada persona. El sueldo y el cargo no influyen. El 5 % se divide según los días trabajados multiplicados por el número de cargas.",
        "No apliques el tope de 24 salarios básicos que mencionan algunas páginas. La Corte Constitucional lo declaró inconstitucional en la sentencia 002-18-SIN-CC.",
        "Si nadie en la empresa tiene cargas familiares, la ley no aclara cómo repartir el 5 %. En ese caso, consulta con un abogado laboral o con el Ministerio del Trabajo.",
      ],
    },
    {
      id: "quien-cuenta-como-carga",
      titulo: "Quién cuenta como carga familiar",
      esPasoHowTo: true,
      resumenHowTo:
        "Verifica las cargas acreditadas por cada trabajador hasta el 31 de marzo de 2027.",
      parrafos: [
        "Las cargas familiares deben acreditarse ante el empleador hasta el 31 de marzo de 2027. Cuentan como carga:",
      ],
      lista: [
        "El cónyuge o conviviente en unión de hecho.",
        "Los hijos menores de 18 años.",
        "Los hijos con discapacidad de cualquier edad.",
      ],
    },
    {
      id: "prepara-la-hoja",
      titulo: "Prepara la hoja",
      esPasoHowTo: true,
      resumenHowTo:
        "Escribe la utilidad líquida en B1 y arma las columnas A a F desde la fila 5.",
      parrafos: [
        "Escribe la utilidad líquida en la celda B1. En el ejemplo usamos 80000.",
        "Desde la fila 5 organiza una fila por trabajador: columna A para el nombre, B para días trabajados, C para cargas, D para la parte del 10 %, E para la parte del 5 % y F para el total.",
      ],
      tabla: {
        caption: "Estructura de columnas desde la fila 5",
        encabezados: ["Columna", "Contenido", "Tipo"],
        filas: [
          ["A", "Nombre", "Texto"],
          ["B", "Días trabajados", "Dato numérico"],
          ["C", "Cargas", "Dato numérico"],
          ["D", "Parte del 10 %", "Fórmula"],
          ["E", "Parte del 5 %", "Fórmula"],
          ["F", "Total", "Fórmula"],
        ],
      },
    },
    {
      id: "calcula-el-10",
      titulo: "Calcula el 10 %",
      esPasoHowTo: true,
      resumenHowTo:
        "En D5 multiplica el 10 % de B1 por los días de la fila y divide para el total de días.",
      parrafos: [
        "Mantén fijas las referencias con signos de dólar ($B$1 y $B$5:$B$7) para que no se muevan cuando copies la fórmula hacia abajo.",
      ],
      codigos: [
        {
          titulo: "Fórmula del 10 % en D5",
          lenguaje: "excel",
          codigo: "=REDONDEAR($B$1*10%*B5/SUMA($B$5:$B$7);2)",
          codigoEn: "=ROUND($B$1*10%*B5/SUM($B$5:$B$7),2)",
        },
      ],
    },
    {
      id: "calcula-el-5",
      titulo: "Calcula el 5 % y el total",
      esPasoHowTo: true,
      resumenHowTo:
        "En E5 aplica SUMAPRODUCTO para ponderar por días y cargas, y en F5 suma ambas partes.",
      parrafos: [
        "Copia las tres fórmulas (D5, E5 y F5) hacia abajo hasta la última persona de tu lista.",
      ],
      codigos: [
        {
          titulo: "Fórmula del 5 % en E5",
          lenguaje: "excel",
          codigo: "=REDONDEAR($B$1*5%*B5*C5/SUMAPRODUCTO($B$5:$B$7;$C$5:$C$7);2)",
          codigoEn: "=ROUND($B$1*5%*B5*C5/SUMPRODUCT($B$5:$B$7,$C$5:$C$7),2)",
        },
        {
          titulo: "Fórmula del total en F5",
          lenguaje: "excel",
          codigo: "=D5+E5",
          codigoEn: "=D5+E5",
        },
      ],
    },
    {
      id: "ejemplo-completo",
      titulo: "Ejemplo completo",
      parrafos: [
        "Con una utilidad líquida de USD 80.000, el 15 % a repartir son USD 12.000 (USD 8.000 por el 10 % y USD 4.000 por el 5 %). Los nombres y las cifras de esta tabla son inventados para el ejemplo.",
        "Para aprender más fórmulas de nómina y reportes con clases en vivo, visita [Ver el curso de Excel para Ecuador](/ec/cursos/excel).",
      ],
      tabla: {
        caption: "Reparto de utilidades sobre USD 80.000 de utilidad líquida",
        encabezados: ["Nombre", "Días", "Cargas", "10 %", "5 %", "Total"],
        filas: [
          ["Ana", "360", "2", "3.200", "3.200", "6.400"],
          ["Luis", "360", "0", "3.200", "0", "3.200"],
          ["Marta", "180", "1", "1.600", "800", "2.400"],
          ["Suma", "900", "", "8.000", "4.000", "12.000"],
        ],
      },
      verificaResultado:
        "La suma de la columna F debe dar USD 12.000, igual al 15 % de USD 80.000.",
    },
  ],
  erroresComunes: [
    {
      error: "Aplicar el tope de 24 salarios básicos",
      causa: "Seguir guías antiguas que no incorporan el fallo judicial.",
      solucion: "No apliques ese tope. La Corte Constitucional lo declaró inconstitucional en la sentencia 002-18-SIN-CC.",
    },
    {
      error: "Olvidar los signos de dólar al copiar la fórmula",
      causa: "Escribir B1 o B5:B7 sin referencias absolutas.",
      solucion: "Usa $B$1, $B$5:$B$7 y $C$5:$C$7 para fijar la utilidad y los rangos de la tabla.",
    },
    {
      error: "Repartir según el sueldo",
      causa: "Usar la remuneración como peso en el cálculo del 10 % o del 5 %.",
      solucion: "El sueldo y el cargo no influyen. Solo cuentan los días trabajados y las cargas familiares.",
    },
    {
      error: "Error #¡DIV/0! cuando nadie tiene cargas",
      causa: "El resultado de SUMAPRODUCTO es cero si toda la columna C vale 0.",
      solucion: "La ley no aclara cómo repartir el 5 % en ese caso. Consulta con un asesor laboral antes de pagar.",
    },
  ],
  plantilla: {
    titulo: "Plantilla Excel: Utilidades Ecuador 2027 (.xlsx)",
    descripcion:
      "Descarga el archivo listo con la utilidad líquida editable, columnas del 10 % y 5 % con fórmulas vivas y suma de control del 15 %.",
  },
  plantillaArchivo: PLANTILLAS_ECUADOR_2027.utilidades,
  plantillaVistaPrevia: {
    hoja: "Utilidades 2027",
    filas: [
      ["B1", "Utilidad líquida", "USD 80.000,00", "dato"],
      ["B2", "Total a repartir (15 %)", "USD 12.000,00", "resultado"],
      ["F5", "Ana (360 d, 2 cargas)", "USD 6.400,00", "calculo"],
      ["F6", "Luis (360 d, 0 cargas)", "USD 3.200,00", "calculo"],
      ["F7", "Marta (180 d, 1 carga)", "USD 2.400,00", "calculo"],
      ["F8", "Suma total", "USD 12.000,00", "resultado"],
    ],
  },
  faqs: [
    {
      q: "¿Hasta cuándo se pagan las utilidades de 2026 en Ecuador?",
      a: "Hasta el 15 de abril de 2027.",
    },
    {
      q: "¿Hasta cuándo se acreditan las cargas familiares?",
      a: "Hasta el 31 de marzo de 2027.",
    },
    {
      q: "¿Aplica el tope de 24 salarios básicos?",
      a: "No. La Corte Constitucional lo declaró inconstitucional en la sentencia 002-18-SIN-CC.",
    },
    {
      q: "¿Influye el sueldo o el cargo en el cálculo de utilidades?",
      a: "No. El 10 % depende solo de los días trabajados y el 5 % depende de los días multiplicados por el número de cargas.",
    },
    {
      q: "¿Qué pasa si nadie en la empresa tiene cargas familiares?",
      a: "La ley no aclara cómo repartir el 5 % en ese caso. Conviene consultar con un profesional laboral.",
    },
  ],
  relacionadas: [
    "decimo-cuarto-sueldo-excel",
    "rol-de-pagos-excel",
    "como-aprender-power-bi-en-ecuador",
  ],
  enlacesExternos: [
    {
      label: "Calculadora de utilidades para trabajadores en Ecuador",
      url: "https://advise.ec/herramientas/calculadora-utilidades-trabajadores/",
      fuente: "Advise.ec",
    },
    {
      label: "Guía de utilidades 2027 en Ecuador",
      url: "https://calculoempleador.com/guias/utilidades-2027.html",
      fuente: "Cálculo Empleador",
    },
  ],
  enlacesInternosExtra: [
    {
      label: "Ver el curso de Excel para Ecuador",
      href: "/ec/cursos/excel",
      descripcion: "Aprende fórmulas y plantillas laborales en vivo en hora de Ecuador.",
    },
    {
      label: "Décimo cuarto sueldo 2027 en Excel",
      href: "/ec/guias/decimo-cuarto-sueldo-excel",
      descripcion: "Cálculo proporcional para Costa y Sierra con plantilla gratis.",
    },
    {
      label: "Rol de pagos en Excel para Ecuador (2027)",
      href: "/ec/guias/rol-de-pagos-excel",
      descripcion: "Plantilla mensual con aportes al IESS, décimos y fondo de reserva.",
    },
  ],
};

export default guia;
