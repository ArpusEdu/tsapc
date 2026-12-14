# Dirección artística del rediseño del cuaderno

Fase 1 del encargo `docs/enfoque/rediseno-cuaderno.md` (documento fundamental). Aquí solo se decide: no se implementa nada. Manda sobre `docs/corte/DESIGN.md` en lo que toca al interior de los repasos; `docs/enfoque/marca.md` sigue mandando en el logo, la voz y la navegación de la app.

Alcance: 8 asignaturas y 23 unidades o temas (las que están hoy en `app/datos.js`). Digitalización y Sostenibilidad aún no tienen unidades: reciben su dirección de asignatura y la regla para las unidades que lleguen.

**Cómo se han hecho las paletas.** Cada color se ha calculado en OKLCH a partir de una intención (tono y croma salidos del contenido) y se ha ajustado su luminosidad hasta cumplir el contraste, medido con la fórmula de WCAG 2.x contra los fondos reales de los dos temas:

- Papel: hoja `#fbf8f1`, segunda capa `#f3eee4` y la lámina propia de la unidad.
- Noche: hoja `#14132a`, segunda capa `#1c1a38` y la lámina propia de la unidad en noche.
- Umbrales: texto de color ≥ 5,0:1 («tinta media») o ≥ 8,5:1 («tinta profunda»); colores gráficos (trazos, rellenos de ilustración, marcas) ≥ 3,3:1, por encima del 3:1 de WCAG 1.4.11. La tinta común (`#1b1840` / `#f4ede2`) sobre todas las láminas da entre 14,2 y 15,3:1.
- Las cifras de contraste de este documento son el mínimo frente a todos esos fondos. Si un valor cambia, se vuelve a medir (ver apartado 7).

---

## 1. Sistema común del cuaderno

### 1.1. Qué se conserva (familiaridad y navegación)

Se queda tal cual, porque funciona y la persona ya lo conoce:

| Pieza | Dónde vive | Por qué no cambia |
|---|---|---|
| Temas papel y noche, tokens `--c-*` | `assets/corte/tokens.css` | Toda la app depende de ellos; la identidad de unidad se apoya encima, no los sustituye |
| Cabecera: volver, logo, `.ruta`, portaobjetos | `scripts/repaso.mjs`, `componentes.css` | Es la navegación común. El portaobjetos sigue siendo la única cabecera de unidad en toda la app |
| Anillo de color de la asignatura en la app (`--bio-base`…) | `tokens.css`, `marca.md` | Es el color de navegación aprobado (salas 3D, pegatinas, Agenda). No se toca en esta fase; ver 1.6 |
| Barra de herramientas del repaso: índice, modo, buscador, filtros, progreso, «Tapar», tarjetas, plan, temporizador, lupa | plantilla y `assets/repaso.js` | Son funciones; el rediseño solo cambia su piel |
| Niveles `lv` y sus marcas no cromáticas (rombo, círculo, anillo) | `repaso-enfoque.css` | El nivel se lee por forma y texto; el color solo refuerza |
| «Lo domino», `data-n`, `.prof-t`, `.qt`, `.defs`, `.fd` | `html-a-contenido.mjs` | Los leen las pruebas, las tarjetas, el banco de preguntas y «Tapar». No se renombran |
| «Para saber más» e «Indicación de la profe» | `repaso.mjs` | Mismo sitio y misma etiqueta |
| Secciones finales: preguntas llave, trampas, números, chequeo, imprescindible, glosario | `pintaSeccion` | Se rediseñan, no se quitan |

### 1.2. Lógica pedagógica del color (igual en todo el cuaderno)

Las tonalidades de las unidades cambian; **el significado de los papeles funcionales no cambia nunca** y nunca va solo en el color. Estos papeles usan los tokens comunes, no la paleta de la unidad, para que la persona los reconozca en cualquier asignatura:

| Papel | Qué marca | Color (papel / noche) | Señal no cromática obligatoria |
|---|---|---|---|
| Concepto clave | Concepto `lv1`, lo de la profe que es imprescindible | `--c-eosina` `#8f1d47` / `#f6a3bf` | Rombo, etiqueta «Imprescindible», número del concepto en Fraunces grande |
| Término | Definiciones (`.defs`), palabras de la lupa | `--c-tinta` sobre `--c-hoja-2`; el término, en la tinta de la unidad | Versalitas con tracking 0,04em, raya fina debajo, «Definición» en la etiqueta |
| Advertencia | Trampas, errores frecuentes, «no confundas» | `--c-aviso` `#7a4f00` / `#ffd166` | Icono `i-alerta`, etiqueta «Atención», borde superior doble |
| Aplicación | Casos prácticos, «En tu puesto de trabajo», «Entiéndelo» con ejemplo | `--c-ok` `#0d6b4c` / `#86e4c3` | Icono propio (`i-aplicacion`, nuevo en el sprite), etiqueta «Aplicación» o «Caso» |
| Resumen | «Lo imprescindible», tablas resumen, chequeo final | `--c-relleno` (hematoxilina de día, lámpara de noche) con `--c-sobre-tinta` | Bloque invertido, título «Resumen», sin icono |

La paleta de la unidad se reserva para identidad: portada, encabezados, separadores, ilustraciones, llamadas numeradas, subrayado de términos y detalles. Así una unidad puede ser roja o verde sin que se confunda con «advertencia» o «aplicación».

### 1.3. Componentes comunes que evolucionan

Mismas piezas, nueva factura (todas parametrizadas por las variables de 1.5):

- **Portada de unidad.** El portaobjetos actual crece a portada: etiqueta esmerilada a la izquierda (código y tema, como ahora), y a la derecha el título en Fraunces sobre la lámina de la unidad, con una ilustración-emblema propia (ver cada unidad) y la línea de diapositivas totales. En móvil la ilustración va debajo del título, nunca por encima: lo primero que se lee es el nombre del tema.
- **Encabezado de repaso** (hoy «BLOQUE N»). Pasa a: `Repaso 04 · Diapositivas 12–15` en Atkinson Hyperlegible Mono, título del bloque en Fraunces, y un separador propio de la unidad (ver cada unidad). El texto «BLOQUE N» se mantiene en el HTML escondido con `hidden`, como los emojis, porque lo leen los scripts.
- **Concepto.** Número grande en la tinta de la unidad, título en Fraunces, referencia de diapositiva visible al lado del título (no debajo, en gris). Las cajas se aligeran: sin bordes en las cuatro caras; filete superior y etiqueta.
- **Lámina (figura).** Nuevo componente `.lamina`: la ilustración SVG en línea sobre `--u-lamina`, con su número («Lámina 4.2»), su leyenda numerada y su referencia de diapositiva. Sustituye a `.fig` con `<img>`.
- **Llamada numerada.** Círculo de 22 px (24 en escritorio) con trazo de 1,5 px en `--u-tinta` y número en Atkinson Mono; el mismo número aparece en la leyenda (`<ol>`). Ver 5.3.
- **Separadores.** Cada unidad tiene uno (un motivo SVG de 24 px de alto: una banda de gel, una escala graduada, un trazo de ECG…). Sustituyen a la línea gris entre bloques.
- **Espacio de apuntes.** Se conserva el que hay (la casilla «Lo domino» y la nota de la tarjeta); el rediseño reserva además un margen en escritorio (≥ 1100 px) para las leyendas de las láminas, nunca para quitarle sitio al texto.

### 1.4. Tipografía

| Uso | Familia | Decisión |
|---|---|---|
| Títulos, portadas, números de concepto | **Fraunces** (OFL), variable | **Se mantiene.** Es la letra del logotipo; cambiarla rompería la marca aprobada. Lo que cambia es cómo se usa: en lugar de un único ajuste (`SOFT 100`), cada asignatura tiene su voz con los ejes de la fuente (ver 2). Así hay variedad sin añadir familias ni peso |
| Texto de lectura | **Atkinson Hyperlegible Next** (OFL, Braille Institute, 2025), variable 200–800 | **Sustituye a Atkinson Hyperlegible.** Misma razón de ser (legibilidad para lectura en el móvil, letras que no se confunden: I/l/1, 0/O), mismas proporciones, y añade pesos intermedios (500 y 600) que hoy faltan: la jerarquía de etiquetas, términos y leyendas ya no depende solo de 400 contra 700 |
| Cifras, referencias de diapositiva, cotas de las ilustraciones | **Atkinson Hyperlegible Mono** (OFL) | Se mantiene. Ahora también para «Repaso NN · Diapositivas X–Y» y para los números de las llamadas |
| Letra a mano | **Caveat** (OFL) | Se mantiene, solo para notas cortas. Nunca en etiquetas de ilustración |

- Por qué no otra serif (Newsreader, Literata, Source Serif 4): todas son OFL y buenas, pero añadirían 60–100 KB y una segunda voz de título que competiría con el logotipo. La variedad que pide el encargo se consigue con composición, ilustración, color y ejes, no con familias.
- **Ejes de Fraunces.** Antes de usarlos hay que comprobar qué ejes conserva el subconjunto `fraunces-var.woff2` (tabla `fvar`). Si faltan `opsz`, `SOFT` o `WONK`, se vuelve a subconjuntar desde el archivo original OFL de Fraunces, con el mismo rango latino. Presupuesto total de letra: ≤ 260 KB (hoy 226 KB).
- **Atkinson Hyperlegible Next** se descarga una vez del repositorio oficial del Braille Institute, se subconjunta al mismo `unicode-range` y se guarda en `assets/corte/fuentes/` con su `OFL.txt`. Nada se carga de fuera (CSP `font-src 'self'`). El respaldo con métricas ajustadas se recalcula.
- Las etiquetas de las ilustraciones usan Atkinson Hyperlegible Next 600, a un mínimo de 12 px en pantalla de 360 px. Por eso las ilustraciones van en línea (heredan la fuente de la página) y nunca como `<img>`.

### 1.5. Cómo se parametriza la identidad

Tres capas, sin compilación:

1. **Cuaderno** (común): `assets/corte/tokens.css` + un archivo nuevo `assets/cuaderno.css` con los componentes de 1.3, escritos solo con variables `--u-*` y `--a-*`.
2. **Asignatura**: `assets/cuaderno/asignaturas.css` con un bloque por `[data-subject]` que define `--a-firma`, `--a-motivo`, `--a-lamina` (papel y noche con `light-dark()` y su respaldo, como en `tokens.css`), la voz tipográfica (`--a-titulo-ajustes: "opsz" 72, "SOFT" 0, "WONK" 0` y el peso) y su motivo SVG en `assets/cuaderno/motivos.svg`.
3. **Unidad**: un archivo `<u>/repaso/identidad.json`, escrito a mano:

```json
{
  "paleta": {
    "tinta":  ["#066d90", "#3398c2"],
    "acento": ["#4e82e5", "#3a6cce"],
    "contra": ["#e5554c", "#ca3c36"],
    "lamina": ["#e9f6fc", "#0d2129"],
    "extra":  { "A": ["#3b9844", "#1f812d"] }
  },
  "composicion": "molecular",
  "separador": "doble-helice",
  "emblema": "ilus/portada.svg",
  "voz": { "titulo": "\"opsz\" 96, \"SOFT\" 0", "peso": 560 }
}
```

`repaso.mjs` lo lee y escribe en la página un `<style>` en línea (la CSP ya permite `style-src 'unsafe-inline'`) con `body[data-unit="bio3"]{--u-tinta:light-dark(#066d90,#3398c2);…}` y su respaldo con selectores para Safari antiguo, y pone `data-composicion` en `<main>`. No hay petición nueva: la página sigue funcionando sin conexión con lo que ya guarda el service worker.

Variables de unidad: `--u-tinta` (texto de color y llamadas), `--u-acento` y `--u-contra` (gráficos), `--u-lamina` (fondo de portada y de láminas), `--u-x-*` (extras de la ilustración, por ejemplo las cuatro bases). Reglas: `--u-acento` y `--u-contra` nunca son color de texto; el texto sobre `--u-lamina` es `--c-tinta` o `--u-tinta`.

### 1.6. El anillo de navegación y la paleta editorial

La marca aprobada dice que cada asignatura conserva su color de navegación (`--bio-base` violeta, `--fisio-base` coral…). El encargo dice que no hay colores preestablecidos. Se resuelven así:

- **Dentro del cuaderno** (portada, repasos, láminas) mandan las paletas nuevas de este documento.
- **En la navegación de la app** (salas, tarjetas de unidad, Agenda, pegatinas, franja de la etiqueta del portaobjetos) se queda el anillo actual hasta que el usuario decida. Es la única pieza que une la app con el cuaderno y cambiarla toca la marca aprobada.
- Propuesta para decidir más adelante (no se aplica ahora): pasar el anillo de navegación a la firma de cada asignatura (apartado 2). Requiere el visto bueno del usuario porque cambia `marca.md`.

### 1.7. Composiciones editoriales disponibles

No hay una plantilla: hay un repertorio, y cada unidad elige la que pide su contenido (`identidad.json → composicion`) y cada repaso puede cambiarla (`bloque.composicion`). Todas son CSS Grid sobre el mismo HTML, así que ninguna cambia el orden de lectura ni lo que leen los scripts.

| Clave | Para qué contenido | Cómo se ve |
|---|---|---|
| `atlas` | Estructuras anatómicas | Lámina grande primero, texto en columna con las llamadas al margen (en móvil, leyenda debajo) |
| `secuencia` | Procedimientos y protocolos paso a paso | Pasos numerados en una banda vertical con una viñeta ilustrada por paso |
| `molecular` | Moléculas y mecanismos | Ilustración ancha, «zoom» de detalle en recuadro, texto a dos alturas |
| `comparativa` | Dos o más cosas que se confunden | Columnas enfrentadas con la misma estructura; las diferencias se marcan con símbolo y palabra |
| `catalogo` | Instrumental, material, tipos | Rejilla de fichas, cada una con su dibujo técnico y su nombre |
| `esquema` | Clasificaciones, organizaciones, normativa | Árbol o mapa, con el texto de cada rama debajo |
| `expediente` | Documentos, legislación, formularios | Texto en columna estrecha con anotaciones al margen y «sellos» de referencia |
| `linea` | Procesos en el tiempo (enfermedad, ciclo, tiempos verbales) | Eje horizontal (vertical en móvil) con hitos |
| `matriz` | Tablas de doble entrada, evaluación de riesgos | Tabla diseñada, cabeceras fijas, celdas con texto y símbolo |

En móvil (360–390 px) todas se convierten en una sola columna sin desbordes horizontales; lo que cambia de una a otra es el ritmo, la posición de la lámina y los separadores.

