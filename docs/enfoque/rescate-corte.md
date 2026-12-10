# Rescate de Corte

Revisión del material recuperado del Codespace (el Codespace se borró el 2026-12-10; su contenido está en un archivo local, fuera del repo), hecha el 2026-12-02. Solo se han leído los textos (`.md`, `tokens.css`); ni imágenes ni `qa/`. Lo que no se ha podido comprobar en el código va marcado **sin verificar**. No se copian nombres de profesores, centro ni correos.

## 1. Qué era Corte

«Corte» (firma «corte · 4 µm») fue el nombre de trabajo del rediseño de «Mi carrera TSAPC», del 2026-11-02 al 2026-11-13, cuando pasó a llamarse **Enfoque**. Quería pasar de una web de apuntes a una app de estudio con identidad de laboratorio.

Versiones de la dirección:
- **v1** (2026-11-02): histología clásica. Eosina y hematoxilina sobre parafina, casetes B-01…B-12, racha del procesado de una muestra. El usuario la rechazó por sosa.
- **v2 «fluorescencia»** (2026-11-02): microscopio confocal, fondo casi negro, un canal de luz por asignatura, un «espécimen» generativo por unidad, Agenda como gel y placa de 96 pocillos. El usuario la rechazó («sosa, inentendible»).
- **v3 «Mi carrera»** (2026-11-03): clara, cálida, un mundo ilustrado por asignatura. No se llegó a construir.
- **v4** (2026-11-03, la aprobada): **«los espacios son 3D y lo que se lee es cuaderno»**. Pasillo con puertas por asignatura y salas con un objeto por unidad, más el cuaderno 2D. Rondas 2 y 3 sobre la maqueta (navegación como máquina de estados, salas separadas para Bio y Lab).

Fases de los encargos: 0 Dirección · 1 Datos · 2 Sistema de diseño · 3 Pantallas · 4 Estudiar mejor · 5 Movimiento · 6 Portada y extras · 7 Migrar unidades · 8 Cierre · 9 App descargable · 10 Revisión y seguridad.

## 2. Fases: qué pedían y cómo están hoy

