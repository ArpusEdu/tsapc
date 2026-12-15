# El Boletín · cómo registrar una novedad

El Boletín es el sistema de novedades de Enfoque: botón con contador en la cabecera de la app, panel con lo no leído, aviso al entrar (solo para lo que lo merece), indicadores en asignaturas y unidades, y el historial en `app/#/boletin` (URL permanente: `novedades/`).

**Regla:** todo cambio que note quien estudia (material nuevo, un simulacro, una fecha, una función, un arreglo visible) se registra como novedad en el mismo commit que el cambio. Lo que no se ha publicado en `main` no se anuncia: si está en una rama, la entrada va como `borrador`.

## Archivos

| Archivo | Qué es |
|---|---|
| `app/novedades.json` | la fuente única: versiones de la app y entradas |
| `app/novedades.js` | lógica pura: validación, no leídas, aviso, caducidad, indicadores, filtros (también en Node) |
| `app/boletin.js` | interfaz: botón, panel, aviso, diálogo, indicadores, historial |
| `novedades/index.html` | redirección permanente a `app/#/boletin` |
| `scripts/novedad.mjs` | añade, publica y comprueba entradas |
| `tests/novedades.test.mjs` | valida la fuente y la lógica |

El estado de lectura vive en `tsapc:v2 › personal.novedades = { v: 1, desde, leidas: {id: fecha}, cerradas: {id: fecha} }`: entra solo en la copia de seguridad, y si llega roto se ignora lo que no se entiende.

## Pasos

1. `node scripts/novedad.mjs nueva <id> <categoría> "<título>"` añade un borrador con fecha de hoy.
2. Rellena a mano en `app/novedades.json`: `resumen` (una o dos frases), `detalle` si hace falta, `importancia`, `enlace`, `asignaturas`/`unidades`, `marca` y `caduca`.
3. `node scripts/novedad.mjs publicar <id>` lo pasa a publicado con la fecha de hoy (lo comprueba antes de escribir).
4. `node scripts/sw-version.mjs` y `node --test tests/`. Si el cambio toca la app, decide la versión (abajo).

`node scripts/novedad.mjs` sin nada comprueba la fuente y lista lo que hay.

## Campos de una entrada

| Campo | Obligatorio | Qué |
|---|---|---|
| `id` | sí | minúsculas, cifras y guiones; único y para siempre (el estado de lectura cuelga de él) |
| `titulo` | sí | hasta 90 caracteres |
| `resumen` | sí | hasta 240; lo que se ve en el panel y en el aviso |
| `detalle` | no | descripción ampliada; párrafos separados por una línea en blanco |
| `fecha` | sí | `AAAA-MM-DD`; una fecha futura no se ve hasta ese día |
| `categoria` | sí | `contenido`, `simulacros`, `materiales`, `agenda`, `herramientas`, `funciones`, `diseno`, `rendimiento`, `correcciones`, `comunicados` |
| `importancia` | sí | `informativa`, `relevante`, `importante`, `prioritaria` |
| `estado` | sí | `publicado` o `borrador` (el borrador no se ve en ningún sitio) |
| `asignaturas`, `unidades` | no | ids de `app/datos.js` |
| `version` | no | solo si la entrada es parte de una versión de la app |
| `enlace` | no | `{ "href": "gest3/simulacro/" , "texto": "Abrir el simulacro" }`; relativo a la raíz del sitio; las rutas de la app, `app/#/…` |
| `marca` | no | `nuevo`, `actualizado` o `simulacro`: pone el indicador en sus unidades (y su asignatura). Úsalo con moderación |
| `caduca` | no | último día en que puede salir el aviso al entrar; en el historial sigue siempre |
| `imagen` | no | `{ "src": "ruta.png", "alt": "…" }` |
| `commit` | no | el commit que lo publicó, para poder comprobarlo |

## Qué hace cada importancia

- **Informativa**: solo en el panel y el historial. Si es anterior a la primera visita de esa persona, ya cuenta como leída.
- **Relevante**: además, avisa al entrar durante 7 días.
- **Importante**: avisa al entrar hasta que se lee, se cierra o caduca.
- **Prioritaria**: avisa en un diálogo (el único modal). Solo para algo que cambie lo que hay que hacer: un examen que se adelanta, un error en el material.

El aviso agrupa todo en una tarjeta, sale una vez y se recoge al cambiar de pantalla; lo no leído sigue en el contador. Un indicador dura 14 días desde la fecha o hasta que se entra en la unidad (o se marca leída).

## Versiones de la app (SemVer)

`MAYOR.MENOR.ARREGLO`, en `versiones` de `app/novedades.json` (la primera de la lista es la actual; se ve al pie del Boletín y en Mi mesa).

- **MAYOR**: cambia la app entera o la forma de guardar los datos (una migración de `tsapc:v2`).
- **MENOR**: funciones nuevas o cambios de diseño que se notan.
- **ARREGLO**: correcciones y rendimiento.
- **El contenido académico no sube versión**: una unidad, un simulacro, un material o una fecha nueva es una novedad sin `version`. En el historial cae dentro de la versión vigente ese día.

No es la versión del service worker (`VERSION` de `sw.js`), que es una huella del contenido y cambia con cualquier archivo.

Las versiones 1.0.0 a 1.3.1 se numeraron después (`"retroactiva": true`), cada una sobre un commit real de `main` y con su fecha: 1.0.0 `30930ed` (15-nov, marca Enfoque), 1.1.0 `79e2022` (17-nov, método en ratos), 1.2.0 `e3edb30` (29-nov, mapa del tema), 1.3.0 `cca4efe` (8-dic, agenda propia, lupa, sin emojis), 1.3.1 `4bbd6dd` (10-dic, sin saltos al cargar). Lo anterior a la 1.0.0 (la etapa «Corte») no lleva número. La 1.4.0 (15-dic) es la del Boletín.

## Privacidad

El repositorio es público: sin el nombre del centro, sin apellidos de profesores, sin nombres de alumnos y sin rutas personales. `tests/novedades.test.mjs` lo vigila en parte.

## Centro 3D

El centro no pinta el Boletín: sus botones de simulacro ya salen de `app/datos.js`, así que un simulacro nuevo aparece allí sin tocar nada. Si una novedad cambia la agenda, una profesora o una unidad, se actualiza también el centro, como siempre.