---

## 2. Asignaturas

Cada asignatura tiene: concepto, paleta de colección (firma, motivo, papel de colección), recursos gráficos, portada, voz tipográfica y tono. La firma es el color de la portada de la asignatura, de su colección de unidades y de los filetes de colección; las unidades tienen después su propia paleta (apartado 3).

Proporción de uso en la portada de asignatura: papel de colección 70 %, firma 20 % (título, filetes, código), motivo 10 % (el dibujo de la disciplina).

### 2.1. Biología Molecular (`bio`) — «Bancada molecular»

- **Concepto.** El cuaderno de un laboratorio de biología molecular: geles, escalas de pares de bases, placas de pocillos, fluorocromos. Precisión, escala y medida.
- **Paleta de colección.**

| Papel | Papel | Noche | Contraste (papel / noche) | Uso |
|---|---|---|---|---|
| Firma | `#532e85` | `#c9acff` | 8,66 / 8,63 | Títulos de colección, filetes. Violeta de Giemsa y de fluorocromo (cerca de la hematoxilina: dentro de Bio no se usa la marca como fondo, como ya dice `marca.md`) |
| Motivo | `#07957c` | `#007e68` | 3,37 / 3,34 | El dibujo de la portada: bandas verdes de un gel teñido con un colorante fluorescente |
| Papel de colección | `#f5f1fe` | `#201b2a` | tinta común 15,10 / 14,43 | Fondo de portada |

- **Recursos gráficos.** Carriles de gel como separadores, escala en pb como regla de margen, rejilla de microplaca para índices, numeración en mono como en un cuaderno de bancada.
- **Portada.** Un gel de agarosa en vista cenital: un carril por tema (Tema 2 a Tema 5) con su banda a la altura que le corresponde, y la escala de tamaños como índice.
- **Voz tipográfica.** Fraunces `opsz` alto, `SOFT 0`, peso 560, tracking −0,02em: afilada, de precisión.
- **Tono.** Exacto y medido. Cifras siempre con su unidad.

### 2.2. Laboratorio (`lab`) — «Catálogo técnico»

- **Concepto.** Las láminas de un catálogo de material de laboratorio y de una norma técnica: dibujo lineal, cotas, vistas, pictogramas normalizados.
- **Paleta de colección.**

| Papel | Papel | Noche | Contraste | Uso |
|---|---|---|---|---|
| Firma | `#004c46` | `#79c8be` | 8,56 / 8,52 | Canto verde del vidrio |
| Motivo | `#bc7433` | `#a55f19` | 3,36 / 3,35 | Vidrio topacio |
| Papel de colección | `#e9f7f5` | `#0f2220` | 15,25 / 14,22 | Fondo |

- **Recursos.** Dibujo técnico a trazo de 1,25 px, líneas de cota, escalas graduadas y menisco, cajetín de plano en la portada.
- **Portada.** Una vista ortogonal de un matraz aforado con sus cotas y un cajetín con «Unidad 1 · Unidad 2».
- **Voz.** Fraunces `opsz` medio, `SOFT 0`, peso 500, combinada con mucha mono en cotas y números.
- **Tono.** De manual de procedimiento: imperativo, ordenado, sin adornos.

### 2.3. Fisiopatología (`fisio`) — «Atlas clínico»

- **Concepto.** Un atlas de anatomía y patología clásico: láminas numeradas, cortes, de lo normal a lo patológico.
- **Paleta de colección.**

| Papel | Papel | Noche | Contraste | Uso |
|---|---|---|---|---|
| Firma | `#850e2c` | `#fe9fa6` | 8,66 / 8,55 | Carmín de atlas |
| Motivo | `#448bb9` | `#2c74a1` | 3,33 / 3,30 | Azul de las láminas de anatomía |
| Papel de colección | `#feefef` | `#291919` | 15,03 / 14,48 | Fondo |

- **Recursos.** Numeración de lámina («Lámina 4.3»), pie de figura en cursiva, cortes con plano indicado, par «normal / patológico» como recurso recurrente.
- **Portada.** Una silueta anatómica de línea fina con cinco «ventanas» (célula, tejido, lesión, corazón y riñón, neurona y glándula), una por unidad.
- **Voz.** Fraunces cursiva para los pies de lámina; títulos `opsz` alto, `SOFT 50`, peso 600.
- **Tono.** De atlas: descriptivo, con nombre exacto de cada estructura.

### 2.4. Gestión de Muestras (`gest`) — «Registro y archivo»

- **Concepto.** La trazabilidad: el libro de registro, el expediente, la etiqueta, el sello de entrada. La organización del sistema y del laboratorio como mapa.
- **Paleta de colección.**

| Papel | Papel | Noche | Contraste | Uso |
|---|---|---|---|---|
| Firma | `#2d4933` | `#a3c3a8` | 8,60 / 8,62 | Verde gris del libro de registro |
| Motivo | `#ae7c3f` | `#966626` | 3,31 / 3,33 | Cartón kraft de carpeta |
| Papel de colección | `#eef6ef` | `#172119` | 15,24 / 14,24 | Fondo |

- **Recursos.** Etiquetas con código, sellos circulares con fecha («Registro de entrada»), pestañas de archivador como índice, organigramas.
- **Portada.** Tres carpetas de archivo en perspectiva frontal, cada una con la pestaña de su tema.
- **Voz.** Fraunces `opsz` medio, `SOFT 30`, peso 500 y versalitas en Atkinson para las cabeceras de documento.
- **Tono.** Administrativo y claro: qué documento, quién lo firma, dónde se guarda.

### 2.5. IPE (`ipe`) — «Señal y norma»

- **Concepto.** La prevención y el derecho del trabajo: señalización normalizada, pirámide de normas, documentos laborales. Las señales de seguridad tienen colores fijados por norma: se usan como información, no como decoración.
- **Paleta de colección.**

| Papel | Papel | Noche | Contraste | Uso |
|---|---|---|---|---|
| Firma | `#45423b` | `#bdbab2` | 8,67 / 8,56 | Grafito de la señal y del texto legal |
| Motivo | `#a68003` | `#8b6b05` | 3,32 / 3,32 | Amarillo de advertencia oscurecido para trazos |
| Papel de colección | `#fbf3dd` | `#231e10` | 15,16 / 14,28 | Fondo |
| Amarillo de señal (objeto físico) | `#f5c400` | igual | Negro `#1b1840` encima: 10,21:1 | Solo dentro de una señal dibujada, siempre con contorno negro; nunca como fondo de texto suelto (1,55:1 sobre la hoja) |

- **Recursos.** Triángulos, círculos y rectángulos de la señalización (forma = significado), artículos de ley como notas al margen, casillas de formulario.
- **Portada.** Un panel de señales con un hueco por tema (8 temas), cada uno con su forma geométrica.
- **Voz.** Fraunces `SOFT 0`, peso 650, compacta; números de artículo en mono.
- **Tono.** Normativo y práctico: qué dice la norma y qué haces tú.

### 2.6. Inglés (`ing`) — «Gramática en el tiempo»

- **Concepto.** Una gramática ilustrada: los tiempos verbales como posiciones en una línea temporal.
- **Paleta de colección.**

| Papel | Papel | Noche | Contraste | Uso |
|---|---|---|---|---|
| Firma | `#194082` | `#93bcff` | 8,66 / 8,66 | Azul de cuaderno de idiomas |
| Motivo | `#cc6859` | `#b25143` | 3,34 / 3,31 | Rotulador de corrección |
| Papel de colección | `#eef4fe` | `#171e2a` | 15,19 / 14,38 | Fondo |

- **Recursos.** Línea temporal con «ahora», marcas de aspecto (punto, tramo, arco), fórmulas gramaticales en mono.
- **Portada.** La línea del tiempo con las cuatro marcas de los presentes y la Unit 1 como columna de verbos.
- **Voz.** Fraunces cursiva para los ejemplos en inglés, Atkinson para las explicaciones en español.
- **Tono.** De profesora de idiomas: regla, ejemplo, trampa.

### 2.7. Digitalización (`digi`) — «Pantalla y dato» (sin unidades todavía)

- **Concepto.** Píxel, red y dato: subpíxeles RGB, diagramas de flujo, capas.
- **Paleta de colección.** Firma `#3b434d` / `#b1bcc7` (8,66 / 8,63), gris de pantalla apagada; motivo `#c960aa` / `#b04993` (3,31 / 3,34), magenta de subpíxel; papel `#f0f4f9` / `#171f27` (15,19 / 14,31).
- **Recursos.** Rejilla de píxeles, nodos y conexiones, iconografía de interfaz dibujada a trazo.
- **Portada.** Un mosaico de píxeles que, de cerca, son los temas.
- **Voz.** Fraunces `SOFT 0`, peso 500; mucha mono.
- **Regla para sus unidades.** Al llegar la primera unidad, se hace su ficha del apartado 3 antes de generar el repaso; su paleta no puede repetir la familia de la firma ni la de otra unidad de Digitalización.

### 2.8. Sostenibilidad (`sost`) — «Ciclo y huella» (sin unidades todavía)

- **Concepto.** Ciclos de materia y energía, residuos y huella: diagramas circulares, flujos.
- **Paleta de colección.** Firma `#2f4b01` / `#a2c580` (8,54 / 8,57), verde de hoja; motivo `#c47048` / `#ab5931` (3,31 / 3,32), tierra; papel `#f1f6e4` / `#1c2012` (15,22 / 14,28).
- **Recursos.** Flechas cíclicas, diagramas de Sankey simplificados, pictogramas de residuos.
- **Portada.** Un ciclo cerrado con un sector por tema.
- **Voz.** Fraunces `SOFT 100`, peso 450: la más orgánica de la colección.
- **Regla para sus unidades.** La misma que en Digitalización. La entrega del 14-ene y el examen del 21-ene no cambian nada de esto.

---

## 3. Unidades o temas

Formato de cada ficha: contenido · concepto · paleta (papel / noche, con el contraste mínimo medido) · estilo de ilustración · ilustraciones · composición · diferencia con sus hermanas. Las proporciones son de la superficie de identidad (portada y láminas), no del texto, que sigue siendo tinta común sobre la hoja.

Las listas de ilustraciones dan el concepto (número `cN` de hoy y bloque `BN`) y las diapositivas que cubren. «Sustituye» indica las imágenes actuales que desaparecen de la página; su información pasa a la ilustración o a la leyenda. Antes de dibujar cada una se revisan la imagen original y `docs/fuentes/<u>.txt` (si existe).

Nombre de cada asignatura respetado: Biología dice «Tema», Laboratorio y Fisiopatología «Unidad», Gestión e IPE «Tema», Inglés «Unit».

### 3.1. Biología Molecular

#### bio1 · Tema 2 · Cultivos celulares

- **Contenido.** Qué es un cultivo y con qué se hace, tipos (órganos, explantes, células), primario y secundario, crecimiento y pase, líneas celulares, los procedimientos (disgregación, recuento en cámara de Neubauer, viabilidad, siembra, mantenimiento, pase, congelación), contaminación y aplicaciones.
- **Concepto: «El frasco de cultivo».** El color del medio es un indicador: el rojo fenol vira a fucsia si el medio se alcaliniza y a amarillo si se acidifica (agotamiento o contaminación). La unidad se tiñe de ese rojo fenol, y el azul tripán (el colorante de viabilidad) es su contrapunto.
- **Paleta.**

| Papel | Papel | Noche | Contraste mín. | Uso | Proporción |
|---|---|---|---|---|---|
| Tinta | `#af3679` | `#dd61a2` | 5,01 / 5,03 | Títulos de repaso, números, llamadas | 10 % |
| Acento | `#e84d66` | `#cd3251` | 3,31 / 3,35 | Medio de cultivo, células vivas | 15 % |
| Contra | `#5283e0` | `#3d6cc6` | 3,31 / 3,34 | Azul tripán: células muertas, recuento | 5 % |
| Lámina | `#ffeef5` | `#291820` | tinta común 15,02 / 14,50 | Fondo de portada y láminas | 70 % |

- **Estilo de ilustración.** Dibujo de bancada en perspectiva ligera (frascos, placas, cabina), con vistas al microscopio invertido en círculo. Células en monocapa dibujadas como polígonos con núcleo; las muertas, rellenas de azul **y** con un aspa, para que no dependa del color.
- **Ilustraciones.**
  1. Portada: frasco de cultivo inclinado con la monocapa y el medio.
  2. B1 c2 · Equipos del laboratorio de cultivos (cabina, incubador de CO₂, microscopio invertido, centrífuga, baño) como plano de planta numerado.
  3. B2 c5–7 · Órgano, explante y células disgregadas: tres niveles en una misma lámina.
  4. B4 c9 · Curva de crecimiento sigmoide con sus fases rotuladas (latencia, exponencial, estacionaria, declive).
  5. B4 c10 · Crecimiento en monocapa y en suspensión.
  6. B6 c18–19 · Cámara de Neubauer: rejilla con los cuadrados de recuento y células vivas y teñidas.
  7. B6 c24 · Confluencia: 30 %, 70 % y 100 % de la superficie cubierta.
  8. B6 c25 · Protocolo del pase en 12 pasos: secuencia de viñetas (una por paso).
  9. B6 c26–27 · Congelación y descongelación: curva de temperatura y viales.
  10. B7 c28 · Contaminaciones: medio turbio y amarillo, hifas, levaduras, en vistas al microscopio.
- **Referencias.** Los `fuente` de bio1 son nombres de bloque, no números de diapositiva. El encabezado mostrará «Repaso 06 · Tema 2» sin rango hasta que el usuario dé los números (sin verificar; no se inventan).
- **Composición.** `secuencia` para el bloque 6 (los procedimientos) y `comparativa` para primario/secundario y líneas celulares.
- **Diferencia.** Es la única de Bio en la escala de la célula viva y del gesto de bancada; las otras tres son moleculares o cromosómicas.

#### bio2 · Tema 3 · Citogenética y análisis cromosómico

- **Contenido.** El cromosoma y sus partes, la metafase, clasificación por el centrómero, diploide y haploide, los 7 pasos de la extensión cromosómica, casos prácticos, tinción y bandeo (G, Q, R, NOR, T), nomenclatura ISCN y locus, y el cariotipo resuelto.
- **Concepto: «La lámina de cariotipo».** El violeta del Giemsa (bandas G) y el amarillo verdoso de la quinacrina (bandas Q, fluorescencia). Composición en filas, como un cariotipo ordenado.
- **Paleta.**

