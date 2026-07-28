---
name: fixer
description: Arreglo de bugs en el sitio de Prisma, Escuela de Talentos Múltiples (proyecto-primaria — Node + Express 5, cinco páginas estáticas, formulario de contacto que manda correo por Gmail, SIN base de datos). Usar cuando algo se comporte mal o deje de funcionar; "hay un bug", "no funciona", "se rompió", "no anda", "sale un error", "el formulario/correo/la galería/el video falla", "no carga la página", "arregla X", "¿por qué pasa X?", errores 4xx/5xx o páginas rotas — y SIEMPRE que otra sesión, otro modelo o un documento afirme que algo "ya está arreglado" y haya que comprobarlo. NO usar para agregar funciones o páginas nuevas, ni para revisar el diseño visual.
---

# Fixer — cómo arreglar un bug en el sitio de Prisma

Manual de arreglo de bugs para **este proyecto**, con sus comandos reales.
Raíz: `E:\Proyectos\Claude\proyecto-primaria` (Windows, desarrollo).
Node + Express 5, cinco páginas estáticas en `public/`, un solo endpoint de
API, y **ninguna base de datos**.

El `CLAUDE.md` del proyecto tiene la estructura, la paleta y la guía de git.
Esta skill tiene lo otro: **cómo se reproduce, cómo se verifica y qué parece
bug sin serlo.**

## Lo primero que hay que entender de este proyecto

**No hay base de datos. Si el correo no sale, el mensaje se pierde.**

En un sitio con base de datos, un fallo de correo es una molestia: el dato
quedó guardado. Aquí no. El formulario valida → manda correo → responde. Si
falla en medio, lo que escribió esa persona **no queda en ningún lado**.

Por eso, cualquier bug que toque `routes/contacto.js` o `lib/mailer.js` es
**alta prioridad**: no se pierde una comodidad, se pierde un mensaje de un
padre de familia que quería inscribir a su hijo.

## El ciclo — sin saltarse pasos

```
Reproducir → Causa raíz → Arreglo mínimo → Evidencia → Commit → Reporte fiel
```

## Paso 1 — Reproducir primero

**El bug tiene que pasar frente a ti antes de tocar nada.** Si no lo puedes
reproducir, todavía no lo entiendes — sigue investigando, no "arregles" a
ciegas.

Levantar el servidor (puerto 3001):

```bash
cd E:\Proyectos\Claude\proyecto-primaria
npm run dev     # con --watch: reinicia al editar .js (NO al editar .env)
npm start       # igual, sin watch
```

Salida esperada al arrancar — si no aparece, ese es tu primer dato:

```
◇ injected env (4) from .env // tip: ⌁ auth for agents [www.vestauth.com]
Prisma en http://localhost:3001
```

Esa primera línea rara **no es un error**: es el aviso de dotenv v17 diciendo
que cargó las 4 variables del `.env`. Si dice un número menor a 4, ahí está
tu bug.

**Dónde se ven los logs y los errores:**

| Dónde | Qué se ve |
|---|---|
| Terminal donde corre el server | **el único log del proyecto — NO hay archivo de log.** Los mensajes reales del código empiezan con `No se pudo enviar el correo:` o `Falló el envío del correo de contacto:` |
| Navegador → DevTools → Network | el JSON real de la respuesta del formulario, con su código HTTP |
| Navegador → DevTools → Console | errores de JavaScript del front (`partials.js` arma el nav y el footer) |

Si corres el server en segundo plano, redirige la salida a un archivo o te
quedas sin el único log que existe.

## Paso 2 — Causa raíz, no síntoma

Pregunta "¿por qué?" hacia atrás hasta llegar al código que **decide**, no al
que muestra el error. Mapa de este proyecto:

| Si el síntoma está en… | El que decide vive en… |
|---|---|
| el formulario rechaza datos buenos | `lib/validate.js` (los topes, la regex de correo, las listas de motivo/turno/grado) |
| el correo no llega o falla | `lib/mailer.js` (credenciales, transporte, armado) — y el `.env` |
| la respuesta del formulario | `routes/contacto.js` (decide 200 / 400 / 502 / 503) |
| una página no carga o carga otra | `server.js` (el orden: `/api` va ANTES del estático, y el 404 al final) |
| el nav o el footer no aparecen | `public/js/partials.js` + `public/partials/*.html` |
| se ve mal pero funciona | `public/css/styles.css` — eso no es bug de servidor |

Verifica la causa antes de escribir el arreglo: predice qué pasaría si tu
teoría es cierta, y compruébalo.

## Paso 3 — Arreglo mínimo

Arregla la causa, no maquilles el síntoma. **Nada de refactors oportunistas:**
el "ya que estamos aquí" es la forma clásica en que un arreglo rompe otras dos
cosas.

Cuidado especial con dos piezas que se ven inocentes:

- **La regex de correo de `lib/validate.js` rechaza espacios A PROPÓSITO.** El
  correo de quien escribe se usa como `replyTo` en el mensaje; un correo con
  espacio o salto de línea permitiría inyectar cabeceras. Si "arreglas" esa
  regex para ser más permisiva, abres un hoyo.
- **`esc()` en `lib/mailer.js`** escapa el texto de la persona antes de meterlo
  en el HTML del correo. No lo quites ni lo saltes al agregar un campo nuevo.