| Fase | Qué pedía | Estado hoy | Evidencia |
|---|---|---|---|
| 0 · Dirección | maqueta para aprobar | **hecho** (v4 aprobada) | `docs/corte/fase-0-direccion.md`, `docs/corte/DESIGN.md` |
| 1 · Cimientos de datos | `tsapc:v2`, migración sin borrar, copia completa, `sw.js` con cachés separados, `persist()`, página sin conexión | **hecho** | `assets/store.js`, `assets/copia.js`, `sw.js`, `offline.html`, `assets/sw-register.js` (`navigator.storage.persist`), `tests/store.test.mjs`, `tests/copia.test.mjs`, `tests/sw.test.mjs` |
| 1 · Validador de `agenda.json` con última copia válida | validador propio, mismo en Node y navegador | **pendiente** (no se encuentra validador; sin verificar del todo) | — |
| 2 · Sistema de diseño | tokens, capas, fuentes locales, componentes, iconos, muestra | **hecho** | `assets/corte/*`, `docs/corte/sistema/index.html` |
| 3 · Pantallas | Hoy, Agenda, Asignaturas, Unidad, Errores, Mi mesa, barra inferior, View Transitions, copia, instalar | **hecho** | `app/app.js` (rutas `#/hoy`, `#/agenda`, `#/asignaturas`, `#/unidad`, `#/errores`, `#/mesa`; `startViewTransition`), `app/index.html` |
| 3 · Riel lateral en escritorio | riel compacto ≥ 768 px y ampliado ≥ 1200 px | **sin verificar** (no hay «riel» en `app/app.css`) | — |
| 3b · Agenda | horario, calendario mes/curso, LCD, entregas tachables | **hecho** | `app/app.js` (`pAgenda`, `horario`, `calendario`, vista «Curso», `.lcd`), `personal.entregadas` |
| 3b · Exportar .ics | archivo en el navegador, sin servidor | **pendiente** | sin rastro de `.ics`/`VCALENDAR` |
| 3b · Correcciones y recordatorios propios | lo personal gana sin tocar lo compartido | **pendiente** | — |
| 4 · Estudiar mejor | bancos con id estable, barajar, sin contestar, falladas, modo examen con historial, mazo de errores, SM-2 | **hecho** | `scripts/extraer-preguntas.mjs`, `app/preguntas/*.json`, `app/quiz.js`, `app/sm2.js`, `app/estudio.js`, `tests/quiz.test.mjs` |
| 5 · Movimiento | puerta única `mov()`, 10 interacciones, estados | **hecho en gran parte** | `app/mov.js`, `tests/mov.test.mjs`, colección en Mi mesa (`estamparColeccion`). El `fase5/avance.md` del Codespace se quedó al 0 %, pero el código existe |
| 5 · Lupa con pulsación larga (n.º 9) | término con su definición, solo si está en los datos | **pendiente** | — |
| 5 · Sonido opcional | Web Audio, apagado por defecto | **pendiente** | solo `beep()` del temporizador en repasos viejos |
| 6 · Portada 3D | microscopio/pasillo 3D con alternativa | **hecho** (como centro 3D) | `centro/index.html`, `centro/tres.js`, «Ver sin 3D» |
| 6 · Vídeo HyperFrames de bienvenida | 20 s, audio local gratis | **pendiente** (la guía `app/bienvenida.js` cubre la bienvenida) | — |
| 6 · Mapa Graphify del temario | grafo de conceptos entre asignaturas | **a medias**: hay mapa por tema, no entre asignaturas | `app/mapa.js` |
| 7 · Migrar unidades | todo al sistema, fuera fuentes de Google y código en línea | **a medias** | repasos y simulacros con plantilla Enfoque (`assets/repaso-enfoque.css`, `assets/simulacro-enfoque.*`). Aún cargan Google Fonts: `index.html` (portada antigua), `bio3/aprende`, `bio3/entender`, `ingles1/examen`, `ingles1/examen-vocabulario`, `ingles1/simulacro-vocabulario`, `ingles1/vocabulario`, `lab1/banco`, `lab1/tabla-periodica`, `lab1/test-50`, `lab1/test-50-b` |
| 7 · Un espécimen por unidad | dibujo propio de cada unidad | **a medias / sin verificar** | `assets/especimen.js` existe; no se ha comprobado qué dibuja |
| 8 · Cierre | Lighthouse, extremo a extremo, DESIGN.md | **a medias** | DESIGN.md sí; Lighthouse actual **sin verificar** |
| 9 · App descargable | PWA instalable con manifest, iconos, botón Instalar y guía | **hecho** | `manifest.webmanifest`, `app/manifest.webmanifest`, `assets/enfoque/icon-*.png`, botón «Instalar Enfoque» y guía en Mi mesa |
| 9 · APK propio (TWA) | gratis pero necesita `assetlinks.json` en dominio propio | **pendiente / poco viable** en GitHub Pages | — |
| 9 · Tiendas | Play 25 $, App Store 99 $/año | **descartado** (de pago) | — |
| 10 · Seguridad | XSS, SW, SRI, CSP por meta, `Referrer-Policy`, datos personales | **a medias** | XSS y SW arreglados según `seguridad-2026-11-09.md`; no hay `Content-Security-Policy` ni `Referrer-Policy` en ningún HTML; quedan scripts en línea (≈ 45 páginas con `<script>` en línea) |

Recuento (23 filas): **9 hechas** (la 5 «en gran parte») · **5 a medias** · **7 pendientes** · **1 sin verificar** · **1 descartada**.

## 3. Ideas que merece la pena rescatar (adaptadas a Enfoque)