| Papel | Papel | Noche | Contraste mín. | Uso | Proporción |
|---|---|---|---|---|---|
| Tinta | `#874ca8` | `#b174d4` | 5,00 / 5,04 | Títulos, números, llamadas | 10 % |
| Acento | `#b46aae` | `#9c5497` | 3,36 / 3,31 | Bandas G, cromosomas | 15 % |
| Contra | `#7b8c03` | `#677602` | 3,37 / 3,34 | Bandas Q (fluorescencia) | 5 % |
| Lámina | `#f7f0fd` | `#221a29` | 15,05 / 14,47 | Fondo | 70 % |

- **Estilo.** Ideogramas: cromosomas esquemáticos a escala relativa correcta, con bandas en gris y violeta (claras y oscuras también por patrón), brazo p arriba y q abajo, centrómero como estrechamiento. Distingue esquema (ideograma) de imagen real (metafase al microscopio, dibujada como tal y rotulada «representación»).
- **Ilustraciones.**
  1. Portada: cariotipo humano ordenado A-G en ideograma.
  2. B1 c2 · Del ADN al cromosoma (diap. 2). Sustituye 1 imagen.
  3. B1 c3 · La mitosis con la metafase destacada (diap. 3). Sustituye 1.
  4. B2 c4 · Partes del cromosoma: cromátidas, centrómero, telómeros, brazos p y q (diap. 4). Sustituye 1.
  5. B3 c5–6 · Metacéntrico, submetacéntrico, acrocéntrico, telocéntrico con la posición del centrómero acotada (diap. 5–6). Sustituye 1.
  6. B5 c11–20 · Los 7 pasos de la extensión cromosómica en secuencia (diap. 8–15), con el detalle del microtúbulo de α- y β-tubulina para el paso 4 (diap. 12). Sustituye 1.
  7. B7 c25 · Brazo, región, banda y subbanda (diap. 19). Sustituye 1.
  8. B7 c26–30 · Comparativa de los 5 bandeos sobre el mismo cromosoma (diap. 20–24). Sustituye 1 (el cariotipo con bandas G, diap. 20, pasa a la portada y a esta lámina).
  9. B8 c32 · Nomenclatura ISCN: lectura de 7q31.2 paso a paso (diap. 25). Sustituye 1.
  10. B9 c34–37 · El ejercicio de la hoja de la profe: cromosomas desordenados → ordenados por grupos → par sexual. Sustituye 3. Los números grises de la hoja se conservan en la nueva lámina.
- **Composición.** `atlas` para la estructura (B1–B4), `secuencia` para B5, `matriz` para la tabla de bandeo.
- **Diferencia.** La única de Bio en escala cromosómica y con lectura en filas; la paleta violeta-lima no comparte familia con bio1 (fucsia y azul).

#### bio3 · Tema 4 · Ácidos nucleicos y enzimas asociadas

- **Contenido.** Nucleótidos, bases y enlace fosfodiéster; propiedades y doble hélice; empaquetamiento (nucleosoma a cromosoma); tipos de ADN; ARN y sus tipos; replicación con sus enzimas; transcripción; maduración del ARN; traducción y código genético; mutaciones.
- **Concepto: «El cromatograma».** El color viene de la secuenciación de Sanger, donde cada base tiene su color (A verde, C azul, G negro, T rojo). La unidad se construye sobre esa convención real, que además ayuda a memorizar.
- **Paleta.**

| Papel | Papel | Noche | Contraste mín. | Uso | Proporción |
|---|---|---|---|---|---|
| Tinta | `#066d90` | `#3398c2` | 5,05 / 5,06 | Títulos, llamadas, esqueleto azúcar-fosfato | 10 % |
| Base A | `#3b9844` | `#1f812d` | 3,31 / 3,34 | Adenina | 5 % |
| Base C | `#4e82e5` | `#3a6cce` | 3,37 / 3,33 | Citosina | 5 % |
| Base G | `#868686` | `#707070` | 3,30 / 3,35 | Guanina (el negro de Sanger, suavizado para que se vea de noche) | 5 % |
| Base T / U | `#e5554c` | `#ca3c36` | 3,32 / 3,32 | Timina; uracilo con el mismo rojo y trama de puntos | 5 % |
| Lámina | `#e9f6fc` | `#0d2129` | 15,23 / 14,26 | Fondo | 70 % |

- Cada base lleva siempre su letra dentro: el color nunca va solo.
- **Estilo.** Ilustración molecular esquemática con geometría correcta: hélice dextrógira, surcos mayor y menor, antiparalelismo 5'→3' marcado con flechas en cada hebra, A=T con 2 puentes y G≡C con 3. Las enzimas son formas simples y coherentes en todas las láminas (la helicasa siempre es el mismo anillo, la polimerasa III siempre la misma pinza), para que se reconozcan de una lámina a otra.
- **Ilustraciones** (sustituye 37 imágenes).
  1. Portada: doble hélice con la escala de pares de bases.
  2. B1 c1 · Funciones del ADN y del ARN (diap. 7). Sustituye 1.
  3. B1 c2–6 · Nucleótido: fosfato + pentosa (C1'–C5' numerados) + base; púricas y pirimidínicas; enlace fosfodiéster 3'–5' (diap. 8–14). Sustituye 3.
  4. B2 c7 · Desnaturalización por temperatura o pH (diap. 21). Sustituye 1.
  5. B2 c10 · Complementariedad con los puentes de hidrógeno contados (diap. 17–19). Sustituye 1.
  6. B3 c12 · La doble hélice con surcos y medidas (diap. 23–24). Sustituye 1.
  7. B3 c14–15 · Del ADN al cromosoma metafásico en 5 escalas: nucleosoma (8 histonas), fibra de 30 nm, solenoide, asas, cromosoma (diap. 27–33). Sustituye 2.
  8. B4 c16–18 · Eucromatina y heterocromatina en el núcleo; cromosoma circular y plásmidos (diap. 34, 38). Sustituye 2.
  9. B5 c20–23 · Estructuras del ARN, ARNt en hoja de trébol con anticodón y brazo aceptor, ribosoma 60S/40S (diap. 40–48). Sustituye 3.
  10. B6 c27 · Horquilla: hebra continua y retardada con fragmentos de Okazaki (diap. 55–57). Sustituye 1.
  11. B7 c28–33 · La burbuja de replicación en cuatro viñetas que se acumulan: helicasa y SSBP; girasa y topoisomerasa; primasa y cebadores; polimerasa III; polimerasa I y ligasa (diap. 59–74). Sustituye 6.
  12. B7 c34 · Acortamiento de telómeros en divisiones sucesivas (diap. 76–77). Sustituye 1.
  13. B8 c35–39 · Transcripción: promotor, cadena molde y codificante, terminador; transcripción y traducción acopladas en procariotas (diap. 78–83). Sustituye 5.
  14. B9 c41–43 · Maduración: CAP-5', cola poli-A, splicing y splicing alternativo (diap. 85–88). Sustituye 3.
  15. B10 c44–46 · Del gen a la proteína; rueda del código genético redibujada con las 64 combinaciones; características del código (diap. 90–94). Sustituye 4 (incluida la de la diap. 90).
  16. B11 c48–51 · Ribosoma con sitios E, P y A; elongación; terminación con factor de liberación (diap. 96–104). Sustituye 3.
  17. B12 c54–55 · Cambio del marco de lectura; mutación silenciosa, de sentido erróneo y sin sentido sobre la misma secuencia (diap. 108–109). Sustituye 2.
- **Composición.** `molecular` (ilustración ancha con recuadro de detalle), `secuencia` en replicación, transcripción y traducción, `matriz` para el código genético.
- **Diferencia.** La más esquemática y de mayor detalle molecular de Bio; la única con un sistema de cuatro colores con letra.

#### bio4 · Tema 5 · Extracción y purificación de ácidos nucleicos

- **Contenido.** Dónde están los ácidos nucleicos, pretratamiento (sangre, cultivos, tejidos frescos, tejidos en parafina, otras muestras), lisis, purificación (solventes orgánicos, precipitación salina, cromatografía de intercambio iónico y de adsorción, esferas magnéticas), automatización, calidad (integridad, pureza A260/A280 y A260/A230, concentración), almacenamiento y trazabilidad.
- **Concepto: «Fases e interfases».** Un protocolo de tubo: fase acuosa, fase orgánica, interfase, sedimento. El óxido de las esferas magnéticas como tinta, el ámbar de la fase orgánica como acento y el cian del ultravioleta (260 nm) como contrapunto de la medida.
- **Paleta.**

| Papel | Papel | Noche | Contraste mín. | Uso | Proporción |
|---|---|---|---|---|---|
| Tinta (profunda) | `#792804` | `#ffa383` | 8,57 / 8,61 | Títulos, números, llamadas | 10 % |
| Acento | `#b97714` | `#9d6304` | 3,31 / 3,36 | Fase orgánica, sedimentos | 15 % |
| Contra | `#06949a` | `#057d82` | 3,31 / 3,39 | UV, espectros, columnas | 5 % |
| Lámina | `#fef1e3` | `#261c11` | 15,11 / 14,37 | Fondo | 70 % |

- **Estilo.** Tubos en corte lateral con las fases a escala, dibujados siempre igual (mismo tubo de 1,5 mL, misma línea de menisco), con flechas de «centrifugar», «añadir», «descartar» como pictogramas propios. Gráficos de absorbancia con ejes rotulados y unidades.
- **Ilustraciones** (no hay imágenes que sustituir; todas son nuevas).
  1. Portada: tubo con fase acuosa, interfase y fase orgánica, y una madeja de ADN precipitado.
  2. B2 · Pretratamiento de sangre: plasma, capa leucocitaria y eritrocitos tras centrifugar; eliminación del sobrenadante (diap. 6–14).
  3. B3 · Homogeneización mecánica y desparafinado de tejidos (diap. 15–23).
  4. B4 · Lisis: membrana y envoltura nuclear rotas por detergente; células con pared (diap. 24–34).
  5. B5 · Fenol-cloroformo paso a paso y precipitación con etanol; comparación con la precipitación salina (diap. 36–49).
  6. B6 · Columna de intercambio iónico y de adsorción a sílice: unión, lavado, elución (diap. 50–64).
  7. B7 · Esferas magnéticas con el imán: unión, lavado, elución (diap. 65–71).
  8. B8 · Gel de integridad (ADN íntegro frente a degradado) y espectro de absorción con 230, 260 y 280 nm marcados; tabla de cocientes de pureza (diap. 73–89).
  9. B9 · Almacenamiento por temperatura y etiqueta de trazabilidad (diap. 91–92).
- **Nota de contenido.** Los 87 conceptos de bio4 tienen hoy `lv:2`; no se tocan (regla de los niveles). Muchos títulos repiten el de la diapositiva («2.1. La solución de lisis» cinco veces): la composición `secuencia` los agrupa visualmente sin cambiarlos.
- **Composición.** `secuencia` en casi toda la unidad; `comparativa` para los métodos de purificación; `matriz` para la calidad.
- **Diferencia.** La única de Bio centrada en el procedimiento con tubos y en la medida (espectros); paleta cálida mineral frente a la fría de bio3.

### 3.2. Laboratorio (Técnicas generales de laboratorio)

#### lab1 · Unidad 1 · Material, limpieza, agua, reactivos, equipos y PNT

- **Contenido.** Materiales (vidrio, plástico, porcelana, metal) y sus tipos, material volumétrico y no volumétrico, pipetas y enrase, limpieza, desinfección y esterilización, los 4 tipos de agua y su purificación, clasificación de reactivos, equipos básicos (balanzas, pHmetro, agitadores, centrífugas, baños y estufas, espectrofotómetro, microscopio, micrótomo), uso eficiente y PNT.
- **Concepto: «El catálogo de vidrio».** Láminas de catálogo técnico: cada pieza en vista frontal, con sus cotas, su capacidad y su tipo de graduación. El verde del canto del vidrio como tinta y el topacio (frascos para reactivos sensibles a la luz) como acento.
- **Paleta.**

| Papel | Papel | Noche | Contraste mín. | Uso | Proporción |
|---|---|---|---|---|---|
| Tinta (profunda) | `#074c31` | `#8ac8a6` | 8,70 / 8,57 | Títulos, cotas, llamadas | 10 % |
| Acento | `#c47212` | `#a65f05` | 3,32 / 3,35 | Topacio, líquidos, menisco | 10 % |
| Contra | `#6f889b` | `#5b7485` | 3,37 / 3,37 | Acero y plástico | 10 % |
| Lámina | `#e8f8f1` | `#12221c` | 15,29 / 14,20 | Fondo | 70 % |

- **Estilo.** Dibujo técnico lineal (trazo 1,25 px), sin sombras, vista frontal y, si hace falta, sección. Escalas graduadas correctas (aforo único en aforado, graduación continua en graduado). El menisco cóncavo con la línea de lectura tangente a su parte baja.
- **Ilustraciones** (sustituye 49 imágenes de material; el catálogo las agrupa en fichas).
  1. Portada: matraz aforado acotado en cajetín.
  2. B1 · Ficha de cada material volumétrico: bureta, probeta, matraz aforado, matraces (base redonda, Erlenmeyer, Kitasato), pipetas aforadas, graduadas, Pasteur, micropipeta y pipeta electrónica (diap. 5–31).
  3. B1 · Enrase: lectura en la parte baja del menisco y error de paralaje (diap. 5–31, «Aforado, graduado y enrase»).
  4. B1 · Ficha del material no volumétrico: tubos, vaso de precipitados, cristalizador, embudos y Büchner, refrigerante y montaje de destilación, vidrio de reloj, frasco lavador, termómetro, cápsula y crisol, espátula, placa Petri, mechero, portaobjetos, asa, trípode, gradilla (diap. 5–31).
  5. B2 · Los tres niveles: limpieza, desinfección, esterilización, con el autoclave en corte (diap. 32–40).
  6. B3 · Los 4 tipos de agua y ósmosis frente a ósmosis inversa con la presión indicada (diap. 42–46).
  7. B4 · Árbol de clasificación de reactivos (diap. 48–56).
  8. B5 · Ficha de cada equipo: granatario y balanza analítica con urna, pHmetro, desecador, agitadores, centrífuga, baño, estufa, espectrofotómetro (esquema del haz), microscopio con sus partes y micrótomo (diap. 58–68).
  9. B7 · Estructura de un PNT como documento con sus apartados (diap. 71–77).
