## 1) Objetivo
- «Enfoque» (repo tsapc): PWA estática de estudio para un ciclo de técnico de laboratorio y anatomía patológica, publicada en GitHub Pages desde `main`. Proyecto al ~99 %.
- Después: rediseño integral del cuaderno según `docs/enfoque/rediseno-cuaderno.md`. Es el documento FUNDAMENTAL y rige todo el diseño a partir de ahora.

## 2) Estado en que terminó
- Estado al 2026-12-14: `main` publicado con la agenda de enero a mayo (ver abajo). Antes: `origin/main` = `cf9f884`, que incluía estos commits:
  - `27d735d`: alcance de exámenes. Bio el 14-dic: tema 4 completo y parte del tema 5, límite «por confirmar» en `alcance.bio4.hasta`. IPE el 15-dic: temas 10 y 11 completos.
  - `552ff54`, `a10b9ef`, `4b09edd`: pulido de letra mono y de saltos de maquetación (CLS).
  - `3268366`, `4bbd6dd`: cabecera de repasos sin saltos; «unos 13 min».
- Tests: 962 de 962 en verde. `csp.mjs --comprobar` al día. Barrido en navegador (408 visitas): 0 errores.
- Checkout principal en `main`. Ramas `pulido`, `tanda2-restos` y `agenda-ene` ya integradas.
- Hecho el 2026-12-10/14:
  - Codespace borrado (2026-12-10). El rescate está en la rama local `respaldo-codespace` y en un archivo local fuera del repo.
  - Rutas `v2-codespace` corregidas en `docs/enfoque/` (ya no aparecen).
  - Agenda de enero a mayo: recuperación de Bio el 21-dic a las 18:00; Sostenibilidad, entrega el 14-ene y examen el 21-ene; Laboratorio, temas 4, 5 y 6 el 5-feb, 5-mar y 28-may.
  - Profesoras de Laboratorio: Amaia en prácticas (martes y jueves) y Raquel en teoría (viernes). El tema 3 lo evalúa Amaia. Los apuntes cuentan para nota.
  - Centro 3D sincronizado con todo lo anterior.
  - Arreglos de diseño en `.indica` y en el simulacro de gest3.
- Hecho en etapas anteriores (publicado):
  - Agenda: exámenes pasados ocultos; recordatorios y exportación .ics.
  - 8 unidades nuevas: gest3, bio4, fisio5, ipe-tema1, ipe-tema2, ipe-tema10, ipe-tema11, ipe-tema13.
  - Seguridad: CSP con hashes y fuentes locales.
  - Lupa de términos: 163.
  - Fase 7: páginas antiguas pasadas al sistema.
  - Sin emojis: 13 iconos nuevos en el sprite.
  - Tandas «nada básico» 1 y 2: controles propios, `offline.html`, `404.html`, portaobjetos único.
  - Niveles por colores de Gestión (gest1/2/3): rojo y azul celeste = Imprescindible; rosa y tablas en negro = Importante; resto = Leer una vez.
  - `ipe-tema10`: campo `indica`. Diapositivas 11, 12 y 14 en lv1; la 16 en lv3.
  - Preguntas para clase de las 8 unidades nuevas: 274 revisadas, 32 corregidas.
  - Simulacro de gest3: 291 preguntas.
  - Centro 3D: objetos para gest3, bio4, fisio5 y 5 temas de IPE; red de seguridad `coverUnits`; traducción de ids agenda/centro.

## 3) Archivos y cambios
- `docs/corte/agenda-2026-27.json`: `alcance.bio4.hasta` (límite del tema 5 de Bio, «por confirmar»); alcance de exámenes.
- `docs/enfoque/rediseno-cuaderno.md`: documento de diseño fundamental (rediseño del cuaderno).
- `scripts/csp.mjs`: CSP con hashes; modo `--comprobar`.
- `scripts/sw-version.mjs`: versión del service worker (ejecutar antes de tests y commit).
- `scripts/diapositivas.mjs`: conserva `lv` e `indica`.
- `tests/sin-emoji.test.mjs`: control de emojis.
- `gest3/simulacro/`: simulacro de 291 preguntas.
- Documentos de diseño del rescate de Corte (sin verificar si están commiteados): `docs/enfoque/rescate-corte.md` (nuevo), `docs/enfoque/interacciones.md` (nuevo), `docs/enfoque/marca.md` (añadidos «rescatado de Corte v2»), `docs/corte/DESIGN.md` (regla de desenfoque), `docs/enfoque/plan-modalidades.md` (paso 6 y 8 ideas pendientes).
- Carpeta de archivo del Codespace, fuera del repo (local): 910 archivos, copia hecha antes de parar el Codespace. Sin verificar que siga intacta.
- Stash `agentes-pausados-fase7-y-preguntas` de sesiones anteriores: sin verificar si sigue existiendo. No usar `git stash`.

## 4) Intentos fallidos y por qué
- Bio e IPE no tienen código de colores. Se analizó con datos, no hay patrón, y no se cambiaron sus niveles.
- Los límites de uso de 5 horas y un login caducado interrumpieron agentes. Se reanudaron.
- Commits viejos rompieron tests porque se hicieron antes de ejecutar `sw-version.mjs`.
- Un hook bloquea `--force` y `branch -D`.
- La página de unidad del centro redirige a la app: solo la cubren los tests.
- `gh codespace cp` tardó más de 3 min, pero terminó bien.

## 5) Próximos pasos exactos, en orden
1. Usuario: decir qué examen recupera la recuperación de Bio del 21-dic.
2. Usuario: decir qué profesora pone los exámenes de los temas 5 y 6 de Laboratorio.
3. Hacer el resumen final al 100 %.
4. Usuario: cambiar el dato `alcance.bio4.hasta` cuando confirme el límite del tema 5 de Bio.
5. Probar en iPhone/Safari real (en espera del usuario).
6. Rediseño integral del cuaderno según `docs/enfoque/rediseno-cuaderno.md`: dirección artística por asignatura y por unidad o tema; ilustraciones didácticas en lugar de las imágenes de diapositivas; referencias exactas a diapositivas.
7. Pendiente de material: bio1, fisio1, gest1 y gest2 sin número de diapositiva (faltan los PowerPoint de la profe en `files/`). Sin verificar si sigue así.
8. Preguntar en clase las posibles erratas de fisio5: diapositiva 27 («nervio auditivo par VII», es el VIII) y diapositiva 64 («aldosterona reabsorbe K+»). El texto se mantiene literal.
9. No publicar nada nuevo sin OK del usuario. Cada vez que haya material nuevo en la carpeta del curso (local), ingerirlo.

Reglas vigentes: cada cambio relevante se registra como novedad del Boletín (`node scripts/novedad.mjs`, procedimiento en `docs/enfoque/boletin.md`); contenido de la profe copiado literal; sin emojis; nada que parezca básico; ejecutar `node scripts/sw-version.mjs`, `node scripts/csp.mjs` y `node --test tests/` antes del commit; finales de línea LF; no usar `git stash`; no hacer push sin OK; toda información nueva de la libreta se actualiza también en el centro 3D.