| # | Idea | De dónde | Cómo encajaría hoy | Tamaño |
|---|---|---|---|---|
| 1 | **Exportar a mi calendario (.ics)**: exámenes y entregas pendientes, `UID` estable (`{id}@enfoque.tsapc`) para que al reimportar no se duplique, `TZID=Europe/Madrid`, avisos a −1 día y −2 h; clases opcionales. Solo fechas que dio el usuario | `arquitectura-v2.md` §2.8, encargo v1 (Agenda) | botón en Agenda y Mi mesa; función pura en `app/logica.js` con prueba | M |
| 2 | **Correcciones personales y recordatorios propios**: la estudiante cambia hora o unidades de un evento y gana lo suyo sin tocar `agenda-2026-27.json`; si la clase lo cambia después, se avisa «Tu fecha… · La clase dice ahora…». Las huérfanas no se borran | `arquitectura-v2.md` §3.2–3.3 | `tsapc:v2` › `personal`; claves nuevas deben pasar `PERMITIDAS` de `assets/copia.js` | M |
| 3 | **Lupa con pulsación larga** sobre un término, solo con la definición literal de la profe y su diapositiva | encargo v1 (n.º 9), encargo Fase 5 | repasos y práctica; directriz en `docs/enfoque/interacciones.md` §5 | M |
| 4 | **Estados y microtextos completos** (vacío, sin conexión, error de guardado, versión nueva que no interrumpe un examen) | `interacciones.md` §7 y §10 | directriz en `docs/enfoque/interacciones.md` §1; comprobar `assets/sw-register.js` | S |
| 5 | **Progreso con forma además de color** (vacío · mitad · lleno con marca, y texto accesible) | `marca-corte.md` §1.3 | `.bloques` y barra de Unidad; regla añadida a marca.md | S |
| 6 | **«En clase: Bio · termina en 25 min»** en Hoy y en el horario | encargo v1 (Agenda) | `app/app.js` (`horario`), con la línea de «ahora» que ya existe | S |
| 7 | **«¿Qué temas entran?»** cuando un examen no trae unidades: la estudiante elige y queda como corrección suya | `arquitectura-v2.md` §2.7 y §5.1 | Hoy y Unidad; hoy ya se marcan los bloques que entran si el examen los trae | S |
| 8 | **Sonido opcional apagado por defecto** e interruptor de háptica | `interacciones.md` §8–9 | Mi mesa + `app/mov.js` (`M.sentir`) | S |
| 9 | **Seguridad pendiente de la Fase 10**: CSP y `Referrer-Policy` por meta, sacar scripts en línea, fuentes locales en las 11 páginas con Google Fonts (privacidad), *reviver* anti-`__proto__` al leer JSON en los repasos | `seguridad-2026-11-09.md`, encargo v1 Fase 10 | páginas antiguas y `index.html`; las fuentes ya están en `assets/corte/fuentes/` | L |
| 10 | **Validador de `agenda.json`** con tolerancia por evento y última copia válida guardada | `arquitectura-v2.md` §3.4 | `app/logica.js` + `tests/`; protege a la clase de un JSON mal editado | M |
| 11 | **Desenfoque de doble capa** para el «subir de aumento» sin tirones | `interacciones.md` §0.4 | ya integrado en DESIGN.md | S |
| 12 | **Mapa del temario entre asignaturas** (conceptos que se repiten: tinciones, riesgos, células…) | encargo v1 (Graphify), Fase 6 | ampliación de `app/mapa.js`; solo conceptos de la profe; SVG propio, sin librerías nuevas | L |
| 13 | **Momentos de sala en el centro 3D** ligados al temario (p. ej. el entrenador de compresiones a 100–120/min de IPE 5 que pedía `especimenes.md`, el cariotipo de Bio 2) y técnicas baratas de `sorprender.md` (luz pintada en canvas, sombras de contacto, etiquetas editoriales en vez de píldoras con desenfoque) | `especimenes.md` §16, `v4/sorprender.md` | `centro/tres.js`; el ritmo 100–120/min solo si está en el PDF de IPE 5 (**sin verificar**) | L |
| 14 | **Prueba con una persona daltónica** de los colores de asignatura | `marca-v2.md` §8 | antes de dar por cerrada la Agenda | S |

Las cinco más valiosas: 1 (.ics), 2 (correcciones y recordatorios), 9 (seguridad y fuentes locales), 3 (lupa con definiciones de la profe) y 10 (validador de la agenda).

## 4. Descartadas y por qué

