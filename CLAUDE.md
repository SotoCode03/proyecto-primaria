# CLAUDE.md — proyecto-primaria (Prisma: Escuela de Talentos Múltiples)

## Qué es
Sitio institucional de una escuela primaria **ficticia** ("Prisma: Escuela de
Talentos Múltiples", inspirada en la teoría de Inteligencias Múltiples de
Howard Gardner), construido como proyecto final de la Licenciatura en
Pedagogía.

· Usuario: el sinodal/profesor que evalúa el proyecto (y, en el rol imaginado,
padres de familia visitando el sitio).
· Primera luz: portada cargando en `http://localhost:3001` con logo, nombre,
eslogan y menú de navegación funcionando.

## Estado actual
Sitio completo y funcionando en local: cinco páginas, galería interactiva,
video, y formulario de contacto **enviando correo de verdad** a
`prismaprimaria@gmail.com` (verificado de punta a punta el 2026-07-26).
Ver `PLAN.md` para el plan que se siguió.

Pendiente: decidir el deploy temporal para la presentación. Revisión visual
del diseño en curso — el usuario está recorriendo el sitio página por página,
continúa mañana.

## Cómo levantar el sitio (correrlo TÚ, no que quede atado a la sesión del asistente)
"Localhost" no es nada que controle el asistente — es simplemente el nombre
que cualquier computadora usa para referirse a sí misma en la red. Cuando el
asistente prendía el servidor con sus propias herramientas, el proceso quedaba
atado a esa sesión de trabajo: si la sesión se reiniciaba, el servidor se
caía sin aviso (pasó el 2026-07-26). La solución es que el servidor lo prenda
el usuario en su propia ventana de PowerShell, para que viva mientras esa
ventana esté abierta, sin depender de nadie más:

```bash
npm start
```

Se deja esa ventana abierta mientras se usa el sitio en el navegador
(`http://localhost:3001`); para apagarlo, `Ctrl+C` en esa misma ventana.

## Correo
La cuenta `prismaprimaria@gmail.com` tiene verificación en dos pasos y una
contraseña de aplicación llamada "Sitio Prisma". Esa clave vive SOLO en el
`.env` (gitignoreado) — nunca en documentos ni en el repositorio.

Para comprobar que el envío sigue funcionando:

```bash
node scripts/probar-correo.js
```

Verifica las credenciales contra Gmail y manda un correo de prueba. Detecta
los errores comunes (clave con espacios, incompleta, o la contraseña normal
en lugar de la de aplicación).

**Ojo:** cambiar el `.env` NO afecta al servidor que ya está corriendo. Hay
que reiniciarlo para que tome el valor nuevo.

## NO va en v1
- Sin login / panel de administración
- Sin base de datos de alumnos reales
- Sin pagos ni inscripción en línea
- Sin multi-idioma
- Sin CMS editable (el contenido va fijo en HTML)

## Comandos
- `npm start` — servidor en http://localhost:3001 (puerto fijado en `.env`,
  distinto del 3000 de `mi-pagina-web`/sotocode para poder correr ambos a la vez)
- `npm run dev` — con --watch (recarga al guardar)
- `npm test` — tests (node --test)
- Preview del navegador: `.claude/launch.json` (raíz) tiene la entrada
  `proyecto-primaria` apuntando a este puerto

## Estructura
- `server.js` — entry Express: monta `/api` y sirve `public/` como estático
- `routes/contacto.js` — `POST /api/contacto`
- `lib/validate.js` — validación del formulario (la que cuenta, la del servidor)
- `lib/mailer.js` — armado y envío del correo con nodemailer
- `scripts/optimizar-imagenes.js` — genera `public/img/` desde `multimedia/`
- `public/` — el sitio:
  - `index.html`, `nosotros.html`, `oferta-educativa.html`, `galeria.html`, `contacto.html`
  - `partials/nav.html` y `partials/footer.html` — menú y pie, **se editan solo ahí**
  - `css/styles.css` — hoja única de las cinco páginas
  - `js/partials.js` (inyecta menú y pie), `js/galeria.js` (carrusel),
    `js/oferta.js` (pestañas de grados), `js/contacto.js` (formulario)
  - `img/`, `video/` — material ya optimizado para web
- `multimedia/` — material fuente original, NO se sirve al navegador:
  - `prisma_v1_escudo.png` — logo/escudo institucional (2.9 MB)
  - `catalogo/` — 10 fotos institucionales (4.6 a 6.3 MB cada una)
  - `video_promocional_prisma_v4.mp4` — video institucional (19.5 MB)

## Cómo regenerar el material optimizado
Las fotos crudas pesan demasiado para la web; `public/img/` y `public/video/`
salen de ahí. Para rehacerlos:

```bash
node scripts/optimizar-imagenes.js
```

El video se comprimió una sola vez con ffmpeg (19.5 MB → 10.8 MB):

