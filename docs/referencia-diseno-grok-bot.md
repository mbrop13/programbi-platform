# Referencia de diseño: grok.com/product/bot

Análisis hecho el 2026-12-11 en el navegador (1440×900 y 375×812), con valores leídos del CSS calculado de la página. Sirve de guía para las mejoras de diseño de ProgramBI.

## 1. La idea central

La página **muestra el producto en vez de describirlo**. Casi cada bloque es una interfaz falsa pero creíble (chat, tabla, panel de aprobación, teléfono) con datos concretos: nombres de empresas, montos, horas. El texto es corto y el visual carga el argumento.

Tres reglas que se repiten en todo:

1. **Un solo acento: el blanco.** Fondo casi negro cálido, texto blanco y grises. El color vive solo en las mascotas y en pequeños indicadores de estado.
2. **Jerarquía por tamaño y opacidad, no por peso.** Los titulares usan peso 525 (medio), nunca negrita.
3. **Ritmo fijo.** Mismo ancho de contenedor, mismo margen entre secciones, mismo encabezado de sección en toda la página.

## 2. Tokens

### Color (modo oscuro, tonos cálidos)

| Rol | Valor | Nota |
|---|---|---|
| Fondo página | `#131211` | negro con un toque marrón, no `#000` |
| Superficie tarjeta | `#181716` | apenas 1 paso sobre el fondo |
| Superficie elevada | `#1d1c1b` / `#201f1d` | paneles dentro de tarjetas |
| Borde | `rgba(255,255,255,.08)` (`#ffffff14`) | bordes translúcidos, nunca grises sólidos |
| Borde de control | `rgba(255,255,255,.14)` | botones secundarios (como sombra `inset`) |
| Texto principal | `#fcfcfc` | |
| Texto cuerpo en tarjeta | blanco al 75 % | |
| Texto secundario | `#9e9e9e` | lede, subtítulos, eyebrow |
| Texto terciario | `#858585` / `#636363` | metadatos |
| Éxito | `#00c972` | solo en pastillas de estado |
| Mascotas | marrón, rojo, naranja, ámbar, verde, teal, azul, violeta, rosa | saturados, únicos con color fuerte |

El header es `rgba(19,18,17,.92)` con `backdrop-filter: blur(12px)`, 57 px de alto.

### Tipografía

Una sola familia sans variable (propia, `xVf`), pesos 200–800. Valores en escritorio → móvil:

| Elemento | Tamaño | Peso | Interlineado | Tracking |
|---|---|---|---|---|
| H1 hero | 68 px → 44 px | 525 | 1.02 | −1 % (−0.68 px) |
| H2 sección grande | 52 px → 28 px | 525 | 1.05 | −1 % |
| H2 sección estándar | 34 px | 525 | 1.15 | −1 % |
| H3 tarjeta | 24 px | 500 | 1.15 | −0.12 px |
| Lede hero | 18 px / 30 px | 400 | | gris; las primeras palabras en blanco peso 500 |
| Cuerpo tarjeta | 14.5 px / 21.75 px | 400 | | blanco 75 % |
| Subtítulo sección | 13 px / 20 px | 400 | | gris |
| Eyebrow sección | 13 px | 500 | | gris, sin mayúsculas |
| Etiqueta de producto | 13 px | 500 | | MAYÚSCULAS, +0.26 px, blanco |
| Nav y botones | 14 px | 550 | | −0.2 px |

Clave: **titulares muy grandes + cuerpo pequeño**. El contraste de escala hace el trabajo; no hay negritas pesadas.

### Forma y espacio

- Contenedor: `max-width: 1200px`, padding lateral 32 px (contenido útil 1136 px).
- Hero: 128 px de aire arriba.
- Entre secciones: ~128 px.
- Grillas de tarjetas: 2 o 3 columnas, `gap: 24px`; en móvil una columna.
- Tarjeta: `border-radius: 28px`, `padding: 28px`, fondo `#181716`, **sin borde ni sombra**.
- Paneles internos (mockups): radio ~12–16 px, borde translúcido.
- Botones: píldora completa, 14 px peso 550, padding 0 16 px, alto ~36 px.
  - Primario: fondo blanco, texto `#201f1d`.
  - Secundario: transparente con anillo `inset 0 0 0 1px rgba(255,255,255,.12)`.

## 3. Componentes y patrones

### Header
Logo a la izquierda, 5 enlaces centrados, a la derecha un enlace de texto ("Contact Sales", blanco al 60 %) y un botón píldora. Translúcido con blur. El enlace activo va en blanco y el resto en gris.

### Hero
- Línea de etiqueta: `GROK BOT` en mayúsculas + divisor vertical fino + frase en gris.
- H1 de dos líneas a la izquierda; a la derecha, alineado a la base, un lede en gris cuya primera frase está en blanco.
- Dos botones píldora (primario blanco + secundario con anillo).
- Debajo, **un mockup grande del producto** a todo el ancho del contenedor (ventana con semáforos macOS, barra lateral, chat con mensajes, menciones en azul, tarjeta de "necesita tu OK"). Los mensajes aparecen animados.