- **Composición.** `catalogo` (rejilla de fichas) para B1 y B5; `esquema` para reactivos y agua; `expediente` para los PNT.
- **Diferencia con lab2.** lab1 es objeto y medida (dibujo técnico, verde y topacio); lab2 es riesgo y norma (pictogramas, azul de obligación).

#### lab2 · Unidad 2 · Seguridad y prevención de riesgos en el laboratorio

- **Contenido.** Medidas de prevención y protección personal (normas, señalización, incendios, EPI), reactivos químicos, radiactivos y biológicos (vías de intoxicación, pictogramas, FDS, almacenamiento), manejo seguro, riesgos de los equipos, gestión de residuos y protocolos ante emergencias y accidentes.
- **Concepto: «El panel de seguridad».** Las señales de obligación son azules (llevar bata, gafas, guantes): el azul de obligación es la tinta. El amarillo de advertencia y el rojo del rombo de los pictogramas CLP/SGA son los acentos; el verde de salvamento marca las salidas y lavaojos. Son colores normalizados: se respetan su forma y su significado.
- **Paleta.**

| Papel | Papel | Noche | Contraste mín. | Uso | Proporción |
|---|---|---|---|---|---|
| Tinta | `#2763ba` | `#508de7` | 5,07 / 5,00 | Títulos, obligación, llamadas | 10 % |
| Acento | `#a68003` | `#8b6b05` | 3,33 / 3,34 | Advertencia (trazos) | 8 % |
| Contra | `#ed4a49` | `#d22d33` | 3,35 / 3,30 | Rombo de peligro CLP, prohibición | 7 % |
| Salvamento | `#1a9951` | `#008040` | 3,33 / 3,30 | Evacuación, lavaojos, ducha | 5 % |
| Amarillo de señal (fijo) | `#f5c400` | igual | negro encima 10,21 | Solo dentro de un triángulo con borde negro | — |
| Lámina | `#f7f4e5` | `#211e13` | 15,21 / 14,33 | Fondo | 70 % |

- **Estilo.** Pictogramas de trazo grueso, geometría de señal (círculo, triángulo, rombo, rectángulo) y figuras humanas sin rasgos, con EPI correctamente colocados. Los 9 pictogramas CLP se redibujan fieles a la norma (rombo con borde rojo, símbolo negro).
- **Ilustraciones** (no hay imágenes que sustituir).
  1. Portada: una persona con bata, gafas y guantes frente a la cabina de bioseguridad.
  2. B1 · Los cinco tipos de señal por forma y color (diap. 2–18).
  3. B1 · EPI: cómo vas al laboratorio, de la cabeza a los pies, con llamadas numeradas (diap. 2–18).
  4. B1 · Clases de extintor y su uso (diap. 2–18).
  5. B2 · Vías de intoxicación: inhalatoria, dérmica, digestiva, parenteral sobre una silueta (diap. 20–30).
  6. B2 · Los pictogramas CLP con su nombre; la etiqueta y los 16 epígrafes de la FDS como documento (diap. 20–30).
  7. B3 · Partículas α, β y γ y qué las detiene (diap. 32–36).
  8. B4 · Centrífuga equilibrada y desequilibrada; cabina de bioseguridad con flujo de aire (diap. 38–45).
  9. B5 · Clasificación de residuos con sus contenedores (diap. 47–54).
  10. B6 · Plano de evacuación tipo; actuación ante pinchazo en secuencia (diap. 56–66).
- **Composición.** `matriz` (señales y pictogramas como tabla de doble entrada), `secuencia` para emergencias, `catalogo` para EPI y residuos.
- **Diferencia con lab1.** Ver arriba; además lab2 usa figura humana y lab1 nunca.

### 3.3. Fisiopatología

#### fisio1 · Unidad 1 · La organización del cuerpo humano

- **Contenido.** Niveles de organización (atómico a organismo), célula eucariota y procariota, matriz extracelular y membrana plasmática, citoplasma y orgánulos, núcleo, fisiología celular (metabolismo, transporte, endocitosis, uniones) y reproducción (ciclo, mitosis, meiosis). Organizada en 6 entregas de apuntes.
- **Concepto: «Microscopía electrónica en falso color».** Las micrografías electrónicas son en gris y se colorean para distinguir estructuras. La unidad toma ese gesto: dibujo celular a línea fina, en turquesa, con los orgánulos «coloreados» en coral y malva.
- **Paleta.**

| Papel | Papel | Noche | Contraste mín. | Uso | Proporción |
|---|---|---|---|---|---|
| Tinta | `#027071` | `#399c9b` | 5,10 / 5,03 | Títulos, membranas, llamadas | 10 % |
| Acento | `#d56448` | `#bc4c31` | 3,33 / 3,31 | Mitocondrias, energía, transporte activo | 12 % |
| Contra | `#907bb6` | `#7b66a0` | 3,36 / 3,34 | Núcleo, cromatina | 8 % |
| Lámina | `#e9f7f7` | `#0f2223` | 15,27 / 14,18 | Fondo | 70 % |

- **Estilo.** Corte de célula en sección (no en 3D «de manual escolar»), con proporciones relativas correctas (núcleo mayor que las mitocondrias; ribosomas como puntos). Siempre rotulado «esquema»; nada pretende ser micrografía real.
- **Ilustraciones** (no hay imágenes que sustituir).
  1. Portada: la escala de los 5 niveles, de átomo a organismo, como una serie de aumentos.
  2. Entrega 1 · Célula eucariota frente a procariota.
  3. Entrega 2 · Membrana en mosaico fluido: bicapa, proteínas integrales y periféricas, colesterol, glucocálix.
  4. Entrega 3 · Célula con orgánulos numerados (RE rugoso y liso, Golgi, lisosoma, mitocondria, peroxisoma, citoesqueleto).
  5. Entrega 4 · Núcleo: envoltura, complejo del poro, cromatina, nucléolo.
  6. Entrega 5 · Transporte pasivo y activo; endocitosis y exocitosis; uniones celulares.
  7. Entrega 6 · Ciclo celular como reloj; fases de la mitosis; meiosis I y II con el entrecruzamiento.
- **Referencias.** Sus `fuente` son «Entrega N»: el encabezado dice «Repaso 03 · Entrega 3», sin inventar diapositivas.
- **Composición.** `atlas` para célula y orgánulos, `linea` para el ciclo celular, `comparativa` para mitosis y meiosis.
- **Diferencia.** La única de Fisio a escala celular y la única que no habla aún de enfermedad.

#### fisio2 · Unidad 2 · Tejidos y anatomía

- **Contenido.** Histología: los cuatro tejidos; epitelios de revestimiento y glandular; músculo esquelético, cardíaco y liso; tejido nervioso; conectivo (conjuntivo, adiposo, cartilaginoso, óseo, sanguíneo, hematopoyético, linfático); anatomía: órgano, sistema, aparato, planos y direcciones.
- **Concepto: «Tricrómico de Masson».** Para no copiar la hematoxilina-eosina de la marca, la unidad usa otra tinción real de histología: el tricrómico de Masson con verde luz, que tiñe el colágeno de verde, el citoplasma y el músculo de rojo-fucsia y los núcleos de oscuro.
- **Paleta.**

| Papel | Papel | Noche | Contraste mín. | Uso | Proporción |
|---|---|---|---|---|---|
| Tinta (profunda) | `#134d01` | `#8cc97e` | 8,69 / 8,59 | Títulos, colágeno, llamadas | 10 % |
| Acento | `#dd4f98` | `#c33681` | 3,35 / 3,34 | Citoplasma, músculo | 15 % |
| Contra | `#91827d` | `#7a6b66` | 3,32 / 3,31 | Núcleos | 5 % |
| Lámina | `#fbf0f6` | `#271921` | 15,10 / 14,48 | Fondo | 70 % |

- **Estilo.** Láminas histológicas dibujadas como campo circular de microscopio (con su aumento escrito), junto a un esquema lineal del mismo tejido. Siempre se ve cuál es «campo» (representación de lo real) y cuál es «esquema».
- **Ilustraciones** (sustituye 14 imágenes).
  1. Portada: cuatro campos circulares con los cuatro tejidos.
  2. B1 c4 · Los 4 tejidos (diap. 3). Sustituye 1.
  3. B2 c7 · Epitelios: simple plano, cúbico, cilíndrico, pseudoestratificado, estratificado (diap. 7). Sustituye 1.
  4. B3 c14 · Glándula exocrina: adenómero, conducto, luz (diap. 14). Sustituye 1.
  5. B4 c23–24 · Sarcómero (bandas A, I, línea Z) y envolturas epimisio, perimisio, endomisio (diap. 27–30). Sustituye 2.
  6. B5 c32, c34 · Partes de la neurona; células de la glía (diap. 40–46). Sustituye 2.
  7. B9 c49–54 · Hueso largo: epífisis, diáfisis; osteona; periostio, endostio y fibras de Sharpey; compacto frente a esponjoso (diap. 69–76). Sustituye 5.
  8. B10 c57 · Los 5 leucocitos con su núcleo característico (diap. 79). Sustituye 1.
  9. B11 · Árbol de la hematopoyesis (diap. 94; hoy sin imagen en el repaso).
  10. B13 c70 · Planos y direcciones anatómicas sobre una figura en posición anatómica (diap. 102). Sustituye 1.
- **Composición.** `atlas` en toda la unidad, con `comparativa` para los tres músculos y para compacto/esponjoso.
- **Diferencia.** La única de Fisio con campo de microscopio circular y la única con paleta de tinción; verde frente al turquesa de fisio1.

#### fisio3 · Unidad 3 · La patología: estudio de la enfermedad

- **Contenido.** Proceso patológico, agentes (físicos, químicos, biológicos) y factores (hipoxia, oxidación, inmunológicos, genéticos, nutricionales); lesión celular reversible e irreversible, necrosis y apoptosis; respuestas adaptativas (atrofia, hipertrofia, metaplasia, displasia); necrosis tisular; reparación; patología y sus ramas, semiología y terminología; la enfermedad, su clasificación, sus etapas, diagnóstico (incluida la imagen y el electrodiagnóstico) y tratamiento.
- **Concepto: «Los colores de la lesión».** La paleta sale del aspecto macroscópico del tejido dañado: el oliva de la necrosis gangrenosa, el ocre blanquecino de la necrosis caseosa, el ciruela de la congestión. Sobria, de mesa de patólogo, sin efectismo.
- **Paleta.**

| Papel | Papel | Noche | Contraste mín. | Uso | Proporción |
|---|---|---|---|---|---|
| Tinta | `#6d6713` | `#979143` | 5,05 / 5,10 | Títulos, llamadas | 10 % |
| Acento | `#a77f19` | `#8d6a06` | 3,33 / 3,32 | Tejido lesionado, necrosis | 12 % |
| Contra | `#ad6db7` | `#9758a1` | 3,36 / 3,35 | Congestión, inflamación | 8 % |
| Lámina | `#f9f3e5` | `#221e13` | 15,17 / 14,30 | Fondo | 70 % |

- **Estilo.** Series «de lo normal a lo patológico»: la misma célula o el mismo tejido repetido en estados sucesivos, de izquierda a derecha. Para el diagnóstico, esquemas de técnica (cómo se forma una imagen), nunca imágenes médicas simuladas.
- **Ilustraciones** (sustituye 19 imágenes).
  1. Portada: la línea salud-enfermedad.
  2. B1 c4 · Célula normal, alteración reversible e irreversible (diap. 5). Sustituye 1.
  3. B2 c12 · Radicales libres: daño directo e indirecto al ADN (diap. 14–15). Sustituye 1.
  4. B3 c19–25 · De la célula normal a la muerte celular; picnosis, cariorrexis, cariolisis; necrosis frente a apoptosis (diap. 22–29). Sustituye 4.
  5. B4 c26, c30 · Atrofia, hipertrofia, metaplasia, displasia; displasia hacia el carcinoma (diap. 30–34). Sustituye 2.
  6. B5 c33 · Necrosis coagulativa, gangrenosa, licuefactiva, grasa y caseosa en serie (diap. 35–40). Sustituye 1.
  7. B6 c37–38 · Atrofia simple, numérica y pseudoatrofia; hipertrofia, hiperplasia y pseudohiperplasia (diap. 41–43). Sustituye 2.
  8. B7 c41–42 · Procesos fundamentales; regeneración frente a cicatriz (diap. 46–50). Sustituye 2.
  9. B9 c56–59 · La línea salud-enfermedad; clasificaciones por el agente y por la enfermedad (diap. 65–68). Sustituye 3.
  10. B10 c60 · Fases del desarrollo de la enfermedad en línea de tiempo (diap. 69). Sustituye 1.
  11. B11 c65 · Signos patognomónicos: manchas de Koplik, cuerpos de Negri, tofo (diap. 74–75). Sustituye 2. Dibujo esquemático rotulado como tal.
  12. B12 · Cómo se obtiene cada imagen: rayos X, ecografía, RM, TC, endoscopia; derivaciones de ECG, EEG y EMG (diap. 84–97).
- **Composición.** `linea` (procesos y etapas), `comparativa` (necrosis y apoptosis, adaptaciones), `esquema` (clasificaciones y ramas).
- **Diferencia.** La única de Fisio organizada como serie temporal de lesión; la paleta oliva-ciruela no se repite en la asignatura.

#### fisio4 · Unidad 4 · Fisiopatología vascular y hemodinámica

- **Contenido.** Corazón (pared, cavidades, válvulas, irrigación, ciclo, actividad eléctrica), sistema vascular, sangre y hemodinámica (tensión, regulación, volemia), hemostasia y coagulación, isquemia, aneurismas, varices, aterosclerosis, trombosis, embolia, ictus, patología cardiaca, alteraciones de la tensión, edema, CID, hemofilia; aparato urinario (anatomía, fisiología, fisiopatología).
- **Concepto: «Arterial y venoso».** La convención de los atlas: rojo para la sangre oxigenada, azul para la desoxigenada. A la parte renal se suma el ámbar de la orina. La convención ayuda a leer cualquier esquema circulatorio.
- **Paleta.**

| Papel | Papel | Noche | Contraste mín. | Uso | Proporción |
|---|---|---|---|---|---|
| Tinta | `#be2d39` | `#ee5c60` | 5,01 / 5,05 | Títulos, sangre arterial, llamadas | 12 % |
| Acento | `#4885df` | `#326ec6` | 3,32 / 3,34 | Sangre venosa | 10 % |
| Contra | `#ac7d08` | `#906801` | 3,33 / 3,33 | Riñón y orina, placa de ateroma | 8 % |
| Lámina | `#fdf1e8` | `#271b12` | 15,12 / 14,43 | Fondo | 70 % |