## Paso 4 — Probar con evidencia

**"Debería funcionar" está prohibido.** Estos comandos están verificados el
2026-07-27 con su salida real.

**El sitio responde:**
```bash
curl -s -o /dev/null -w "HTTP %{http_code}\n" http://localhost:3001/
# → HTTP 200
```

**La validación rechaza lo malo** (batería de humo, no manda ningún correo):
```bash
curl -s -X POST http://localhost:3001/api/contacto -H "Content-Type: application/json" \
  -d '{"nombre":"","correo":"malo","motivo":"","mensaje":"corto"}'
# → 400 con un mensaje por campo:
# {"ok":false,"errores":{"nombre":"Escribe tu nombre completo.","correo":"Revisa
#  el correo: no parece una dirección válida.","motivo":"Elige el motivo de tu
#  mensaje.","mensaje":"Cuéntanos un poco más (mínimo 10 caracteres)."}}
```

**El honeypot atrapa robots** (tampoco manda correo — es el caso seguro para
probar el endpoint sin llenar de mensajes la bandeja):
```bash
curl -s -X POST http://localhost:3001/api/contacto -H "Content-Type: application/json" \
  -d '{"sitioWeb":"soy-un-robot","nombre":"Bot","correo":"bot@bot.com","motivo":"Otro","mensaje":"mensaje de robot"}'
# → {"ok":true}   ← y NO sale ningún correo. Así debe ser.
```

**El correo de verdad** (esto SÍ manda un mensaje real, úsalo con criterio):
```bash
node scripts/probar-correo.js
```
Verifica credenciales contra Gmail y manda un correo de prueba. Trae
diagnóstico propio para los errores comunes (contraseña con espacios,
contraseña normal en vez de la de aplicación, red que bloquea el puerto).

**Las pruebas automáticas:**
```bash
npm test
# → ✔ smoke (2.09ms) · pass 1 · fail 0
```

⚠️ **Ese verde no significa nada.** `tests/smoke.test.js` es un solo
`assert.ok(true)`. Existe para que el comando exista, no para probar el sitio.
**Nunca reportes "los tests pasan" como evidencia de que un bug quedó
arreglado** — en este proyecto la evidencia es el curl y el ojo humano.

**Los acentos y la ñ se revisan EN EL NAVEGADOR, nunca por curl.** Desde
PowerShell, curl manda y muestra los acentos mal codificados y parece un bug
de la app sin serlo (se ve como `HTTP 200 ▒ 14537 bytes`). El sitio está lleno
de acentos: "Múltiples", "Educación", "1.er grado".

## Comportamientos que PARECEN bugs y no lo son

- **Una ruta que no existe devuelve la PORTADA con código 404.** Verificado:
  `/no-existe-esta-pagina` responde `HTTP 404` y 14537 bytes — exactamente el
  mismo tamaño que la portada. **Un enlace mal escrito NO se ve roto en
  pantalla**: se ve el inicio del sitio y parece que "funciona". Si estás
  cazando un enlace malo, míralo en Network o con
  `curl -o /dev/null -w "%{http_code}"`, jamás a ojo.
- **El honeypot responde `{ok:true}` sin mandar nada.** Intencional. No es
  "se pierden mensajes".
- **Turno y grado inválidos NO dan error**: se descartan en silencio y el envío
  sigue (`lib/validate.js`). Es a propósito — son campos opcionales.
- **503 con "el envío de correo todavía no está configurado"**: falta
  `SMTP_APP_PASSWORD` en el `.env`. No es un bug del código, es configuración.
- **502 con "no pudimos enviar tu mensaje"**: Gmail rechazó o la red falló.
  Corre `node scripts/probar-correo.js` para el diagnóstico detallado.

## Contra el "ya quedó"

Cuando otro modelo, otra sesión o un documento diga que algo ya está
arreglado: **pide la evidencia.** ¿Qué comando corrió? ¿Qué salida dio? ¿Se
ejercitó el caso que fallaba? Sin salida que lo demuestre, se trata como **no
arreglado** y se verifica de nuevo.

En este proyecto eso es más importante que en otros, porque `npm test` da
verde siempre. Un "ya lo probé" respaldado solo por los tests no vale.

## Reporte fiel

- Si la prueba falla, se dice con la salida completa — no se esconde, no se
  suaviza, no se promete que "es un detalle".
- Un arreglo sin caso de verificación es una hipótesis con buen marketing.
- Si después de dos intentos serios la causa no aparece, se dice honestamente y
  se documenta lo ya descartado. Eso también es avance.
- **Commit al terminar.** El proyecto va en 8 commits (📅 al 2026-07-27) y
  **no tiene respaldo fuera de este disco** — no hay remoto configurado. Un
  arreglo sin commitear es un arreglo que se puede perder.

## Idioma

Todo texto que salga de esta skill — respuestas, mensajes de error, textos de
UI, comentarios de código, commits y docs — va en español neutro de
México/LATAM (tuteo), JAMÁS voseo. Formas prohibidas → correctas:
contame→cuéntame, necesitás→necesitas, escribí (imperativo)→escribe,
elegí→elige, probá→prueba, podés→puedes, querés→quieres.