- **Dirección «fluorescencia»** (fondo negro, canales de emisión, glow, `mix-blend-mode`, Mona Sans y Martian Mono): sustituida por DESIGN.md y marca.md; el usuario la rechazó.
- **Paleta v1 eosina/hematoxilina para todo** y «las 12 unidades sin color propio»: choca con «una asignatura, un color» de DESIGN.md.
- **Rachas** (procesado de parafina, «pila Z», «planos adquiridos») y cualquier contador de días: marca.md prohíbe rachas, niveles y puntos.
- **Firma «corte · 4 µm» y códigos de casete B-01…B-12**: eran de la marca Corte; hoy manda el portaobjetos con código de asignatura («BIO 2»).
- **Saludo con nombre** («Hola, Ana»): no aporta y es un dato personal más en el dispositivo; se puede reconsiderar si el usuario lo pide.
- **Tiendas de apps** (Google Play, App Store) y **dominio propio**: de pago.
- **Componentes Premium de Skiper UI**, **Spline** con cuenta, **HeyGen**: de pago o con cuenta.
- **Vídeo HyperFrames con voz y música generadas**: no es de pago, pero añade peso y no es contenido de la profe; queda como opcional de baja prioridad.
- **Microtextos con cifras de ejemplo** («Doce tarjetas, unos ocho minutos», «34 secciones»): inventados; solo valen con datos reales calculados.
- **Mostrar nombres de profesores**: no se copian a ningún documento nuevo (regla de este rescate).
- **Modo examen solo el día anterior**: hoy se ofrece siempre en la práctica; restringirlo quitaría una opción útil. Sin decisión del usuario, no se cambia.

## 5. Conflictos con lo actual (gana lo actual)

| Material viejo | Lo actual | Qué se hace |
|---|---|---|
| Nombre «Corte», «Mi carrera» | «Enfoque» (marca.md) | Enfoque |
| Eosina como acción y como color de asignatura (v1) | eosina solo de marca; acción en hematoxilina/lámpara (marca.md) | marca.md |
| Canales fluorescentes y fondo #07060C (v2) | colores de DESIGN.md, temas papel y noche | DESIGN.md |
| Tipografías Mona Sans, Martian Mono, IBM Plex Mono; «fuera Caveat» (v1) | Fraunces, Atkinson, Atkinson Mono y Caveat una vez por pantalla | DESIGN.md + marca.md |
| Arquitectura de varias páginas (MPA) (`arquitectura-v2.md` A1) | SPA con rutas hash en `app/` (CLAUDE.md) | SPA |
| GSAP para las interacciones (v1, v2) | Fase 5: sin librerías nuevas, WAAPI y View Transitions por `app/mov.js` | `mov.js` (GSAP solo en el centro 3D, local) |
| Barra de 4 pestañas con «Mi espacio» (v3) | Hoy · Agenda · Asignaturas · Errores · Mi mesa | DESIGN.md |
| Microinteracciones ≤ 400 ms sin excepción (v1) | cambio de pantalla 450 ms y nota 800 ms aceptados | DESIGN.md |
| Racha (todas las versiones) | sin rachas (marca.md) | sin rachas. **Nota:** DESIGN.md y el código aún hablan de «la planta» (`app/logica.js`, `app/app.js`); conviene revisar que no funcione como racha (**sin verificar**) |
| Estados «Portaobjetos limpio», «Muestra mal fijada», «Sin red, pero el microscopio funciona» | marca.md: una palabra de marca por pantalla, sin juegos de palabras | textos llanos de `docs/enfoque/interacciones.md` |
| Profesores visibles en Unidad y en salas | — | se mantiene lo que ya hace la app; no se copia ningún nombre a la documentación |

## Integrado en las directrices

- `docs/enfoque/marca.md` (solo añadidos, marcados «(rescatado de Corte v2)»): 4 filas nuevas en la tabla de voz (sin contestar, error de guardado, plazo cerrado, semana tranquila); palabras prohibidas extra; fecha pasada sin dramas; imágenes que añada Enfoque con tinción, aumento y fuente; progreso con forma además de color.
- `docs/corte/DESIGN.md`: en «Movimiento», regla de desenfoque sin tirones (doble capa) y enlace a la nueva directriz de interacciones.
- `docs/enfoque/interacciones.md` (nuevo): estados con sus textos, coste del desenfoque, patrones de háptica, sonido opcional apagado por defecto, lupa con pulsación larga solo con definiciones de la profe y lista de comprobación de cada interacción.
- `docs/enfoque/plan-modalidades.md`: paso 6 en «Orden» y tabla «Rescatado de Corte» con 8 ideas pendientes, dónde irían y su tamaño.
- `docs/enfoque/rescate-corte.md` (este documento).