- Además del color, las flechas arteriales son continuas y las venosas discontinuas.
- **Estilo.** Anatomía de atlas en corte (corazón en sección frontal, vaso en sección transversal, nefrona desplegada), flujos con flechas y cascadas de coagulación como diagramas de flujo.
- **Ilustraciones** (sustituye 25 imágenes).
  1. Portada: corazón en corte frontal con las cuatro cavidades.
  2. B1 c1–8 · Circulación general; pared del corazón; cavidades y válvulas; diástole y sístole; nódulos sinusal y auriculoventricular (diap. 2–13). Sustituye 5.
  3. B2 c10–13 · Arteria, capilar y vena; sus tres capas; circuito menor y mayor; capilares linfáticos (diap. 15–21). Sustituye 4.
  4. B3 c16–17 · Valores de tensión como escala; regulación por la ADH (diap. 25–26). Sustituye 2.
  5. B4 c19–22 · Hemostasia en tres fases; de fibrinógeno a fibrina; cascada con vía intrínseca, extrínseca y común (diap. 28–32). Sustituye 3.
  6. B6 c33–36 · Placa de ateroma; trombo oclusivo y mural; trombo sobre placa (diap. 48–54). Sustituye 3.
  7. B7 c38–40 · Émbolo; ictus isquémico frente a hemorrágico (diap. 56–58). Sustituye 2.
  8. B9 · Formación del edema (presiones en el capilar) (diap. 72–76).
  9. B10 c62–64 · Nefrona y sus vasos; corte del riñón; vías urinarias (diap. 83–87). Sustituye 3.
  10. B11 c66–69 · Filtración, reabsorción y secreción; sistema renina-angiotensina-aldosterona (diap. 89–93). Sustituye 2.
  11. B12 c71 · Cantidad de orina y su regulación por ADH y aldosterona (diap. 96). Sustituye 1.
- **Composición.** `atlas` (anatomía), `esquema` (cascadas y regulación), `comparativa` (tipos de trombo, ictus, síndromes nefrítico y nefrótico).
- **Diferencia.** La única de Fisio con el par cromático rojo/azul con significado anatómico, y la única con dos sistemas (cardiovascular y urinario).

#### fisio5 · Unidad 5 · Fisiopatología neurológica y endocrina

- **Contenido.** Sistema nervioso, impulso nervioso y sinapsis, SNC, SNP y autónomo, los sentidos, manifestaciones y enfermedades del sistema nervioso, alteraciones sensoriales; sistema endocrino, función endocrina, hipotálamo e hipófisis, tiroides, paratiroides y suprarrenales.
- **Concepto: «Impregnación argéntica».** Con la impregnación de plata (método de Golgi, el que usó Ramón y Cajal) las neuronas salen negras sobre un fondo ámbar dorado. La unidad dibuja la parte nerviosa así, en tinta negra sobre oro, y añade un carmín para las glándulas endocrinas.
- **Paleta.**

| Papel | Papel | Noche | Contraste mín. | Uso | Proporción |
|---|---|---|---|---|---|
| Tinta (profunda) | `#4a423c` | `#c2b8b1` | 8,50 / 8,56 | Títulos, neuronas, llamadas | 15 % |
| Acento | `#b07b05` | `#966802` | 3,34 / 3,39 | Oro de la impregnación, señal | 10 % |
| Contra | `#d55a87` | `#bc4472` | 3,36 / 3,34 | Glándulas y hormonas | 5 % |
| Lámina | `#fef2dc` | `#251d0d` | 15,14 / 14,33 | Fondo | 70 % |

- **Estilo.** Dibujo a plumilla con trazo variable, en la tradición de las láminas de Cajal, para la parte nerviosa. Esquemas limpios de eje hormonal (glándula → hormona → órgano diana, con retroalimentación) para la parte endocrina. Dos lenguajes dentro de la misma unidad, unidos por la tinta.
- **Ilustraciones** (no hay imágenes que sustituir).
  1. Portada: una neurona piramidal a plumilla sobre oro.
  2. B1 · Potencial de acción en una gráfica con sus fases; sinapsis química (diap. 2–7).
  3. B2 · Encéfalo en corte sagital con sus partes; médula en sección (diap. 8–14).
  4. B3 · SNP y autónomo: simpático y parasimpático enfrentados (diap. 15–22).
  5. B4 · Los sentidos: ojo y oído en corte, con sus partes numeradas (diap. 23–33).
  6. B5–B7 · Mapa de manifestaciones y enfermedades (diap. 34–48).
  7. B8 · Eje hormonal con retroalimentación negativa (diap. 49–54).
  8. B9–B10 · Hipotálamo e hipófisis; tiroides, paratiroides y suprarrenales con sus hormonas (diap. 55–65).
- **Nota de contenido.** Los 63 conceptos tienen hoy `lv:2` y muchos títulos repiten el apartado («5.1.2…» siete veces); no se tocan.
- **Composición.** `atlas` para el sistema nervioso y los sentidos, `esquema` para los ejes endocrinos.
- **Diferencia.** La única de Fisio en tinta casi neutra y la única con técnica de plumilla.

### 3.4. Gestión de Muestras

#### gest1 · Tema 1 · Estructura organizativa del sector sanitario

- **Contenido.** Sistema sanitario y salud, determinantes (Lalonde, Dahlgren y Whitehead), qué hace un sistema y cómo se organiza, modelos sanitarios (liberal, social, mixto, Bismarck, Beveridge), el SNS (leyes, principios, competencias, AEMPS), niveles asistenciales y cartera de servicios, deontología y bioética, LOPS, economía de la salud y sostenibilidad, calidad asistencial (Donabedian, PDCA, EFQM).
- **Concepto: «Atlas de sistemas».** Un atlas político: mapas, territorios, organigramas, flujos de dinero. El azul de Prusia de la cartografía como tinta, el verde agua de la salud pública como acento y la arena del papel de mapa como contra.
- **Paleta.**

| Papel | Papel | Noche | Contraste mín. | Uso | Proporción |
|---|---|---|---|---|---|
| Tinta (profunda) | `#004869` | `#63c4ff` | 8,52 / 8,61 | Títulos, fronteras, llamadas | 12 % |
| Acento | `#289582` | `#077e6c` | 3,32 / 3,33 | Salud, atención primaria | 10 % |
| Contra | `#a97d3a` | `#926721` | 3,34 / 3,31 | Dinero, gasto, financiación | 8 % |
| Lámina | `#faf3e1` | `#221e13` | 15,16 / 14,30 | Fondo | 70 % |

- **Estilo.** Infografía cartográfica: diagramas de flujo de financiación, organigramas, mapas esquemáticos de España por comunidades (sin pretender exactitud geográfica: rotulados «esquema»), anillos concéntricos para los determinantes.
- **Ilustraciones** (no hay imágenes que sustituir).
  1. Portada: mapa esquemático con los dos niveles de atención.
  2. B2 · Modelo de Lalonde (4 determinantes) y arco iris de Dahlgren y Whitehead (diap. 84–85).
  3. B4 · Los modelos sanitarios como flujos: quién paga, quién presta, quién recibe (diap. 21 en adelante).
  4. B5 · Línea de tiempo de las leyes clave y reparto de competencias (diap. 40–46).
  5. B6 · Atención primaria y especializada, con el recorrido de una persona usuaria; triaje (diap. 47–80).
  6. B9 · Eficacia, efectividad, eficiencia y equidad como cuatro preguntas (diap. 67–91).
  7. B10 · Las 3 dimensiones de Donabedian; ciclo PDCA; modelo EFQM (diap. 92–112).
- **Referencias.** En B4 el último `fuente` es el nombre del bloque: el encabezado da solo los números que estén en los conceptos.
- **Composición.** `esquema` y `comparativa` (modelos sanitarios en columnas paralelas).
- **Diferencia.** La única de Gestión a escala de país; las otras dos son el laboratorio y el documento.

#### gest2 · Tema 2 · Funciones, áreas y organización del laboratorio

- **Contenido.** Funciones del TSLCB y del TSAPC (profesionales, personales y sociales), sectores donde trabajan, regulación y puestos, ambiente profesional, avances, calidad, objetivos, y las comparativas entre los dos títulos.
- **Concepto: «Dos perfiles».** La unidad entera es un paralelo entre dos profesiones. TSAPC (el título de la persona usuaria) en burdeos; TSLCB en verde azulado. Cada comparativa usa siempre el mismo lado para cada título.
- **Paleta.**

| Papel | Papel | Noche | Contraste mín. | Uso | Proporción |
|---|---|---|---|---|---|
| Tinta (profunda) | `#6f2b44` | `#f3a3bb` | 8,63 / 8,58 | Títulos, columna TSAPC, llamadas | 15 % |
| Acento | `#17938b` | `#017d76` | 3,37 / 3,35 | Columna TSLCB | 15 % |
| Lámina | `#fbf0f1` | `#271a1c` | 15,05 / 14,44 | Fondo | 70 % |

- Además del color, cada columna lleva su sigla en la cabecera y su posición fija (TSAPC siempre a la izquierda).
- **Estilo.** Diagramas de áreas del laboratorio como plano de planta esquemático, y fichas de puesto enfrentadas. Pocas ilustraciones grandes y muchas pequeñas.
- **Ilustraciones** (no hay imágenes que sustituir).
  1. Portada: dos batas enfrentadas, cada una con su sigla.
  2. B1–B2 · Los 3 grupos de funciones como árbol (diap. 2–8).
  3. B3 y B6 · Sectores y puestos de cada título sobre un plano de servicio (diap. 9–13 y 26–29).
  4. B5 · Competencia general del TSAPC: las 5 cajas como un flujo de la muestra (diap. 18–25).
  5. B7 · Comparativa de objetivos TSLCB frente a TSAPC (diap. 31 en adelante).
- **Composición.** `comparativa` en toda la unidad.
- **Diferencia.** La única de Gestión construida sobre dos columnas fijas.

#### gest3 · Tema 3 · Identificación de la documentación en el laboratorio

- **Contenido.** Recepción, registro y clasificación de muestras en las fases preanalítica, analítica y postanalítica; PNT; sistemas informáticos y tipos de documentación; principios de bioética; legislación (Nuremberg, Helsinki, europea, nacional); protección de datos y Ley 41/2002 (información, autonomía, consentimiento, instrucciones previas); historia clínica; registro y control en anatomía patológica; presupuestos, suministros y almacén.
- **Concepto: «El expediente».** Lo que circula por el laboratorio es papel y dato: solicitud, etiqueta, registro, informe, consentimiento, pedido. Tinta sepia de documento, azul de sello de registro y rojo de urgencia, sobre el gris azulado de las carpetas de archivo.
- **Paleta.**

| Papel | Papel | Noche | Contraste mín. | Uso | Proporción |
|---|---|---|---|---|---|
| Tinta | `#815d44` | `#ac866c` | 5,07 / 5,08 | Títulos, anotaciones, llamadas | 10 % |
| Acento | `#258bd2` | `#0074b8` | 3,34 / 3,33 | Sellos, registro, trazabilidad | 12 % |
| Contra | `#e5554c` | `#ca3c33` | 3,31 / 3,35 | Urgente, rechazo, excepción | 8 % |
| Lámina | `#edf5fb` | `#151f27` | 15,23 / 14,36 | Fondo | 70 % |

- **Estilo.** Documentos dibujados como facsímil esquemático (sin texto ilegible de relleno: cada campo lleva su nombre real), sellos circulares, flechas de recorrido de la muestra, códigos de barras. Para las leyes, una línea de tiempo con fechas exactas tomadas de las diapositivas.
- **Ilustraciones** (sustituye 74 imágenes, en su mayoría capturas de la diapositiva entera; su texto ya está en `prof`, así que la ilustración se queda con lo que el texto no explica).
  1. Portada: carpeta abierta con una solicitud, una etiqueta y un sello de entrada.
  2. B1 c3–9 · Recorrido de la muestra en la fase preanalítica: solicitud → obtención → transporte y conservación → recepción → tratamiento (diap. 4–10). Sustituye 12.
  3. B2 c10–16 · Fases analítica y postanalítica; el PNT como documento; validación (diap. 11–17). Sustituye 5.
  4. B3 c17–19 · Mapa de los sistemas informáticos y tipos de documentación (diap. 18–20). Sustituye 5.
  5. B4 c20–30 · Los principios de bioética como índice de diez fichas (diap. 21–31). Sustituye 11.
  6. B5 c31–39 · Línea de tiempo de la legislación bioética: internacional, europea, nacional (diap. 32–40). Sustituye 9.
  7. B6 c40–49 · Ley 41/2002: derechos como árbol; el consentimiento informado y sus excepciones como diagrama de decisión; documento de instrucciones previas (diap. 41–50). Sustituye 10.
  8. B7 c50–54 · Historia clínica y sus partes; registro gráfico; control y validación en Anatomía Patológica; pasos de una microscopía (diap. 51–55). Sustituye 7.
  9. B8 c55–66 · Ciclo del pedido de almacén en sus pasos; tipos de material (diap. 56–67). Sustituye 15.
- **Composición.** `expediente` (texto con notas al margen y sellos de referencia), `linea` para la legislación, `secuencia` para el pedido.
- **Diferencia.** La única de Gestión de escala documento; paleta cálida-fría (sepia y azul) frente al azul profundo de gest1 y el burdeos de gest2.

### 3.5. IPE (Itinerario personal para la empleabilidad I)

Las ocho fichas usan «Tema N», como la asignatura. Las señales de seguridad que aparezcan se dibujan con sus colores y formas normalizados aunque no coincidan con la paleta de la unidad: son información, no decoración.

#### ipe-tema1 · Tema 1 · La prevención de riesgos laborales y la salud laboral

- **Contenido.** Qué es la salud, trabajo y salud, la prevención, condiciones de trabajo y factores de riesgo, marco normativo, daños derivados del trabajo (accidente, enfermedad profesional), técnicas de prevención y protección, señalización.
- **Concepto: «Del factor al daño».** Una cadena causal: condición de trabajo → factor de riesgo → riesgo → daño, y las técnicas que la cortan. Petróleo profundo como tinta (lo sano, lo estable), amarillo de advertencia para el riesgo y coral para el daño.
- **Paleta.**

