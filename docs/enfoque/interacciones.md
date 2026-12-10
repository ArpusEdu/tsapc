# Enfoque · estados, sonido, háptica y comprobaciones de movimiento

Directriz complementaria de `docs/corte/DESIGN.md` (movimiento y `app/mov.js`) y de `docs/enfoque/marca.md` (voz). Rescatada y adaptada de la dirección Corte v2 (`design/corte/v2/interacciones.md` del Codespace, borrado el 2026-12-10; su contenido está en un archivo local, fuera del repo), quitando todo lo de «fluorescencia». Si algo choca con marca.md o DESIGN.md, mandan ellos.

## 1. Estados (textos llanos, siempre con una salida)

| Estado | Qué se ve | Texto | Movimiento |
|---|---|---|---|
| Vacío | `.estado` con icono del sprite y un enlace a lo que lo llena | Errores: «Nada por aquí todavía. Cuando falles una pregunta, aparecerá aquí para repasarla.» | ninguno o fundido |
| Sin conexión | píldora en la cabecera con punto que pasa de relleno a contorno (no solo color) | «Sin internet, pero lo que ya abriste sigue funcionando.» | entra y sale en 220 ms; en examen no se muestra |
| Error | el bloque afectado a `opacity .5`, ficha nítida encima con «Reintentar» | «No se ha podido cargar · Reintentar». Al guardar: «No se ha podido guardar. Tus respuestas siguen en este móvil.» | sin rojo, sin «¡Ups!» |
| Nueva versión | franja inferior con botón | «Hay una versión nueva de Enfoque. Actualizar (tus datos se conservan)» | nunca durante un simulacro ni en modo examen: espera a que termine |
| Cargando | el esqueleto actual | — | animación suave; con movimiento reducido, quieto |

Estado de la app hoy: los cuatro primeros existen en parte (`assets/sw-register.js` avisa de versión nueva; «Sin conexión» en `app/app.js`, `app/estudio.js`, `app/sesion.js`). Falta comprobar que la versión nueva no salta en mitad de un examen (sin verificar).

## 2. Coste del desenfoque

- `filter: blur()` animado solo en elementos pequeños (una tarjeta, una opción, el panel del día; ≈ 400 × 300 px como mucho), radio máximo 12 px, `will-change` solo durante la animación.
- Para pantallas completas, **doble capa**: una copia con desenfoque fijo encima de la nítida y se funde su `opacity`. Parece un enfoque y solo cuesta una composición. Es la forma de hacer el «subir de aumento» de marca.md sin tirones en Android modesto.

## 3. Háptica (ya existe `M.sentir(ms)` en `app/mov.js`)

Patrones cortos, nunca un zumbido largo:

| Nombre | Cuándo | Patrón |
|---|---|---|
| acierto | respuesta correcta | `10` |
| fallo | respuesta errónea | `[6, 50, 6]` |
| hecho | entrega marcada, pegatina nueva | `15` |
| tope | borde de un deslizamiento | `4` |

- iPhone no tiene `navigator.vibrate`: el eco es visual, un `scale(.985) → 1` de 90 ms, presente también en Android para que la respuesta no dependa del tacto.
- Truco del `<input type="checkbox" switch>` de iOS 18: comportamiento no documentado; solo como mejora progresiva y sin verificar en un iPhone real.
- En modo examen, nunca. Se puede apagar en Mi mesa (pendiente: hoy no hay interruptor).

## 4. Sonido opcional (pendiente; apagado por defecto)

- Interruptor «Sonido» en Mi mesa, desactivado de serie. Sin archivos: Web Audio sintetizado, gratis y sin conexión. Ganancia máxima 0,08: sonidos de instrumento, no de videojuego.
- Nada suena en modo examen, con la pestaña oculta ni antes del primer toque (el `AudioContext` se crea en el primer gesto).
- Tres sonidos como mucho: acierto (seno corto agudo, ~140 ms), fallo (triángulo grave descendente, ~160 ms, que no suene a «error») y hecho (clic corto). Nada de fanfarrias ni de sonido de «premio» (marca.md: sin gamificación).
- Los repasos antiguos ya traen un `beep()` propio para el temporizador (`bio1/repaso/index.html` y otros); al hacer esto, unificarlo en la misma puerta.

## 5. Lupa con pulsación larga (pendiente)

Mantener pulsado un término clave (en repaso, lectura o pregunta) abre una lupa con el término ampliado y su definición **solo si esa definición está en los datos de la unidad** (`contenido.json`, texto de la profe tal cual, con su diapositiva). Si no hay definición, no hay lupa: nunca se inventa. Siempre con alternativa sin gesto (tocar el término o un botón), y nada de esto en modo examen.

## 6. Comprobaciones antes de dar una interacción por buena

- [ ] Solo anima `transform`, `opacity`, `filter` o `clip-path` (DevTools › Rendering › Paint flashing sin repintados grandes).
- [ ] Pasa por `window.CorteMov` y se interrumpe con un segundo gesto sin saltos.
- [ ] Con `prefers-reduced-motion` es un fundido de 150 ms (o nada) y el estado final es idéntico.
- [ ] Con `data-examen="1"` no hay animación, sonido ni vibración.
- [ ] El estado se entiende sin color (forma, trama o texto) y con lector de pantalla.
- [ ] Va a 60 fps en un Android de gama baja con la CPU a 4× de ralentización.
- [ ] Nada se repite en bucle salvo la línea de «ahora», que se pausa fuera de la vista.
