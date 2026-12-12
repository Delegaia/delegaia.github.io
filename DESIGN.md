# DESIGN.md · delegaia.es

Sistema de diseño de la web de Delegaia, **consultora de crecimiento para pymes** (decisión del 12-dic-2026).
Punto de partida: el tema oscuro «horizonte» de `assets/style.css`. Los valores viven como variables CSS en `:root`;
las páginas usan los nombres, nunca valores sueltos.

**Dirección:** oscuro, sobrio y de consultora. Menos «startup de IA» (planeta brillante, panel con datos inventados,
titulares con degradado) y más **pruebas reales**: capturas de trabajos de verdad, en marcos sencillos y con su etiqueta.
El turquesa se reserva para acciones y datos; casi todo lo demás es blanco, gris y línea fina.

## Color

| Variable | Valor | Uso |
|---|---|---|
| `--bg` | `#05070d` | Fondo de página |
| `--bg2` | `#090c15` | Bandas alternas, marcos de capturas, formulario |
| `--card` | `#0c1019` | Tarjetas |
| `--card2` | `#10151f` | Tarjeta elevada, botón flotante |
| `--line` | `rgba(255,255,255,.07)` | Bordes y separadores |
| `--line2` | `rgba(255,255,255,.12)` | Bordes de botones secundarios, campos, foco suave |
| `--fg` | `#eef1f6` | Texto principal y titulares (17,8:1) |
| `--mute` | `#8c94a8` | Texto secundario y párrafos (6,6:1) |
| `--dim` | `#747c91` | Notas, etiquetas pequeñas (4,6:1; antes `#5b6377`, que no llegaba a 4,5:1) |
| `--acc` | `#2dd4bf` | **Primario:** botones, enlaces, cifras destacadas, iconos |
| `--acc-hi` | `#5eead4` | Hover del primario |
| `--acc-ink` | `#04201c` | Texto sobre el primario (9,2:1) |
| `--warn` | `#f59e0b` | Avisos (formulario sin enviar) |
| `--err` | `#f87171` | Errores |

Sin segundo color de acento. Sin degradados de color en titulares: los titulares son `--fg` sólido.
Solo se permite un halo turquesa muy suave detrás del bloque del formulario y del hero.

## Tipografía

Una familia: **Inter** (autoalojada, `assets/fonts/inter.woff2`, pesos 100-900).

| Paso | Tamaño | Interlineado | Peso | Uso |
|---|---|---|---|---|
| display | `clamp(40px, 6.2vw, 76px)` | 1.02 | 600 | H1 de portada |
| h2 | `clamp(32px, 4.4vw, 50px)` | 1.06 | 600 | Titular de sección |
| h3-lg | `26px` | 1.15 | 600 | Título de línea de servicio / caso |
| h3 | `19px` | 1.25 | 600 | Título de tarjeta |
| lead | `clamp(17px, 1.7vw, 19px)` | 1.6 | 400 | Entradilla |
| body | `16px` | 1.6 | 400 | Texto |
| small | `14px` | 1.55 | 400-500 | Listas, enlaces de tarjeta |
| micro | `12px` | 1.4 | 600, mayúsculas, +.16em | Antetítulos y etiquetas |

Tracking de titulares `-.035em`. Líneas de texto entre 55 y 70 caracteres (`max-width: 58ch`).
Cifras con `font-variant-numeric: tabular-nums`.

## Espaciado y medidas

Escala de 8: `4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 120`.
Secciones: `120px` arriba y abajo en escritorio, `80px` en móvil. Ancho de contenido `--max: 1160px`, margen lateral `20px`.
Separación entre tarjetas: `16px`. Del titular de sección al contenido: `48px`.

## Forma y profundidad

Radios: `--r-s: 10px` (campos, chips) · `--r: 18px` (tarjetas) · `--r-l: 24px` (marcos de captura, bloque del formulario) · `99px` (botones y píldoras).
Sombras: solo una, `--shadow-frame: 0 30px 80px rgba(0,0,0,.55)`, para las capturas reales. Las tarjetas no llevan sombra: se separan con borde.

## Componentes

- **Botón primario** (`.btn.btn-p`): fondo `--acc`, texto `--acc-ink`, píldora, 12×22 px, 15 px/600. Hover `--acc-hi`. Foco: anillo 3 px `rgba(acc,.45)`. Deshabilitado: opacidad .5, sin cursor.
- **Botón secundario** (`.btn.btn-s`): transparente, borde `--line2`, texto `--fg`. Hover: borde más claro.
- **Enlace discreto** (`.ask`): texto `--fg` 14 px/600 con flecha `→` turquesa que se desplaza en hover.
- **Enlaces en texto:** `--acc`, sin subrayado; subrayado en hover.
- **Campos:** fondo `rgba(255,255,255,.03)`, borde `--line2`, radio `--r-s`, foco con borde turquesa y halo de 4 px.
- **Tarjeta** (`.card`): `--card`, borde `--line`, radio `--r`, 26 px de relleno. Foco de luz que sigue al ratón, muy sutil.
- **Marco de captura** (`.frame`): barra de navegador con 3 puntos y URL real, imagen dentro, radio `--r-l`, `--shadow-frame`.
- **Etiqueta** (`.chip`): micro, borde `--line2`, píldora. Variante `.chip-acc` para la línea de servicio.
- **Navegación:** fija, transparente arriba y con fondo desenfocado al bajar. Enlaces a las 3 líneas + Ejemplos + Lo que hacemos + botón «Diagnóstico gratis».
- **Pie:** logo, contacto, legal y la palabra «delegaia» gigante apagada.
- **Botones flotantes:** WhatsApp (abajo a la derecha) y «Pregunta a nuestra IA» (`assets/chat.js`). Cualquier elemento con `data-chat` abre el chat.

## Imágenes e iconos

- **Iconos:** SVG de línea propios, trazo 1.7, esquinas redondeadas, color `--acc`. **Nunca emojis** en la interfaz.
- **Imágenes:** solo trabajos reales (web de la Dra. Seoane con su permiso, imágenes de nuestros posts, el chat de esta web),
  dentro de `.frame` y con un pie que diga qué es. Nada de datos de ejemplo presentados como reales.
  Si una imagen es ilustrativa, se marca «Imagen ilustrativa».
- Formatos: WebP, ancho máximo 1280 px, `loading="lazy"` salvo en el hero.

## Movimiento

Aparición suave al hacer scroll (`.rv`), 0,8 s. Nada en bucle infinito salvo el carrusel de herramientas.
Con `prefers-reduced-motion` todo queda quieto y visible.