| Papel | Papel | Noche | Contraste mín. | Uso | Proporción |
|---|---|---|---|---|---|
| Tinta (profunda) | `#004a51` | `#6bc8d3` | 8,66 / 8,56 | Títulos, cadena, llamadas | 12 % |
| Acento | `#a18304` | `#876d05` | 3,31 / 3,34 | Riesgo | 10 % |
| Contra | `#cd695a` | `#b45244` | 3,31 / 3,35 | Daño | 8 % |
| Lámina | `#ebf6f8` | `#0f2125` | 15,24 / 14,28 | Fondo | 70 % |

- **Estilo.** Diagramas causales con eslabones; figura humana neutra en su puesto; señales normalizadas.
- **Ilustraciones** (sustituye 26 imágenes).
  1. Portada: la cadena factor → riesgo → daño con un eslabón cortado.
  2. B1 · Dimensiones de la salud; condiciones de trabajo agrupadas por factor (diap. 2–5). Sustituye 12.
  3. B2 · Pirámide del marco normativo (diap. 6–8). Sustituye 4.
  4. B3 · Accidente de trabajo frente a enfermedad profesional (diap. 9–10). Sustituye 5.
  5. B4 · Técnicas de prevención frente a protección (colectiva antes que individual) (diap. 11). Sustituye 3.
  6. B5 · Tabla de señales por forma y color (diap. 12). Sustituye 2.
- **Composición.** `esquema` (cadena causal) y `matriz` (señales).
- **Diferencia.** El tema que abre la prevención: escala conceptual. Los demás temas de prevención bajan a riesgos concretos.

#### ipe-tema2 · Tema 2 · La gestión de la prevención de riesgos laborales

- **Contenido.** Gestión de la prevención en la empresa (modalidades, plan), evaluación de riesgos, planificación y herramientas para pymes, participación, organismos públicos, medidas de emergencia y el reto profesional.
- **Concepto: «La matriz de riesgo».** La evaluación de riesgos cruza probabilidad y consecuencias y da cinco niveles (trivial, tolerable, moderado, importante, intolerable). La unidad tiene una tinta pizarra casi neutra para que la escala de cinco pasos sea la protagonista.
- **Paleta.**

| Papel | Papel | Noche | Contraste mín. | Uso | Proporción |
|---|---|---|---|---|---|
| Tinta | `#536877` | `#7b91a1` | 5,02 / 5,06 | Títulos, llamadas | 15 % |
| Nivel 1 trivial | `#45955a` | `#2c7f44` | 3,35 / 3,34 | Marca en la matriz | 3 % |
| Nivel 2 tolerable | `#7a8d30` | `#657712` | 3,36 / 3,32 | | 3 % |
| Nivel 3 moderado | `#a97f05` | `#8d6a06` | 3,33 / 3,31 | | 3 % |
| Nivel 4 importante | `#cf6924` | `#b65400` | 3,35 / 3,36 | | 3 % |
| Nivel 5 intolerable | `#e9504d` | `#ce3537` | 3,34 / 3,31 | | 3 % |
| Celdas de la matriz (fondo) | `#beecc6` → `#fed2cd` | `#163f21` → `#542523` | tinta común encima ≥ 12,2 / ≥ 10,2 | Fondo de celda con el nombre del nivel escrito | — |
| Lámina | `#ecf6f6` | `#122122` | 15,25 / 14,26 | Fondo | 70 % |

- El nivel se lee siempre por su nombre y su número dentro de la celda; el color solo ordena.
- **Estilo.** Tablas diseñadas, organigramas de las modalidades de organización, plano de evacuación.
- **Ilustraciones** (sustituye 31 imágenes).
  1. Portada: la matriz de 3 × 3 con los cinco niveles.
  2. B1 · Modalidades de organización preventiva como organigrama (diap. 2–6). Sustituye 10.
  3. B2 · Fases de la evaluación de riesgos y la matriz probabilidad × consecuencias (diap. 7–10). Sustituye 6.
  4. B3 · Planificación de la acción preventiva como calendario (diap. 11–12). Sustituye 2.
  5. B4 · Delegados de prevención y comité; organismos públicos (diap. 13–14). Sustituye 2.
  6. B5 · Plan de emergencia: clasificación de emergencias, equipos, evacuación (diap. 15–20). Sustituye 9.
  7. B6 · El reto profesional como caso resuelto en pasos (diap. 21–23). Sustituye 2.
- **Composición.** `matriz` y `esquema`.
- **Diferencia.** La única de IPE con una escala de cinco colores ordenados y tinta casi neutra.

#### ipe2 · Tema 3 · Riesgos ambientales en el trabajo

- **Contenido.** Riesgos físicos (ruido, vibraciones, ambiente térmico, radiaciones), químicos (exposición, vías, efectos, etiqueta, pictogramas, prevención y control) y biológicos (vías, efectos, 4 grupos, medidas). Incluye lo que explicó la profe en clase y ejercicios.
- **Concepto: «El espectro».** Energía y agentes en el ambiente. El violeta del ultravioleta y el naranja del infrarrojo enmarcan las radiaciones; ondas y frecuencias como motivo gráfico.
- **Paleta.**

| Papel | Papel | Noche | Contraste mín. | Uso | Proporción |
|---|---|---|---|---|---|
| Tinta | `#744fc0` | `#9b79ee` | 5,01 / 5,07 | Títulos, ondas, llamadas | 12 % |
| Acento | `#d56326` | `#bd4d00` | 3,35 / 3,37 | Calor, infrarrojo, químicos | 10 % |
| Contra | `#18948f` | `#087c77` | 3,33 / 3,32 | Biológicos | 8 % |
| Lámina | `#f3f2fa` | `#1e1c29` | 15,10 / 14,41 | Fondo | 70 % |

- **Estilo.** Gráficos físicos correctos: onda sonora con amplitud y frecuencia, escala en dB(A) con los valores de la profe, espectro electromagnético ordenado por longitud de onda (ionizantes y no ionizantes), silueta con vías de entrada.
- **Ilustraciones** (no hay imágenes que sustituir).
  1. Portada: el espectro electromagnético como banda.
  2. B2 · Los valores de ruido como escala de semáforo, con nivel diario y de pico (diap. 3).
  3. B3 · Vibraciones mano-brazo y cuerpo entero (diap. 4–5).
  4. B4 · Ambiente térmico: límites de temperatura según el trabajo (diap. 6).
  5. B5 · Radiaciones no ionizantes e ionizantes en el espectro (diap. 7).
  6. B6 · Vías de penetración de los químicos; pictogramas GHS; las 5 medidas de control en orden (diap. 8–13).
  7. B7 · Vías de entrada de los biológicos y los 4 grupos (diap. 14–16).
- **Referencias.** Varios `fuente` dicen «explicación de la profe» o «ejercicio N (no está en las diapositivas)»: el encabezado los muestra tal cual.
- **Composición.** `esquema` para el espectro, `matriz` para los valores, `comparativa` para los grupos biológicos.
- **Diferencia.** La única de IPE de física y química ambiental; la paleta violeta-naranja no se repite en la asignatura.

#### ipe-tema4 · Tema 4 · Condiciones de seguridad, ergonomía y riesgos psicosociales

- **Contenido.** Lugares de trabajo, equipos y máquinas, herramientas, nuevas tecnologías, riesgo eléctrico y las cinco reglas de oro, incendios y clases de fuego, ergonomía (carga física, postura, manipulación de cargas, movimientos repetitivos, carga mental) y riesgos psicosociales.
- **Concepto: «Tres familias de riesgo».** Seguridad en naranja de alta visibilidad (la tinta), ergonomía en azul acero, psicosocial en lavanda. Cada bloque se reconoce por su familia, también con icono y nombre.
- **Paleta.**

| Papel | Papel | Noche | Contraste mín. | Uso | Proporción |
|---|---|---|---|---|---|
| Tinta | `#9d5004` | `#d47421` | 5,07 / 5,03 | Títulos, seguridad, llamadas | 12 % |
| Acento | `#338eb2` | `#11789b` | 3,35 / 3,33 | Ergonomía | 10 % |
| Contra | `#9a75c3` | `#845fab` | 3,32 / 3,35 | Psicosocial | 8 % |
| Lámina | `#fef1e6` | `#251c15` | 15,14 / 14,38 | Fondo | 70 % |

- **Estilo.** Figura humana articulada con ángulos de postura marcados (correcto / incorrecto con símbolo, no solo color), máquinas esquemáticas con zonas de peligro, triángulo del fuego.
- **Ilustraciones** (sustituye 14 imágenes).
  1. Portada: una persona levantando una carga con la espalda recta.
  2. B1 · Lugares de trabajo: barandillas, escaleras, vías (diap. 2–3). Sustituye 1.
  3. B2 · Riesgos de las máquinas y medidas; robots, drones y exoesqueletos (diap. 4–6). Sustituye 3.
  4. B3 · Efectos de la electricidad en el cuerpo; las cinco reglas de oro en secuencia; medidas (diap. 7–9). Sustituye 3.
  5. B4 · Triángulo del fuego, clases de fuego y agente extintor (diap. 10). Sustituye 1.
  6. B5 · Trabajo sentado, de pie y en postura forzada; manipulación correcta de cargas (diap. 11–14). Sustituye 3.
  7. B6 · Factores, riesgos y daños psicosociales; medidas (diap. 15–17). Sustituye 3.
- **Composición.** `secuencia` (reglas de oro, manipulación de cargas) y `comparativa` (posturas).
- **Diferencia.** La única de IPE con figura humana en movimiento y con tres familias de color por bloque.

#### ipe-tema5 · Tema 5 · Los primeros auxilios en la empresa

- **Contenido.** Primeros auxilios y la conducta PAS, triaje SHORT, botiquín, soporte vital básico y cadena de supervivencia, atragantamiento y maniobra de Heimlich, hemorragias, quemaduras (profundidad y regla de los nueves), traumatismos, heridas, pérdida de consciencia y transporte de heridos.
- **Concepto: «La secuencia que salva».** Protocolos de actuación paso a paso. El verde de la señal de primeros auxilios como tinta y el rojo de la hemorragia como acento.
- **Paleta.**

| Papel | Papel | Noche | Contraste mín. | Uso | Proporción |
|---|---|---|---|---|---|
| Tinta | `#037434` | `#3ca059` | 5,11 / 5,02 | Títulos, pasos, llamadas | 15 % |
| Acento | `#e9504d` | `#ce3537` | 3,32 / 3,30 | Hemorragia, urgencia | 10 % |
| Lámina | `#eff5f0` | `#172119` | 15,18 / 14,24 | Fondo | 75 % |

- **Estilo.** Viñetas de protocolo con figura humana sin rasgos, manos en la posición correcta (compresiones en el centro del pecho, Heimlich con el puño por encima del ombligo), flechas de movimiento. Los protocolos siguen la Fig. de la profe y el libro; nada se añade que no esté en ellos.
- **Ilustraciones** (sustituye 15 imágenes).
  1. Portada: las tres letras P-A-S como tres viñetas.
  2. B1 · Cadena de socorro PAS (diap. 2). Sustituye 1.
  3. B2 · Triaje SHORT como diagrama de decisión (diap. 3). Sustituye 1.
  4. B3 · Contenido del botiquín como catálogo (diap. 4). Sustituye 1.
  5. B4 · Cadena de supervivencia; algoritmo de SVB con RCP 30:2; posición lateral de seguridad (diap. 5–6). Sustituye 2.
  6. B5 · Obstrucción de la vía aérea y maniobra de Heimlich (diap. 7). Sustituye 2.
  7. B6 · Compresión directa, arterial y torniquete; posición ante epistaxis y otorragia (correcta e incorrecta, con símbolo) (diap. 8–9). Sustituye 2.
  8. B7 · Quemaduras por profundidad en corte de piel; regla de los nueves sobre la silueta (diap. 10). Sustituye 2.
  9. B8 · Actuación en traumatismo (diap. 11). Sustituye 1.
  10. B9–B10 · Tipos de heridas y protocolo; actuación en pérdida de consciencia (diap. 12). Sustituye 2.
  11. B11 · Arrastre y movilización con varios socorristas (diap. 13). Sustituye 1.
- **Composición.** `secuencia` en toda la unidad, con diagramas de decisión.
- **Diferencia.** La única de IPE de protocolo corporal; verde y rojo con su significado real.

#### ipe-tema10 · Tema 10 · La relación laboral

- **Contenido.** El trabajo y el derecho laboral, origen y rango de las normas laborales, derechos y obligaciones individuales, derechos colectivos (sindicación, negociación, huelga…), poderes de la empresa, organismos que protegen a las personas trabajadoras.
- **Concepto: «La pirámide normativa».** Rango de normas como arquitectura: Constitución arriba, contrato abajo. Granate institucional como tinta y oro de sello como acento.
- **Paleta.**

| Papel | Papel | Noche | Contraste mín. | Uso | Proporción |
|---|---|---|---|---|---|
| Tinta (profunda) | `#811736` | `#fe9ead` | 8,61 / 8,54 | Títulos, rango, llamadas | 12 % |
| Acento | `#a77f19` | `#8d6a06` | 3,30 / 3,36 | Sellos, artículos | 10 % |
| Contra | `#6988a8` | `#547291` | 3,31 / 3,36 | Persona trabajadora | 8 % |
| Lámina | `#feefef` | `#271a1a` | 15,03 / 14,46 | Fondo | 70 % |

- **Estilo.** Diagramas arquitectónicos (pirámide, columnas), balanza de derechos y deberes, organigrama de organismos.
- **Ilustraciones** (sustituye 27 imágenes).
  1. Portada: la pirámide normativa.
  2. B1 · Notas del trabajo por cuenta ajena; relaciones excluidas y especiales (diap. 2–4). Sustituye 6.
  3. B2 · Pirámide de normas y principios de aplicación (diap. 5–7). Sustituye 6.
  4. B3 · Derechos y obligaciones como balanza (diap. 8). Sustituye 2.
  5. B4 · Derechos colectivos: representación, negociación, conflicto (diap. 9–13). Sustituye 8.
  6. B5 · Poderes de dirección y disciplinario (diap. 14–15). Sustituye 3.
  7. B6 · Organismos de protección (diap. 16). Sustituye 2.
- **Composición.** `esquema` y `expediente` (artículos al margen). Conserva el recuadro `indica` de la profe en su sitio.
- **Diferencia.** La única de IPE con arquitectura vertical como metáfora.

#### ipe-tema11 · Tema 11 · El contrato de trabajo

- **Contenido.** El contrato (elementos, forma, periodo de prueba…), modalidades (fijo-discontinuo, temporales, formativos, tiempo parcial) y casos prácticos.
- **Concepto: «El documento firmado».** Un contrato como objeto: cláusulas, casillas y firma. Berenjena de tampón de registro como tinta, verde agua y ámbar para distinguir duración indefinida y temporal.
- **Paleta.**

