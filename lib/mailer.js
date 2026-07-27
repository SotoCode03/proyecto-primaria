/**
 * Envío del mensaje del formulario por correo.
 *
 * Usa Gmail con una contraseña de aplicación (no la del login normal).
 * Si las credenciales no están puestas en el .env, el módulo lo dice claro
 * en vez de fallar con un error de red confuso.
 */

const nodemailer = require('nodemailer');

const USUARIO = process.env.SMTP_USER;
const CLAVE = process.env.SMTP_APP_PASSWORD;
const DESTINO = process.env.SMTP_TO || USUARIO;

/** ¿Están las credenciales listas para mandar correo de verdad? */
function correoConfigurado() {
  return Boolean(
    USUARIO && CLAVE && CLAVE !== 'pendiente-generar-contrasena-de-aplicacion'
  );
}

let transporte = null;

function obtenerTransporte() {
  if (!transporte) {
    transporte = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: USUARIO, pass: CLAVE }
    });
  }
  return transporte;
}

/** Escapa el texto de la persona antes de meterlo en el HTML del correo. */
function esc(valor) {
  return String(valor)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function armarHtml(datos) {
  const fila = (etiqueta, valor) =>
    valor
      ? `<tr>
           <td style="padding:8px 14px;background:#f4ece0;font-weight:600;color:#481215;">${esc(etiqueta)}</td>
           <td style="padding:8px 14px;background:#fefefe;color:#2a2320;">${esc(valor)}</td>
         </tr>`
      : '';

  return `
  <div style="font-family:Georgia,serif;max-width:640px;margin:0 auto;border:1px solid #e6dbc9;">
    <div style="background:#481215;padding:20px 24px;">
      <h1 style="margin:0;color:#e9c88b;font-size:19px;letter-spacing:.06em;">
        PRISMA · Nuevo mensaje del sitio web
      </h1>
    </div>
    <div style="height:5px;background:linear-gradient(90deg,#c0392b,#d9762b,#e5aa1c,#4e8c4a,#2a8c8c,#2e6da4,#5b4a9e,#8e3e7e);"></div>
    <div style="padding:22px 24px;">
      <table style="width:100%;border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px;">
        ${fila('Nombre', datos.nombre)}
        ${fila('Correo', datos.correo)}
        ${fila('Teléfono', datos.telefono)}
        ${fila('Motivo', datos.motivo)}
        ${fila('Turno de interés', datos.turno)}
        ${fila('Grado de interés', datos.grado)}
      </table>
      <h2 style="font-size:15px;color:#481215;margin:22px 0 8px;">Mensaje</h2>
      <p style="font-family:Arial,sans-serif;font-size:14px;line-height:1.6;color:#2a2320;
                background:#fbf7f1;padding:14px 16px;border-left:4px solid #c99646;margin:0;
                white-space:pre-wrap;">${esc(datos.mensaje)}</p>
    </div>
    <div style="padding:14px 24px;background:#1b2333;color:#a8b0bd;font-family:Arial,sans-serif;font-size:11px;">
      Mensaje enviado desde el formulario de contacto del sitio de Prisma,
      Escuela de Talentos Múltiples (sitio académico, institución ficticia).
    </div>
  </div>`;
}

function armarTexto(datos) {
  const linea = (etiqueta, valor) => (valor ? `${etiqueta}: ${valor}\n` : '');
  return (
    'Nuevo mensaje del formulario de contacto\n\n' +
    linea('Nombre', datos.nombre) +
    linea('Correo', datos.correo) +
    linea('Teléfono', datos.telefono) +
    linea('Motivo', datos.motivo) +
    linea('Turno de interés', datos.turno) +
    linea('Grado de interés', datos.grado) +
    `\nMensaje:\n${datos.mensaje}\n`
  );
}

/** Manda el correo. Lanza el error si algo falla, para que la ruta decida. */
async function enviarContacto(datos) {
  if (!correoConfigurado()) {
    const error = new Error('Faltan las credenciales de correo en el archivo .env');
    error.codigo = 'SIN_CONFIGURAR';
    throw error;
  }

  const asunto = `[Prisma] ${datos.motivo} — ${datos.nombre}`;

  return obtenerTransporte().sendMail({
    from: `"Sitio web Prisma" <${USUARIO}>`,
    to: DESTINO,
    replyTo: datos.correo,
    subject: asunto,
    text: armarTexto(datos),
    html: armarHtml(datos)
  });
}

module.exports = { enviarContacto, correoConfigurado };
