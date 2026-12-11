import type { GuiaPasoAPaso } from "@/lib/guias/paso-a-paso-tipos";
import { PLANTILLAS_GUIAS } from "@/lib/leads-magnet";

export const guia: GuiaPasoAPaso = {
  slug: "sumar-si-conjunto-excel-ventas",
  title: "SUMAR.SI y SUMAR.SI.CONJUNTO en Excel: ejemplos",
  meta: "Aprende SUMAR.SI, SUMAR.SI.CONJUNTO y SUMAPRODUCTO con ejemplos de ventas: total por producto, mes y vendedor. Ejercicio descargable.",
  h1: "SUMAR.SI y SUMAR.SI.CONJUNTO en Excel: ejemplos con ventas",
  subtitle:
    "Domina las sumas condicionales en Excel aplicadas a reportes comerciales reales: diferencia entre SUMAR.SI y SUMAR.SI.CONJUNTO, sintaxis exacta en español (;) e inglés (,), filtros por fecha, producto y vendedor, alternativa con SUMAPRODUCTO y salto a tablas dinámicas.",
  keywordPrincipal: "sumar si conjunto excel",
  keywords: [
    "sumar si conjunto excel",
    "sumar si excel ejemplos",
    "sumar por fecha y vendedor excel",
    "sumaproducto vs sumar si conjunto",
  ],
  curso: "excel",
  cursoSecundario: "power-bi",
  herramienta: "Excel",
  nivel: "Básico",
  updated: "2026-12-11",
  published: "2026-12-11",
  fuentesConsultadas: "2026-12-11",
  totalTimeIso: "PT25M",
  en30Segundos: {
    queLogras:
      "Construir resúmenes de ventas por producto, vendedor y rango de fechas sin errores de rangos desalineados, combinando SUMAR.SI, SUMAR.SI.CONJUNTO y SUMAPRODUCTO sobre una base descargable.",
    herramienta: "Microsoft Excel (2016, 2019, 2021, 365) / Google Sheets",
    tiempo: "25 minutos",
    bullets: [
      "Tabla de ventas con fechas reales (no texto), producto, vendedor y monto",
      "Identificar si tu Excel usa ';' (español) o ',' (inglés) como separador",
      "Ejercicio descargable listo para practicar sin inventar datos",
    ],
  },
  rutaVisual: [
    { numero: 1, titulo: "Elegir función", resumen: "Cuándo usar SUMAR.SI vs SUMAR.SI.CONJUNTO.", anchorId: "cuando-usar-cada-una", icono: "table" },
    { numero: 2, titulo: "Errores típicos", resumen: "Rangos desalineados, fechas y comillas.", anchorId: "sintaxis-errores-frecuentes", icono: "shield" },
    { numero: 3, titulo: "Por producto", resumen: "Primer ejemplo de ventas con SUMAR.SI.", anchorId: "total-ventas-por-producto", icono: "code" },
    { numero: 4, titulo: "Mes y vendedor", resumen: "Múltiples criterios con fechas.", anchorId: "suma-mes-vendedor-varios-criterios", icono: "calendar" },
    { numero: 5, titulo: "SUMAPRODUCTO", resumen: "Multiplicar o usar lógica O.", anchorId: "sumaproducto-como-alternativa", icono: "chart" },
  ],
  requisitos: {
    version: "Microsoft Excel 2016+ / Microsoft 365 / Google Sheets",
    lista: [
      "Base tabular sin celdas combinadas",
      "Columna de fechas en formato Fecha válido",
    ],
    compatibilidadMacWeb: "Todas las fórmulas funcionan igual en Excel Windows, macOS, Excel Web y Google Sheets.",
  },
  secciones: [
    {
      id: "cuando-usar-cada-una",
      titulo: "Cuándo usar SUMAR.SI y cuándo SUMAR.SI.CONJUNTO",
      esPasoHowTo: false,
      parrafos: [
        "Uno de los primeros saltos de productividad al pasar de planillas manuales a reportes gerenciales en Excel es dejar de filtrar y sumar a mano. Para eso existen dos funciones hermanas: `SUMAR.SI` (`SUMIF`) y `SUMAR.SI.CONJUNTO` (`SUMIFS`).",
        "La regla práctica es sencilla: usa `SUMAR.SI` cuando tengas exactamente una sola condición (por ejemplo, total vendido de un SKU o total de una sucursal). Usa `SUMAR.SI.CONJUNTO` siempre que necesites dos o más criterios simultáneos, como sumar ventas de un vendedor específico dentro de un mes calendario o de un canal pagado.",
        "De hecho, muchos analistas utilizan exclusivamente `SUMAR.SI.CONJUNTO` incluso para una sola condición. ¿La razón? Si mañana te piden agregar un segundo filtro (por ejemplo excluir ventas anuladas), solo añades un par rango-criterio al final sin tener que reescribir el orden de los argumentos.",
      ],
      tabla: {
        caption: "Diferencia clave en el orden de argumentos entre SUMAR.SI y SUMAR.SI.CONJUNTO",
        encabezados: ["Función", "Cantidad de criterios", "Posición del rango a sumar", "Equivalente en inglés"],
        filas: [
          ["SUMAR.SI", "1 condición", "Al final (tercer argumento, opcional)", "SUMIF"],
          ["SUMAR.SI.CONJUNTO", "De 1 a 127 condiciones", "Al principio (primer argumento obligatorio)", "SUMIFS"],
        ],
      },
    },
    {
      id: "sintaxis-errores-frecuentes",
      titulo: "Sintaxis y errores frecuentes",
      esPasoHowTo: true,
      resumenHowTo:
        "Asegura que todos los rangos tengan exactamente la misma cantidad de filas y evita comillas mal puestas en operadores.",
      parrafos: [
        "El error más común al escribir `SUMAR.SI.CONJUNTO` es cruzar rangos de distinto largo —por ejemplo `D2:D500` para los montos y `B2:B480` para los vendedores— lo que devuelve inmediatamente `#¡VALOR!`. Por eso conviene convertir tu base en una Tabla de Excel (`Ctrl + T`) o fijar exactamente las mismas filas con `$`.",
        "El segundo tropiezo aparece al comparar fechas o números con `>=` o `<=`: el operador siempre va entre comillas y unido a la celda con `&`, por ejemplo `\">=\"&F2`. Si escribes `\">=F2\"`, Excel buscará literalmente el texto 'F2' y devolverá 0.",
        "Si necesitas repasar otras funciones esenciales para complementar tus reportes, visita nuestra guía de [fórmulas de Excel más usadas](/guias/formulas-de-excel-mas-usadas).",
      ],
      lista: [
        "Error #¡VALOR!: rangos con diferente número de filas o columnas.",
        "Resultado 0 inesperado: fechas guardadas como texto o espacios invisibles al final del nombre.",
        "Separador incorrecto: usa ';' en configuración regional español o ',' en inglés.",
      ],
    },
    {
      id: "total-ventas-por-producto",
      titulo: "Total de ventas por producto (ejemplo)",
      esPasoHowTo: true,
      resumenHowTo:
        "Calcula la venta acumulada por categoría o SKU usando SUMAR.SI.",
      parrafos: [
        "Imagina una hoja `Ventas` con estas columnas: Columna A `Fecha`, Columna B `Vendedor`, Columna C `Producto`, Columna D `Unidades` y Columna E `Monto_Neto` (filas 2 a 250). En una hoja resumen colocas en `G2` el nombre del producto (por ejemplo `Laptop Pro 14`) y deseas calcular cuánto vendió en total.",
        "Con `SUMAR.SI` evalúas el rango de productos (`C2:C250`), lo comparas con `G2` y sumas `E2:E250`:",
        "En este ejemplo trabajamos con rangos fijos absolutos (`$C$2:$C$250` y `$E$2:$E$250`) porque queremos arrastrar la fórmula desde `G2` hacia abajo para calcular todos los productos del catálogo sin que las referencias se desplacen. Si además agregas una fila nueva al final de tu tabla de ventas en el futuro y convertiste el rango en una Tabla oficial de Excel (`Ctrl + T`), puedes usar referencias estructuradas como `TablaVentas[Producto]` y `TablaVentas[Monto_Neto]`: así la suma condicional crecerá automáticamente cada día sin obligarte a editar el límite `250` en ninguna fórmula del informe.",
        "Ten en cuenta también que `SUMAR.SI` distingue textos iguales sin importar mayúsculas o minúsculas (`laptop pro 14` equivale a `Laptop Pro 14`), pero no perdona espacios adicionales al final del nombre ni caracteres invisibles heredados de un ERP. Si ves que un producto conocido devuelve `0` aunque aparece en pantalla, limpia la columna con `ESPACIOS` (`TRIM`) antes de consolidar el cuadro.",
      ],
      codigos: [
        {
          titulo: "Total de ventas de un producto con SUMAR.SI",
          lenguaje: "excel",
          codigo: `=SUMAR.SI($C$2:$C$250; G2; $E$2:$E$250)`,
          codigoEn: `=SUMIF($C$2:$C$250, G2, $E$2:$E$250)`,
          nota: "Fija los rangos con '$' para poder arrastrar la fórmula hacia abajo sin que se muevan.",
        },
      ],
    },
    {
      id: "suma-mes-vendedor-varios-criterios",
      titulo: "Suma por mes y vendedor con varios criterios",
      esPasoHowTo: true,
      resumenHowTo:
        "Combina el vendedor exacto con el primer y último día del mes usando SUMAR.SI.CONJUNTO.",
      parrafos: [
        "Ahora necesitas un reporte mensual cruzado: cuánto vendió cada vendedor (`H2`, por ejemplo `Camila Rojas`) durante noviembre de 2026. Si en `I1` tienes la fecha de inicio del mes (`2026-11-01`) y en `J1` la fecha de cierre (`2026-11-30`), o usas `FIN.MES(I1;0)`, `SUMAR.SI.CONJUNTO` resuelve todo en una sola fórmula.",
        "Recuerda que aquí el rango suma (`$E$2:$E$250`) va siempre en primer lugar, seguido de cada par `(rango_criterio; criterio)`:",
      ],
      codigos: [
        {
          titulo: "Ventas por vendedor y mes calendario completo con SUMAR.SI.CONJUNTO",
          lenguaje: "excel",
          codigo: `=SUMAR.SI.CONJUNTO($E$2:$E$250; $B$2:$B$250; H2; $A$2:$A$250; ">="&I1; $A$2:$A$250; "<="&FIN.MES(I1;0))`,
          codigoEn: `=SUMIFS($E$2:$E$250, $B$2:$B$250, H2, $A$2:$A$250, ">="&I1, $A$2:$A$250, "<="&EOMONTH(I1,0))`,
          nota: "I1 contiene el primer día del mes (ej. 01-11-2026); FIN.MES(I1;0) calcula automáticamente el último día (30-11-2026).",
        },
      ],
      verificaResultado:
        "Comprueba que la suma total de tu matriz de vendedores coincida exactamente con =SUMA(Ventas!E2:E250) para detectar registros huérfanos o mal escritos.",
    },
    {
      id: "sumaproducto-como-alternativa",
      titulo: "SUMAPRODUCTO como alternativa",
      esPasoHowTo: false,
      parrafos: [
        "`SUMAR.SI.CONJUNTO` solo suma una columna ya existente, y exige que todas las condiciones se cumplan con lógica `Y` (AND). ¿Qué ocurre si necesitas multiplicar `Unidades * Precio` fila por fila antes de sumar, o aplicar una condición `O` (OR), como sumar ventas de Santiago o Valparaíso en una misma celda?",
        "Ahí entra `SUMAPRODUCTO` (`SUMPRODUCT`). Permite evaluar condiciones booleanas `(B2:B250=\"Camila\")` convertidas en `1` y `0` al multiplicarlas entre sí, o sumar condiciones alternativas con `+`:",
      ],
      codigos: [
        {
          titulo: "Multiplicar Unidades × Precio solo para dos productos con SUMAPRODUCTO",
          lenguaje: "excel",
          codigo: `=SUMAPRODUCTO((($C$2:$C$250="Laptop Pro 14")+($C$2:$C$250="Monitor 27"))*($D$2:$D$250)*($E$2:$E$250))`,
          codigoEn: `=SUMPRODUCT((($C$2:$C$250="Laptop Pro 14")+($C$2:$C$250="Monitor 27"))*($D$2:$D$250)*($E$2:$E$250))`,
          nota: "En este ejemplo D es Unidades y E es Precio Unitario; el signo '+' actúa como operador lógico O.",
        },
      ],
    },
    {
      id: "del-resultado-a-tabla-dinamica",
      titulo: "Del resultado a una tabla dinámica",
      esPasoHowTo: false,
      parrafos: [
        "Las fórmulas `SUMAR.SI.CONJUNTO` son ideales para plantillas ejecutivas con diseño fijo (por ejemplo un estado de resultados o un tablero mensual donde cada fila tiene un formato corporativo exacto). Sin embargo, si cada semana cambian los productos nuevos o quieres explorar ventas por zona, cliente y canal en segundos, conviene dar el paso a una [tabla dinámica en Excel](/guias/tabla-dinamica-en-excel).",
        "Cuando domines ambos enfoques en tu reporte comercial, podrás automatizar el seguimiento mensual como explicamos en nuestro [curso de Excel en vivo](/cursos/excel) —con clase gratis de prueba y 3 cuotas sin interés— o escalar tus datos hacia Power BI.",
        "Una buena regla para decidir en la práctica es esta: si el informe tiene un formato fijo exigido por gerencia o finanzas (por ejemplo un cuadro de presupuesto mensual con filas y columnas inamovibles donde cada celda corresponde a un indicador), quédate con `SUMAR.SI.CONJUNTO`; en cambio, si necesitas explorar qué sucursal creció más, detectar productos sin rotación o cruzar vendedores por canal en segundos, arma una tabla dinámica y actualízala con un clic.",
        "Además, recuerda que cuando tu base supera las 50.000 o 100.000 filas de boletas históricas, decenas de fórmulas matriciales o `SUMAPRODUCTO` pueden volver lento el recálculo del libro. En ese punto conviene consolidar primero la tabla de ventas con Power Query o dar el salto a un modelo relacional en Power BI.",
      ],
    },
    {
      id: "ejercicio-con-archivo-descargable",
      titulo: "Ejercicio con archivo descargable",
      esPasoHowTo: true,
      resumenHowTo:
        "Practica sobre una tabla de ventas lista con fechas, productos, vendedores y metas.",
      parrafos: [
        "Más abajo puedes descargar gratis el dataset comercial de práctica para armar tus propias fórmulas `SUMAR.SI`, `SUMAR.SI.CONJUNTO` y `SUMAPRODUCTO` paso a paso sin tener que inventar filas.",
        "Abre el archivo en Excel, convierte el rango de datos en tabla con `Ctrl + T`, replica los tres ejercicios anteriores y verifica que el total por vendedor y por mes cuadre al 100 % con la suma bruta. Como buena práctica adicional, acostúmbrate a construir una fila de control al final de tu cuadro resumen usando `=SUMA(...) - SUMA(Ventas!E2:E250)` para detectar en cero segundos si apareció un producto nuevo o un vendedor escrito con un espacio de más.",
        "También te recomendamos probar variaciones de los criterios: filtra por vendedores que contengan una palabra parcial usando comodines (`\"*Camila*\"`), suma únicamente operaciones sobre un ticket mínimo (`\">=150000\"`) y compara el tiempo que te toma responder tres preguntas comerciales distintas frente a hacerlo con filtros manuales.",
      ],
    },
  ],
  erroresComunes: [
    {
      error: "Poner el rango suma al final dentro de SUMAR.SI.CONJUNTO",
      causa: "Confundir el orden de argumentos de SUMAR.SI con SUMAR.SI.CONJUNTO.",
      solucion: "En SUMAR.SI.CONJUNTO el rango a sumar siempre es el primer argumento.",
    },
    {
      error: "Comparar fechas almacenadas como texto",
      causa: "Archivos exportados desde ERP donde la fecha viene alineada a la izquierda como cadena de texto.",
      solucion: "Convierte la columna a fecha real usando Texto en Columnas o Power Query antes de aplicar >= y <=.",
    },
    {
      error: "Rangos de distinto tamaño entre criterios y suma",
      causa: "Seleccionar E2:E250 para sumar pero B2:B240 para el vendedor devuelve #¡VALOR!.",
      solucion: "Usa tablas estructuradas (Ctrl + T) o verifica que todas las filas iniciales y finales coincidan exactamente.",
    },
  ],
  plantilla: {
    titulo: "Dataset de ventas para practicar SUMAR.SI y SUMAR.SI.CONJUNTO",
    descripcion:
      "Descarga el archivo CSV compatible con Excel con registros de ventas por fecha, vendedor, producto, unidades y monto neto.",
  },
  plantillaArchivo: {
    ...PLANTILLAS_GUIAS.sumarSiConjuntoVentas,
    etiquetaTipo: "Ejercicio CSV / Excel",
    etiquetaBoton: "Descargar ejercicio gratis",
  },
  faqs: [
    {
      q: "¿Cuántas condiciones soporta SUMAR.SI.CONJUNTO en Excel?",
      a: "Soporta hasta 127 pares de rango y criterio en una sola fórmula.",
    },
    {
      q: "¿Cómo sumo entre dos fechas en SUMAR.SI.CONJUNTO?",
      a: "Repite el rango de fechas dos veces: una con \">=\"&FechaInicio y otra con \"<=\"&FechaFin.",
    },
    {
      q: "¿SUMAR.SI.CONJUNTO funciona si el criterio es una palabra parcial?",
      a: "Sí. Puedes usar comodines como \"*Norte*\" para sumar cualquier celda que contenga esa palabra.",
    },
    {
      q: "¿Cuándo conviene usar una tabla dinámica en lugar de SUMAR.SI.CONJUNTO?",
      a: "Cuando necesitas explorar nuevas combinaciones de filas y columnas rápidamente sin escribir fórmulas ni preocuparte por productos nuevos que aparecen en la base.",
    },
  ],
  relacionadas: [
    "formulas-de-excel-mas-usadas",
    "tabla-dinamica-en-excel",
    "control-de-ventas-en-excel",
  ],
  enlacesExternos: [
    {
      label: "Referencia oficial función SUMAR.SI.CONJUNTO (Microsoft)",
      url: "https://learn.microsoft.com/es-es/office/vba/excel/concepts/cells-and-ranges/worksheet-functions",
      fuente: "Microsoft Learn",
    },
  ],
  enlacesInternosExtra: [
    { label: "Fórmulas de Excel más usadas", href: "/guias/formulas-de-excel-mas-usadas" },
    { label: "Tabla dinámica en Excel paso a paso", href: "/guias/tabla-dinamica-en-excel" },
    { label: "Curso de Excel en vivo", href: "/cursos/excel" },
  ],
};

export default guia;