| Papel | Papel | Noche | Contraste mín. | Uso | Proporción |
|---|---|---|---|---|---|
| Tinta (profunda) | `#633060` | `#e3a6dd` | 8,56 / 8,58 | Títulos, firma, llamadas | 12 % |
| Acento | `#558e91` | `#3f787b` | 3,36 / 3,34 | Indefinido, fijo-discontinuo | 10 % |
| Contra | `#bc751e` | `#a16004` | 3,34 / 3,34 | Temporal, formativo | 8 % |
| Lámina | `#faf3e5` | `#221d13` | 15,20 / 14,41 | Fondo | 70 % |

- **Estilo.** Facsímil esquemático de contrato con sus partes numeradas; barras de duración en una línea de tiempo para las modalidades.
- **Ilustraciones** (sustituye 1 imagen).
  1. Portada y B1 · Anatomía de un contrato con sus elementos numerados (diap. 1–6). Sustituye 1.
  2. B2 · Las modalidades como barras de duración en una línea de tiempo (diap. 7–11).
  3. B3 · Árbol de decisión «¿qué contrato encaja?» para los casos (diap. 12).
- **Composición.** `expediente` y `linea`.
- **Diferencia.** La única de IPE que dibuja un documento como protagonista.

#### ipe-tema13 · Tema 13 · El salario y la nómina

- **Contenido.** El salario, el recibo de salarios, devengos, deducciones y cotización a la Seguridad Social, cálculo de las bases de cotización y retención del IRPF.
- **Concepto: «La hoja de cálculo».** La nómina como libro de cuentas: columnas, sumas, restas. Ámbar oscuro de moneda como tinta; verde para lo que se cobra (devengos) y coral para lo que se descuenta (deducciones), siempre con su signo + o −.
- **Paleta.**

| Papel | Papel | Noche | Contraste mín. | Uso | Proporción |
|---|---|---|---|---|---|
| Tinta (profunda) | `#593e03` | `#dcb46e` | 8,59 / 8,59 | Títulos, totales, llamadas | 12 % |
| Acento | `#329765` | `#0e8050` | 3,30 / 3,36 | Devengos (+) | 9 % |
| Contra | `#d66060` | `#bc484b` | 3,33 / 3,32 | Deducciones (−) | 9 % |
| Lámina | `#f6f4e5` | `#201e13` | 15,18 / 14,37 | Fondo | 70 % |

- **Estilo.** Nómina esquemática con sus partes numeradas; cálculos como diagrama de flujo con cifras en mono, alineadas a la derecha y con cifras tabulares.
- **Ilustraciones** (sustituye 7 imágenes).
  1. Portada: una nómina con sus cuatro zonas.
  2. B1 · Salario base y complementos (diap. 3–5). Sustituye 2.
  3. B2 · Partes del recibo; devengos salariales y extrasalariales (diap. 6–9). Sustituye 3.
  4. B3 · Deducciones: cotizaciones de la persona trabajadora (diap. 10–13). Sustituye 2.
  5. B4 · Cálculo de la base de contingencias comunes y profesionales en flujo (diap. 14–17).
  6. B5 · Retención del IRPF sobre el total (diap. 18).
- **Composición.** `matriz` (la nómina) y `secuencia` (cálculo).
- **Diferencia.** La única de IPE con cifras y operaciones como lenguaje visual.

### 3.6. Inglés

#### ingles1 · Unit 1 · Unit 2 · Verbs and Present tenses

- **Contenido.** Unit 1: verbos regulares e irregulares, ortografía y pronunciación de «-ed», patrones de los irregulares. Unit 2: Present Simple, Present Continuous, Present Perfect Simple y Present Perfect Continuous (forma, usos, afirmativa, negativa y pregunta, palabras clave, stative verbs).
- **Concepto: «La línea del tiempo».** Cada tiempo verbal es una figura sobre un eje con «now»: un punto que se repite (simple), un tramo en curso (continuous), un arco del pasado al presente (perfect). Terracota de corrector como tinta, turquesa para el aspecto continuo y lavanda para el perfecto.
- **Paleta.**

| Papel | Papel | Noche | Contraste mín. | Uso | Proporción |
|---|---|---|---|---|---|
| Tinta | `#9c4d3a` | `#cc7863` | 5,14 / 5,05 | Títulos, «now», llamadas | 12 % |
| Acento | `#03958f` | `#027e79` | 3,35 / 3,35 | Aspecto continuo (tramos) | 10 % |
| Contra | `#877dc0` | `#7167a8` | 3,34 / 3,30 | Aspecto perfecto (arcos) | 8 % |
| Lámina | `#e9f7f7` | `#0f2223` | 15,27 / 14,18 | Fondo | 70 % |

- El aspecto se lee por la forma (punto, tramo, arco) y por su nombre, no solo por el color.
- **Estilo.** Diagramas temporales y tablas de conjugación tipográficas. Sin personajes ni dibujos ilustrativos: la gramática es la imagen.
- **Ilustraciones** (no hay imágenes que sustituir).
  1. Portada: el eje con los cuatro presentes.
  2. B1 · Las tres pronunciaciones de «-ed» (/t/, /d/, /ɪd/) como tabla de sonidos; patrones de irregulares en columnas (U1, diap. 1–8).
  3. B2 · Present Simple: puntos repetidos sobre el eje; posición de los adverbios de frecuencia (U2, diap. 3–7).
  4. B3 · Present Continuous: tramo en curso que cruza «now» (U2, diap. 8 e infografía, p. 1).
  5. B4 · Present Perfect Simple: arco del pasado a «now», con already, yet, just (U2, diap. 12–15).
  6. B5 · Present Perfect Continuous: tramo que llega a «now»; «Llevo dos horas esperando» frente a su traducción literal (U2, diap. 16–18).
- **Referencias.** Sus `fuente` son «U1, diapositiva N», «U2, diapositiva N» e «Infografía, página N»: el encabezado los usa tal cual («Repaso 03 · U2, diapositiva 8 · Infografía, p. 1»).
- **Composición.** `linea` y `matriz` (conjugaciones).
- **Diferencia.** Unidad única de su asignatura; dentro del cuaderno es la única sin ilustración figurativa.

---

## 4. Tabla de diversidad cromática

Todas las paletas juntas (valores de papel; los de noche están en cada ficha). «Familia» nombra el tono de la tinta; «Profundidad»: media (≈ 5:1) o profunda (≈ 8,5:1).

| Unidad | Tinta | Familia | Profundidad | Acento | Contra | Lámina | Ilustración |
|---|---|---|---|---|---|---|---|
| bio1 | `#af3679` | fucsia (rojo fenol) | media | `#e84d66` rojo | `#5283e0` azul tripán | `#ffeef5` rosada | bancada |
| bio2 | `#874ca8` | ciruela (Giemsa) | media | `#b46aae` malva | `#7b8c03` lima | `#f7f0fd` lavanda | ideograma |
| bio3 | `#066d90` | azul petróleo | media | bases A/C/G/T | — | `#e9f6fc` hielo | molecular |
| bio4 | `#792804` | óxido | profunda | `#b97714` ámbar | `#06949a` cian | `#fef1e3` ámbar pálido | tubos y espectros |
| lab1 | `#074c31` | verde vidrio | profunda | `#c47212` topacio | `#6f889b` acero | `#e8f8f1` verde agua | dibujo técnico |
| lab2 | `#2763ba` | azul obligación | media | `#a68003` advertencia | `#ed4a49` rojo CLP | `#f7f4e5` marfil | pictograma |
| fisio1 | `#027071` | turquesa | media | `#d56448` coral | `#907bb6` malva | `#e9f7f7` perla fría | corte celular |
| fisio2 | `#134d01` | verde Masson | profunda | `#dd4f98` fucsia | `#91827d` núcleo | `#fbf0f6` rosa gris | campo histológico |
| fisio3 | `#6d6713` | oliva | media | `#a77f19` ocre | `#ad6db7` ciruela | `#f9f3e5` hueso | serie de lesión |
| fisio4 | `#be2d39` | rojo arterial | media | `#4885df` azul venoso | `#ac7d08` ámbar | `#fdf1e8` crema | atlas en corte |
| fisio5 | `#4a423c` | tinta china | profunda | `#b07b05` oro | `#d55a87` carmín | `#fef2dc` oro pálido | plumilla |
| gest1 | `#004869` | azul de Prusia | profunda | `#289582` verde agua | `#a97d3a` arena | `#faf3e1` papel de mapa | cartografía |
| gest2 | `#6f2b44` | burdeos | profunda | `#17938b` verde azulado | — | `#fbf0f1` rosa | dos columnas |
| gest3 | `#815d44` | sepia | media | `#258bd2` azul sello | `#e5554c` rojo urgente | `#edf5fb` gris archivo | facsímil |
| ipe-tema1 | `#004a51` | petróleo profundo | profunda | `#a18304` advertencia | `#cd695a` coral | `#ebf6f8` blanco frío | cadena causal |
| ipe-tema2 | `#536877` | pizarra | media | escala de 5 | — | `#ecf6f6` menta gris | matriz |
| ipe2 | `#744fc0` | violeta UV | media | `#d56326` naranja IR | `#18948f` turquesa | `#f3f2fa` lavanda gris | gráficos físicos |
| ipe-tema4 | `#9d5004` | naranja seguridad | media | `#338eb2` azul acero | `#9a75c3` lavanda | `#fef1e6` melocotón | figura y postura |
| ipe-tema5 | `#037434` | verde salvamento | media | `#e9504d` rojo | — | `#eff5f0` verde blanco | protocolo |
| ipe-tema10 | `#811736` | granate | profunda | `#a77f19` oro | `#6988a8` azul gris | `#feefef` rosa | arquitectura |
| ipe-tema11 | `#633060` | berenjena | profunda | `#558e91` verde agua | `#bc751e` ámbar | `#faf3e5` verjurado | documento |
| ipe-tema13 | `#593e03` | ámbar oscuro | profunda | `#329765` verde | `#d66060` coral | `#f6f4e5` papel | cifras |
| ingles1 | `#9c4d3a` | terracota | media | `#03958f` turquesa | `#877dc0` lavanda | `#e9f7f7` perla fría | línea temporal |

Asignaturas (firmas): bio `#532e85` violeta · lab `#004c46` canto de vidrio · fisio `#850e2c` carmín · gest `#2d4933` verde registro · ipe `#45423b` grafito · ing `#194082` azul cuaderno · digi `#3b434d` gris pantalla · sost `#2f4b01` verde hoja.

**Comprobación medida** (distancia en OKLab entre las tintas de papel; 0,05 ya se distingue bien a simple vista, menos de 0,03 sería casi el mismo color):

- **Dentro de cada asignatura**, la pareja más cercana está a 0,091 (ipe-tema10 granate frente a ipe-tema11 berenjena), y además difieren en acento y contra. No hay dos unidades de una asignatura con la misma familia de tinta.
- **Entre asignaturas**, hay nueve parejas entre 0,045 y 0,06. Ninguna comparte la combinación completa:

| Pareja | Distancia | Qué las separa |
|---|---|---|
| ipe-tema4 · ingles1 | 0,045 | naranja intenso + azul acero frente a terracota + turquesa; figura humana frente a línea temporal |
| gest1 · ipe-tema1 | 0,045 | azul frente a petróleo; contra arena frente a coral; mapa frente a cadena causal |
| gest2 · ipe-tema10 | 0,046 | burdeos + verde azulado frente a granate + oro |
| bio2 · ipe2 | 0,051 | ciruela + lima frente a violeta + naranja |
| lab1 · fisio2 | 0,051 | verde + topacio frente a verde + fucsia; dibujo técnico frente a campo histológico |
| gest2 · ipe-tema11 | 0,052 | burdeos + verde azulado frente a berenjena + ámbar |
| bio3 · fisio1 | 0,055 | sistema de cuatro bases frente a coral y malva |
| lab1 · ipe-tema1 | 0,057 | verde frente a petróleo; topacio frente a advertencia y coral |
| gest3 · ingles1 | 0,058 | sepia + azul sello frente a terracota + turquesa |

Cuenta de familias de tinta: rojos y rosas 5 (fucsia, rojo arterial, burdeos, granate, berenjena), azules 4 (petróleo, obligación, Prusia, pizarra), verdes 4 (vidrio, Masson, salvamento, petróleo profundo), turquesa 1, violetas 2, amarillos y ocres 2 (oliva, ámbar), naranjas y pardos 4 (óxido, sepia, naranja, terracota), neutro 1. Ninguna familia pasa de 5 entre 23 unidades, y las de la misma familia difieren en profundidad o en su segundo color.

---

## 5. Plan de implementación por fases

### 5.1. Formato de las ilustraciones

- **Dónde.** `<u>/repaso/ilus/<id>.svg`, un archivo por lámina, escrito a mano o por un script de dibujo propio (sin dependencias). Nombre en minúsculas y con guiones: `replicacion-horquilla.svg`.
- **Cómo es el SVG.**
  - `viewBox` fijo, sin `width`/`height`; trazos con `vector-effect: non-scaling-stroke` donde la línea deba mantener grosor.
  - Solo clases y `currentColor`: `class="u-tinta"`, `u-acento`, `u-contra`, `u-lamina`, `u-x-A`… La hoja común da los colores con las variables de la unidad. Ningún color escrito a fuego, salvo los de objetos normalizados (amarillo de señal), que van en `class="fijo-senal"`.
  - Texto como `<text>` real (no trazado), en Atkinson Hyperlegible Next por herencia, con tamaño mínimo de 12 px a 360 px de ancho.
  - Grupos de llamada: `<g class="llamada" data-n="3"><circle …/><text>3</text></g>`, cerca de la estructura con su línea guía.
  - `<title>` con el nombre de la lámina y `<desc>` con una descripción completa para lector de pantalla.
  - Nada de `<script>`, `<foreignObject>`, `<image>` externa ni `style` con URLs. Lo comprueba una prueba (5.4).
