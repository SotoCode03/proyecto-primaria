# Plan — Sitio web "Prisma: Escuela de Talentos Múltiples"

Proyecto final de Pedagogía. Institución **ficticia**. Carpeta:
`E:\Proyectos\Claude\proyecto-primaria`.

## 1. Problema real detrás del pedido
Se necesita un sitio web institucional completo y presentable que demuestre,
de forma creíble y visualmente cuidada, cómo la teoría de Inteligencias
Múltiples de Howard Gardner se traduce en la identidad, oferta educativa y
canales de contacto de una escuela primaria. No es solo "una página" — es la
pieza central de un proyecto final de carrera, así que tiene que verse
profesional (galería interactiva, video, responsive) sin dejar de ser
honesto sobre que la institución es ficticia.

## 2. Lo más pequeño que lo resuelve
Un sitio de **5 páginas HTML separadas** (decisión del usuario), estilo y
navegación compartidos vía partials de JS (para no duplicar menú/footer 5
veces), servidas como estático por el Express que ya existe, más un único
endpoint backend (`POST /api/contacto`) para el formulario. Sin base de
datos, sin panel admin, sin CMS.

## 3. NO vamos a hacer (y por qué)
- **Sin base de datos ni log de respaldo del formulario** (decisión del
  usuario): si el correo falla, se muestra un error claro invitando a
  reintentar o llamar por teléfono. Cero archivos nuevos que gitignorar.
- **Sin framework de frontend ni bundler** (decisión del usuario): CSS y JS
  vanilla. El efecto de carrusel (imagen principal se achica/agranda) es
  perfectamente alcanzable con CSS transitions + JS plano.
- **Sin rate-limiting en el formulario:** tráfico esperado bajísimo (un
  sinodal, quizás algunas pruebas) — no se justifica la dependencia extra.
  Si se detecta abuso real durante la presentación, se agrega después.
- **Sin multi-idioma, sin login, sin pagos, sin inscripción con pago real**
  (heredado del arranque).
- **Sin fallback "sin JavaScript":** se asume que quien evalúa el proyecto
  navega con JS habilitado (2026, cualquier navegador moderno).

## 4. Herramientas de desarrollo (lo que pediste definir)
| Pieza | Elección | Porqué |
|---|---|---|
| Frontend | HTML/CSS/JS vanilla, sin build | Confirmado por ti; control total, cero dependencias nuevas de UI |
| Backend | Node 24 + Express 5 (ya instalado) | Ya arrancado, solo sirve estático + 1 endpoint |
| Correo | nodemailer + Gmail app-password (`prismaprimaria@gmail.com`) | Ya decidido en el arranque |
| Optimización de imágenes | script Node con `sharp` (dependencia de desarrollo nueva) | Confirmado por ti; reproducible si cambian las fotos |
| Compresión de video | `ffmpeg` (ya instalado en esta máquina, verificado) | Herramienta externa, un comando, no dependencia de npm |
| Mapa | iframe de Google Maps embed (gratis, sin API key) | No requiere cuenta ni costo para un pin ficticio |

## 5. Estructura de páginas y carpetas

```
public/
  index.html              — Inicio: hero (logo, nombre, eslogan), accesos a cada sección
  nosotros.html           — Misión, visión, valores + Historia/reseña institucional
  oferta-educativa.html   — Turnos (matutino/vespertino) x grados (1°-6°) x materias, enfoque Gardner
  galeria.html            — Galería interactiva (10 fotos) + video institucional
  contacto.html           — Teléfonos ficticios, mapa ficticio, formulario
  partials/
    nav.html              — menú, UN solo lugar
    footer.html           — footer + leyenda "fines educativos/institución ficticia", UN solo lugar
  css/styles.css           — paleta vino+dorado+blanco (fiel al logo real), mobile-first
  js/
    partials.js            — inyecta nav.html y footer.html por fetch en las 5 páginas
    galeria.js              — lógica del carrusel (principal + miniaturas + animación)
    contacto.js              — validación cliente + fetch a /api/contacto
  img/                       — fotos y logo YA optimizados (WebP + miniaturas), generados por scripts/
  video/                     — video comprimido + poster.jpg

routes/contacto.js          — POST /api/contacto
lib/validate.js              — validación de nombre/correo/mensaje (rechaza whitespace en correo, como en mi-pagina-web)
lib/mailer.js                 — wrapper de nodemailer

scripts/optimizar-imagenes.js — corre UNA VEZ con `node scripts/optimizar-imagenes.js`,
                                  lee multimedia/catalogo/*.png y prisma_v1_escudo.png,
                                  escribe versiones optimizadas en public/img/
```

**Invariante clave:** el nav y el footer viven solo en `public/partials/` —
si el menú cambia, se edita en un solo archivo, nunca en las 5 páginas.

## 6. Casos límite

- **Fotos crudas de 4.6–6.3 MB cada una** (confirmado al explorar la carpeta):
  se optimizan a WebP calidad ~80 (+ miniaturas ~300px de ancho para el
  carrusel) antes de integrarse — nunca se sirven los PNG de `multimedia/`
  directo. Meta: <300KB por foto grande, <50KB por miniatura.