### Encabezado de sección (se repite 6 veces)
```
──────────────────────────────  ← línea 1px color borde, con los primeros 8px en blanco
What a Bot can do              ← eyebrow 13px gris
Everything you'd want…         ← H2 34px
Give each Bot its own job…     ← subtítulo 13px gris, 2 líneas máx.
```
El detalle de la línea con un tramo blanco de 8 px a la izquierda es la firma visual de la página: marca el inicio de cada sección sin ruido.

### Fila de mascotas
Nueve personajes de colores (formas blandas con ojos) en fila ondulada. Son lo único con color saturado y dan personalidad sin ensuciar la paleta.

### Video
Tarjeta de radio 28 px a todo el ancho con botón píldora "Watch the film" al centro.

### Tarjetas de capacidad (grilla 2×3)
Título + 1–2 líneas de texto arriba; abajo un mini‑mockup vivo (lista de clientes, login de Zendesk, gráfico de barras grabándose, videollamada, canal de Slack, "Thinking…"). El mockup se recorta por el borde inferior de la tarjeta, lo que da sensación de ventana a algo más grande.

### Casos de uso "Antes / Después"
Tarjeta ancha: a la izquierda ícono + área ("Support"), H3, descripción y dos columnas **Antes** (gris) / **Después** (blanco, más grande: "94% of tickets solved without a human"). A la derecha, un panel de datos que se sale por el borde derecho de la tarjeta, con una tarjeta flotante encima.

### Catálogo (Jobs)
Grilla de tarjetas con nombre, mascota a la derecha, descripción y un panel de ejemplo con datos; abajo una pastilla de resultado ("9 receipts filed · 1 owner nudged"). Al costado, un **teléfono fijo (sticky)** que muestra la conversación mientras se scrollea.

### Seguridad
Tres tarjetas en fila, cada una con un panel de evidencia (lista de máquinas, sesiones sin contraseña, acciones que requieren aprobación) y una pastilla al pie.

### Banda de precio
Una sola línea entre dos divisores: texto a la izquierda, botón "See pricing" a la derecha. Mínima.

### CTA final y footer
H2 52 px a la izquierda, dos botones a la derecha, subtítulo gris. Footer en 5 columnas de enlaces 13.5 px gris `#9e9e9e`, bloque de marca a la izquierda con dos botones, y una barra legal fina abajo.

## 4. Movimiento

- Entradas al hacer scroll: las secciones aparecen (opacidad) cuando entran en pantalla.
- Curvas suaves de desaceleración: `cubic-bezier(0.22, 1, 0.36, 1)` para entradas (0.36–1 s), `cubic-bezier(0.2, 0.9, 0.3, 1.15)` para un pequeño rebote al aparecer elementos (0.42 s).
- Los mockups "se juegan solos": mensajes que llegan, dígitos que cambian (`digit-in` 0.22 s), checks que se marcan, spinner de 2.4 s.
- Hover y estados: 0.12–0.2 s, solo color/fondo.

Nada de parallax ni efectos llamativos; todo el movimiento está al servicio de que el producto parezca vivo.

## 5. Móvil

- H1 44 px, H2 28 px; tarjetas en una columna con el mismo radio de 28 px.
- Header reducido a logo + botón "Download" + hamburguesa.
- Los mockups se mantienen (no se sustituyen por imágenes) y se recortan dentro de la tarjeta.

## 6. Comparación rápida con ProgramBI (home actual)

| Aspecto | Grok Bot | ProgramBI hoy |
|---|---|---|
| Tema | Oscuro cálido `#131211` | Claro `#f7f7f8`, tinta `#111214` |
| Familia | Sans variable, peso 525 en titulares | Geist, peso 700 en titulares |
| H1 | 68 px, tracking −1 % | 56 px, tracking −3 % |
| Escala de H2 | 52 (apertura/cierre) y 34 (resto) | 48 / 36 / 30 mezclados |
| Acento | Blanco; color solo en mascotas | Negro + azul, verde de WhatsApp, amarillo |
| Tarjetas | Radio 28 px, sin borde ni sombra | Radios 10–26 px, bordes y sombras |
| Encabezado de sección | Patrón único (línea + eyebrow + H2 + sub) | Varía por sección |
| Mockup de producto | Varios, animados, en casi todas las secciones | Uno (dashboard del hero), bien logrado |
| Prueba con números | "Antes / Después" por caso | Cifras sueltas (+5.000, 15, 100 %) |

Lo que ya tenemos a favor: el dashboard del hero sigue la misma filosofía (producto real con datos concretos) y la tipografía Geist es de la misma familia estética. El salto está en **unificar la escala tipográfica, bajar el peso de los titulares, un patrón único de encabezado de sección, tarjetas más grandes y limpias, y llevar mockups de datos a más secciones**.

## 7. Qué tomar y qué no

Tomar:
- Escala tipográfica y pesos medios.
- Encabezado de sección con la línea de 8 px.
- Tarjetas de radio grande sin borde, con un mini‑mockup que se recorta.
- Bloques "Antes / Después" con el número en grande.
- Botones píldora primario/secundario.
- Animaciones de entrada con las curvas indicadas.

No copiar:
- Marca, mascotas, textos ni ilustraciones de Grok/xAI.
- El modo oscuro de forma automática: es una decisión de marca. Los mismos principios funcionan en claro (fondo `#f7f7f8`, tarjeta `#ffffff` o `#efeff1`, bordes `rgba(17,24,39,.08)`).