```bash
ffmpeg -i multimedia/video_promocional_prisma_v4.mp4 -c:v libx264 -crf 26 -preset slow \
  -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 96k public/video/prisma-institucional.mp4
```

## Decisiones y porqués
- Frontend: HTML/CSS/JS vanilla — sin build, se sirve estático
- Backend: Node 24 + Express 5 — ya instalado, conocido
- Sin base de datos: no hay panel admin ni datos que persistir en servidor;
  el formulario de contacto solo envía correo
- Email: nodemailer + Gmail con contraseña de aplicación (cuenta
  `prismaprimaria@gmail.com`, con acceso confirmado por el usuario)
- Curricula de oferta educativa: Plan SEP adaptado + enfoque de Inteligencias
  Múltiples de Gardner
- Turnos: mismos 6 grados (1° a 6°) en matutino y vespertino
- Identidad de git: configurada **solo local a este repo** (no global) como
  `Prisma <prismaprimaria@gmail.com>` — es únicamente la etiqueta de autor de
  los commits, no tiene relación con el envío real de correos
## Paleta — de dónde salió cada color
Los colores NO se inventaron: se muestrearon con sharp de los archivos reales
y viven como variables al inicio de `public/css/styles.css`.

| Color | Valor | Origen |
|---|---|---|
| Vino de marca | `#62161C` | texto "PRISMA" del logo |
| Vino del escudo | `#481215` | campo dominante del escudo |
| Oro | `#C99646` | bordes y laureles del escudo |
| Oro claro / profundo | `#D8A856` / `#764A19` | degradado del escudo y subtítulo |
| Azul marino | `#1B2333` | **uniformes** de las fotos y el video |
| Ámbar del espectro | `#E5AA1C` | arcoíris que proyecta el prisma del escudo |

El azul marino que pediste sí existe en el material (los uniformes), aunque no
esté en el escudo: se usa como neutro profundo del pie de página y de las
secciones oscuras.

Las ocho inteligencias tienen un color cada una, formando un barrido de
espectro (rojo → magenta) anclado en el ámbar real del logo. Ese degradado
(`--espectro`) es el motivo visual que se repite en todo el sitio: la banda
bajo el menú, el subrayado de los enlaces, la línea del tiempo y la barra de
avance de la galería.

Nota de contraste: el oro sobre blanco no alcanza contraste accesible para
texto chico. Por eso el oro se usa en bordes y decoración, y cuando se
necesita texto dorado se usa `--oro-700` (`#764A19`).

## Git — guía rápida

**Qué es un commit.** Una fotografía de todo el proyecto en un momento dado,
con una nota que explica qué cambió. Es como guardar `tesis_v2.docx`, pero
bien hecho: guarda solo las diferencias, cada versión lleva su explicación, y
se puede volver a cualquiera de ellas.

Cada commit tiene un identificador único (por ejemplo `90f3cca`) con el que se
puede regresar exactamente a ese estado.

**Ver la historia del proyecto:**

```bash
git log --oneline
```

Con fechas y hora, que es más útil para entender qué pasó cuándo:

```bash
git log --pretty=format:"%h  %ad  %s" --date=format:"%d/%b %H:%M"
```

**Guardar los cambios hechos** (esto crea un commit nuevo):

```bash
git add -A
git commit -m "describe aquí qué cambiaste"
```

`git add -A` toma todos los archivos modificados; `git commit -m` los guarda
con esa nota. La nota importa: dentro de un mes, "arreglos varios" no le dice
nada a nadie.

**Ver qué archivos cambiaron desde el último commit:**

```bash
git status
```

**Regresar un archivo a como estaba en el último commit** (descarta lo que se
haya hecho después, sin vuelta atrás):

```bash
git checkout -- ruta/al/archivo
```

**Por qué importa aquí:** además de la red de seguridad, la historia documenta
el proceso de desarrollo del proyecto escolar, con fechas — algo que se puede
mostrar si el profesor pregunta cómo se construyó.

**Riesgo abierto:** toda la historia vive SOLO en la carpeta `.git` de esta
computadora. No hay copia en internet ni en otro disco. Si se pierde la
máquina, se pierde el proyecto completo y su historia. Pendiente: respaldo
(repositorio privado en GitHub, o copia periódica a USB/nube).

## Deploy
- Destino: **local únicamente por ahora**. El usuario decidirá después cómo
  publicarlo (probablemente vía skill de deploy) solo para la presentación del
  proyecto, y lo bajará después — es un sitio escolar, no un cliente real.
- Regla: cuando se deploye, será DESDE git (commit primero), nunca copiando la carpeta.

## Convenciones
- Español neutro LATAM en toda la UI (sin "vos")
- Commit al final de cada sesión de trabajo, sin excepción
- Leyenda de "fines educativos / institución ficticia" en el footer del sitio
- Próximo paso: `/plan` para diseñar la estructura completa del sitio antes de
  escribir el código real (secciones, galería interactiva, formulario, mapa
  ficticio, oferta educativa)
