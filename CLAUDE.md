# CLAUDE.md — proyecto-primaria (Prisma: Escuela de Talentos Múltiples)

## Qué es
Sitio institucional de una escuela primaria **ficticia** ("Prisma: Escuela de
Talentos Múltiples", inspirada en la teoría de Inteligencias Múltiples de
Howard Gardner), construido como proyecto final de la Licenciatura en
Pedagogía.

· Usuario: el sinodal/profesor que evalúa el proyecto (y, en el rol imaginado,
padres de familia visitando el sitio).
· Primera luz: portada cargando en `http://localhost:3000` con logo, nombre,
eslogan y menú de navegación funcionando.

## Estado actual
Solo arranque técnico (estructura, git, dependencias, servidor "hola"). El
contenido real del sitio (secciones, galería, oferta educativa, formulario) se
diseña con `/plan` antes de escribirse — todavía no existe.

## NO va en v1
- Sin login / panel de administración
- Sin base de datos de alumnos reales
- Sin pagos ni inscripción en línea
- Sin multi-idioma
- Sin CMS editable (el contenido va fijo en HTML)

## Comandos
- `npm start` — servidor en http://localhost:3000
- `npm run dev` — con --watch (recarga al guardar)
- `npm test` — tests (node --test)

## Estructura (por ahora)
- `server.js` — entry Express, solo "hola" de verificación UTF-8
- `multimedia/` — material fuente entregado por el usuario:
  - `prisma_v1_escudo.png` — logo/escudo institucional
  - `catalogo/` — 10 fotos institucionales (01 a 10)
  - `video_promocional_prisma_v4.mp4` — video institucional
- `public/`, `routes/`, `lib/` — se crean cuando se implemente el sitio real (post /plan)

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