- **Video de 19.5 MB:** se recomprime con ffmpeg (H.264, resolución máx.
  1280px) apuntando a <10MB, más un `poster.jpg` para que no cargue negro
  antes de reproducirse.
- **Autoplay bloqueado en móviles:** el video lleva controles visibles y
  poster, sin autoplay con audio.
- **Formulario con campos vacíos o correo mal formado:** validación en
  cliente Y en servidor (mismo criterio que mi-pagina-web: la regex de
  correo rechaza espacios, para no abrir la puerta a inyección de cabeceras
  SMTP vía `replyTo`).
- **SMTP sin configurar todavía** (la contraseña de aplicación real de Gmail
  sigue pendiente en `.env`): el endpoint debe fallar limpio con un mensaje
  claro, sin tronar el servidor, hasta que generes la contraseña real.
- **Doble clic en "enviar":** el botón se deshabilita mientras la petición
  está en curso.
- **Pantallas chicas:** el carrusel pasa de "principal + miniaturas al lado"
  a "principal arriba + miniaturas en fila scrolleable abajo"; el menú se
  colapsa a hamburguesa.
- **Spam barato:** un campo honeypot oculto en el formulario (igual que en
  mi-pagina-web) — si viene lleno, se responde OK sin mandar correo. Costo
  cero, ya probado en el otro proyecto.

## 7. Supuestos decididos (bajo impacto — cámbialos si no te gustan)

| Supuesto | Si es falso, qué cambia |
|---|---|
| Dirección ficticia: Av. Universidad 1502, Col. Del Valle Centro, Alcaldía Benito Juárez, CDMX, C.P. 03100 | Solo se cambia el texto y el pin del iframe — cero impacto en el resto |
| Teléfonos: conmutador 55 4021 8830, admisiones 55 4021 8831 | Solo texto, cero impacto |
| Compresión de video: ffmpeg H.264 CRF 26, máx 1280px ancho | Se ajustan parámetros si el resultado se ve mal o pesa de más |
| Honeypot anti-spam incluido en el formulario | Si no lo quieres, se quita del HTML y de `lib/validate.js`, un cambio de minutos |

## 8. Cómo verificamos que quedó

- **Ojo humano en el navegador** (Browser pane) para cada página, en
  viewport desktop, tablet y celular (`resize_window`) — acentos/ñ se
  revisan ahí, no con curl.
- **Galería:** clicks reales de siguiente/anterior probando la animación
  descrita (la que está en cuadro se achica, la siguiente se agranda).
- **Formulario:** un envío de prueba real; una vez generes la contraseña de
  aplicación de Gmail, confirmar que el correo llega a
  `prismaprimaria@gmail.com`; también probar con datos inválidos → debe
  regresar error claro sin romper la página.
- **Tamaño de imágenes:** confirmar en disco que las optimizadas bajaron de
  varios MB a cientos de KB.
- **Idioma:** grep de formas de voseo prohibidas sobre `public/*.html` y
  `public/js/*.js` — debe salir vacío.
- **`npm test`** sigue corriendo (smoke existente; se puede sumar un test
  simple del endpoint si aplica).

## 9. Pasos (cada uno chico, reversible, con su verificación)

1. **Optimizar assets:** script `scripts/optimizar-imagenes.js` (sharp) para
   las 10 fotos + logo → `public/img/`; comando ffmpeg para el video + poster
   → `public/video/`.
   Verificación: tamaños finales en disco + ver cada imagen en el navegador.
2. **Esqueleto compartido:** `partials/nav.html`, `partials/footer.html`
   (con la leyenda ficticia), `js/partials.js`, `css/styles.css` (paleta +
   base responsive).
   Verificación: un `index.html` mínimo mostrando nav+footer correctos en
   desktop y móvil.
3. **Página Inicio.** Verificación: ojo humano + UTF-8.
4. **Página Nosotros** (misión/visión/valores/historia — contenido a
   redactar contigo). Verificación: ojo humano + grep de voseo.
5. **Página Oferta educativa** (tabla de materias x grado x turno, enfoque
   Gardner). Verificación: ojo humano, confirmar 6 grados en ambos turnos.
6. **Página Galería** (carrusel + video). Verificación: interacción real en
   el navegador, en desktop y móvil.
7. **Página Contacto** (teléfonos, mapa, formulario -- solo HTML/validación
   cliente en este paso). Verificación: ojo humano, responsive.
8. **Backend del formulario:** `routes/contacto.js` + `lib/validate.js` +
   `lib/mailer.js` + montar en `server.js`.
   Verificación: prueba con datos válidos e inválidos; correo real si ya
   está la contraseña de aplicación.
9. **Pasada responsive final** en las 5 páginas (desktop/tablet/celular).
10. **Verificación de idioma** (grep) sobre todo el contenido nuevo.
11. **Commit:** `git add -A && git commit -m "sitio completo: 5 páginas, galería interactiva, formulario funcional, imágenes optimizadas"`
12. *(Fuera de esta sesión, cuando decidas la fecha)* Deploy temporal para la
    presentación y su baja posterior — pendiente de tu decisión, no bloquea
    nada de lo anterior.

## Preguntas antes de empezar
Ninguna que cambie el plan — las únicas abiertas (dirección, teléfonos, video)
quedaron como supuestos vetables en la sección 7.