- **Cómo entra en la página.** `repaso.mjs` lo lee y lo **mete en línea** dentro de `<figure class="lamina" id="c45-l1" role="group" aria-labelledby="…">`. En línea porque así hereda la fuente y las variables de tema (claro y oscuro sin dos archivos), funciona sin conexión sin pedir nada más y respeta la CSP (`img-src` no interviene). El SVG queda con `aria-hidden="true"`; la información accesible está en la leyenda.
- **Leyenda enlazada.** Debajo (o al margen en escritorio) va un `<ol class="leyenda">` cuyo elemento `n` corresponde a la llamada `data-n="n"`. Al pasar el puntero o enfocar un elemento de la leyenda, `assets/repaso.js` añade `.activa` a la llamada (contorno más grueso y fondo de la lámina invertido): la señal no es solo de color. En el texto de Enfoque («Entiéndelo», «Para saber más») se puede citar una llamada con `<a class="ref-l" href="#c45-l1-3">③</a>`; el texto de la profe (`.prof-t`) no se toca nunca.
- **Pie de lámina.** «Lámina 10.2 · Diapositivas 92–93» + título. Si la lámina es esquema, lo dice («Esquema»); si representa una imagen real de microscopio o anatomía, lo dice («Representación de…»).

### 5.2. Campos nuevos en `contenido.json`

Solo se añaden; nada se renombra ni se borra:

```json
{
  "ilus": [
    { "id": "replicacion-horquilla", "titulo": "La horquilla de replicación",
      "diapos": "Diapositivas 55–57", "sustituye": ["img/057.jpg"],
      "leyenda": ["Helicasa", "SSBP", "Hebra continua", "Hebra retardada", "Fragmentos de Okazaki"],
      "lugar": "imgs" }
  ]
}
```

- `ilus` vive en el concepto (o en el bloque, para láminas que cubren varios conceptos).
- `sustituye` dice qué imágenes deja de pintar. `repaso.mjs` no pinta esas `imgs` y falla si una imagen sustituida no existe o si una imagen no está ni pintada ni sustituida. Las imágenes no se borran del repositorio en esta fase: se borran cuando la unidad pase el control de calidad y el usuario lo apruebe (regla 6 de `CLAUDE.md`).
- En el bloque: `composicion` (opcional) y `diapos` (opcional, ver 5.3).

### 5.3. Referencias «Repaso NN · Diapositivas X–Y»

- **Repaso NN** es el bloque de la unidad (Repaso 01 = Bloque 1), con dos cifras. El texto «BLOQUE N» sigue escondido en el HTML para los scripts.
- **Diapositivas X–Y** se calcula en `repaso.mjs` leyendo los números de los `fuente` de los conceptos del bloque: mínimo y máximo. Si son consecutivos, «12–15»; si hay saltos, «12–15, 84–85». Se usa la palabra del material: «Diapositiva(s)», «Entrega», «U2, diapositiva», «Infografía, página».
- Si algún `fuente` del bloque no tiene número (por ejemplo «Hoja «Cariotipo» de la profe», «Bloque 4 · …», «explicación de la profe en clase»), el encabezado añade ese texto literal en lugar de inventar un número.
- `bloque.diapos` permite escribirlo a mano. Una prueba nueva comprueba que cada número del encabezado aparece en algún `fuente` del bloque (no se inventa ninguno) y que ningún `fuente` con número queda fuera del intervalo.
- Cada concepto conserva su `fuente` literal junto al título, y cada lámina su «Diapositivas X–Y» en el pie.

### 5.4. Cambios en el generador y en las pruebas

1. `repaso.mjs`
   - Lee `identidad.json` y escribe el `<style>` de la unidad (con `light-dark()` y el respaldo con selectores) y `data-composicion`.
   - Pinta la portada nueva dentro del portaobjetos (emblema SVG en línea).
   - Pinta el encabezado «Repaso NN · …» y el separador de la unidad.
   - Pinta `ilus` en línea con su leyenda, y deja de pintar las `imgs` sustituidas.
   - Añade `assets/cuaderno.css` y `assets/cuaderno/asignaturas.css` a la cabecera (en el SHELL del service worker; después, `node scripts/sw-version.mjs`).
2. `html-a-contenido.mjs`: `pintaConcepto` acepta `ilus` en el lugar de `imgs` sin cambiar el resto del HTML (las clases que leen las pruebas siguen iguales).
3. `assets/repaso.js`: enlace leyenda ↔ llamada; nada más.
4. Pruebas nuevas en `tests/`:
   - `identidad.test.mjs`: toda unidad tiene `identidad.json`; recalcula el contraste de cada pareja en los dos temas (texto ≥ 4,5, gráfico ≥ 3, tinta común sobre lámina ≥ 7) y compara las tintas de una misma asignatura (distancia OKLab ≥ 0,08).
   - `ilus.test.mjs`: cada SVG es válido, sin `<script>`, `<foreignObject>`, `<image>`, URLs ni colores fijos fuera de `fijo-*`; tiene `<title>` y `<desc>`; el número de llamadas `data-n` coincide con la leyenda; cada imagen de `imgs` está pintada o sustituida.
   - `referencias.test.mjs`: lo de 5.3.
   - Las de siempre siguen en verde: `fuentes`, `sesion`, `amplia`, `indica`, `preguntas`, `sin-emoji`, `seguridad` (`node scripts/csp.mjs` tras tocar scripts en línea).
5. Atkinson Hyperlegible Next: subconjunto, `@font-face`, respaldo recalculado; Fraunces: comprobar ejes y, si hace falta, nuevo subconjunto.

### 5.5. Fases y orden

| Fase | Qué | Esfuerzo estimado |
|---|---|---|
| 0 | Visto bueno del usuario a este documento (paletas, tipografía, piloto). Decisión pendiente: anillo de navegación (1.6) | — |
| 1 | Sistema común: `cuaderno.css`, `asignaturas.css`, motivos, fuentes, generador (5.4) y pruebas | 2–3 sesiones |
| 2 | Unidad piloto completa (apartado 6) y revisión en navegador a 360, 390 y 1280 px en los dos temas | 2 sesiones |
| 3 | Ajustes del sistema con lo aprendido en el piloto | 1 sesión |
| 4 | Resto de Bio (bio4, bio2, bio1): mismo lenguaje molecular, comprueba la diferencia dentro de una asignatura | 3–4 sesiones |
| 5 | Fisio (fisio4, fisio2, fisio3, fisio1, fisio5): la más ilustrada | 5–6 sesiones |
| 6 | Lab (lab1 con su catálogo, lab2) | 2–3 sesiones |
| 7 | Gest (gest3, gest1, gest2) | 3 sesiones |
| 8 | IPE (los 8 temas, de más a menos imágenes: ipe-tema2, ipe-tema10, ipe-tema1, ipe-tema5, ipe-tema4, ipe-tema13, ipe-tema11, ipe2) | 4–5 sesiones |
| 9 | Inglés | 1 sesión |
| 10 | Control de calidad global (apartado 7) y, con aprobación, retirada de las imágenes sustituidas | 1–2 sesiones |

Total: unas 25–30 sesiones. Hay 350 imágenes que sustituir (bio2 11, bio3 37, lab1 49, fisio2 14, fisio3 19, fisio4 25, gest3 74, ipe-tema1 26, ipe-tema2 31, ipe-tema4 14, ipe-tema5 15, ipe-tema10 27, ipe-tema11 1, ipe-tema13 7) y unas 200 láminas que dibujar, porque muchas imágenes se agrupan en una lámina y las unidades sin imágenes también reciben las suyas. El orden de cada asignatura pone primero lo que tiene examen más cerca según la agenda; si el usuario prefiere otro, se cambia sin tocar nada más.

Regla para no romper el estudio: cada unidad se trabaja en una rama y la versión publicada sigue siendo la de hoy hasta que el usuario apruebe la nueva. Nada se publica sin su visto bueno.

---

## 6. Unidad piloto: bio3

**Recomendación: bio3 (Tema 4 · Ácidos nucleicos y enzimas asociadas).** Después, bio4 como segunda unidad, para comprobar en seguida la diferencia entre dos temas de la misma asignatura.

Por qué bio3 y no gest3 ni bio4:

1. **Pone a prueba todo el encargo a la vez.** 37 imágenes que sustituir (§5 del documento fundamental), referencias de diapositiva limpias y numéricas en todos los conceptos (§7), contenido molecular donde un error científico se nota (§6) y 12 bloques de naturaleza distinta: estructura, proceso, tabla, mecanismo (§9, composición variable).
2. **Es la que más gana con la ilustración.** La replicación, la transcripción y la traducción se entienden mal solo con texto; las láminas acumulativas de la burbuja de replicación son el mejor ejemplo de «ilustración que enseña».
3. **Tiene uso inmediato.** El tema 4 entra en la recuperación de Biología del 21 de diciembre. El piloto se prepara en una rama y no sustituye la página publicada hasta que el usuario lo apruebe: si no llega a tiempo, el estudio no se toca.
4. **Sus niveles están bien asignados** (48 imprescindibles, 8 importantes), así que también se comprueba cómo convive el nivel con la nueva jerarquía.

Por qué no las otras: gest3 tiene 74 imágenes, pero casi todas son capturas de texto de diapositiva, así que pondría a prueba la composición documental más que la ilustración científica. bio4 no tiene imágenes que sustituir y todos sus conceptos están en `lv:2`, así que no prueba ni la sustitución ni la jerarquía de niveles.

Qué se entrega en el piloto: `bio3/repaso/identidad.json`, las 17 láminas de su ficha en `bio3/repaso/ilus/`, la página regenerada, las pruebas en verde y capturas a 360, 390 y 1280 px en papel y noche.

---

## 7. Control de calidad

Cada punto del apartado 12 del documento fundamental, convertido en un criterio que se puede medir. Se rellena una tabla por unidad (sí/no y prueba) antes de dar la unidad por terminada.

| # | Criterio del documento fundamental | Cómo se mide | Aprobado si |
|---|---|---|---|
| 1 | Cada asignatura tiene identidad exclusiva | Su firma, su motivo, su portada y su voz están en `asignaturas.css` | Las 8 tienen los cuatro, y las firmas están a ≥ 0,08 en OKLab entre sí |
| 2 | Cada unidad tiene dirección artística independiente | `identidad.json` con paleta, composición, separador y emblema; su ficha del apartado 3 | Las 23 lo tienen; ninguna pareja de una misma asignatura comparte composición principal **y** separador **y** familia de tinta |
| 3 | Paletas premium, variadas, diferenciadas, alusivas | Cada ficha explica de dónde sale el color; prueba `identidad.test.mjs` | Todas tienen origen en el contenido; tintas de una asignatura a ≥ 0,08 entre sí |
| 4 | Diversidad cromática real en el conjunto | Tabla del apartado 4 regenerada | Ninguna familia de tinta en más de 5 unidades; ninguna pareja de unidades con la misma combinación tinta + acento |
| 5 | Sin colores preestablecidos | Revisión: ninguna paleta copia el color de navegación de su asignatura ni la H-E de la marca | Cero coincidencias (distancia < 0,03) con `--<s>-base`, `--e-hema-*` y `--e-eos-*` |
| 6 | Unidades de una asignatura no son variaciones de una plantilla | Comparación lado a lado de las portadas y de un repaso de cada unidad de la asignatura, en 360 px | Difieren en al menos tres de: paleta, composición, estilo de ilustración, separador, emblema |
| 7 | Todas las imágenes originales sustituidas | `ilus.test.mjs`: cada `img` está en algún `sustituye`; `grep '<img [^>]*src="img/'` en las páginas generadas | 0 imágenes de diapositiva pintadas en los repasos |
| 8 | Cada ilustración aporta al aprendizaje | Cada lámina tiene leyenda con ≥ 2 llamadas o una secuencia de ≥ 2 pasos, y está citada en su concepto | 100 % de las láminas; ninguna sin leyenda |
| 9 | Representaciones científicamente correctas | Revisión de cada lámina contra la diapositiva y `docs/fuentes/<u>.txt` con una lista por lámina (nombres, número de elementos, orden, sentido de las flechas, proporciones relativas) firmada por quien revisa; en las moleculares, además: 5'→3', antiparalelismo, número de puentes | Cero errores abiertos. Cualquier duda se marca «sin verificar» y la lámina no se publica |
| 10 | Ilustraciones en la identidad de su unidad | `ilus.test.mjs`: sin colores fijos salvo `fijo-*`; solo clases `u-*` | 0 colores escritos a fuego |
| 11 | Referencias de diapositiva visibles y precisas | `referencias.test.mjs`; inspección en 360 px | Todo bloque y toda lámina muestran su referencia; ningún número inventado; texto ≥ 12 px y contraste ≥ 4,5 |
| 12 | Composición elegante, dinámica y funcional | Barrido en navegador a 360, 390 y 1280 px, papel y noche; Lighthouse móvil | Sin desbordes horizontales; Rendimiento ≥ 90, Accesibilidad ≥ 95, Buenas prácticas ≥ 95; CLS < 0,05 |
| 13 | Coherencia sin monotonía | La misma barra, los mismos papeles funcionales (1.2) y la misma navegación en todas; distintas portadas y láminas | Las 5 señales funcionales tienen el mismo color, icono y etiqueta en las 23 unidades |
| 14 | No se pierde contenido ni función | `node --test tests/` en verde (hoy 962); comparación del número de conceptos, `data-n`, `.prof-t`, definiciones, preguntas y secciones antes y después; prueba manual de buscador, filtros, «Tapar», tarjetas, plan, temporizador, lupa, «Lo domino» y progreso guardado | Mismos recuentos exactos; todas las funciones responden; ninguna clave de `localStorage` cambia |
| 15 | Evolución significativa respecto a la versión anterior | Capturas antes y después de portada, un bloque y una lámina por unidad, revisadas por el usuario | Visto bueno del usuario unidad a unidad |

Además, en cada unidad:

- **Contraste**: todas las parejas de su `identidad.json` medidas en los dos temas (texto ≥ 4,5:1, gráfico ≥ 3:1). Hoy, todas las de este documento cumplen: texto entre 5,00 y 8,70:1, gráficos entre 3,30 y 3,39:1, tinta común sobre lámina entre 14,17 y 15,29:1.
- **El color no va solo**: cada diferencia que se marca con color lleva también forma, símbolo, posición o palabra (revisión con el filtro de daltonismo de las herramientas del navegador, protanopía y deuteranopía).
- **Movimiento**: el resaltado de las llamadas usa solo `transform` y `opacity`, y con «reducir movimiento» es instantáneo.
- **Sin emojis** y sin imágenes de stock: `sin-emoji.test.mjs` y la prueba de SVG en verde.

Qué hacer si algo falla (del documento fundamental): si dos unidades se parecen, se cambia la dirección de una y se vuelve a medir; si se repiten familias, se mueve la tinta o el segundo color; si una lámina solo decora, se sustituye o se quita.
