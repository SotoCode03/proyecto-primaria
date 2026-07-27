/**
 * Comprueba que el envío de correo esté bien configurado.
 *
 *   node scripts/probar-correo.js
 *
 * Hace dos cosas: verifica que Gmail acepte las credenciales del .env y,
 * si todo va bien, manda un correo de prueba a SMTP_TO.
 *
 * Nunca imprime la contraseña de aplicación en pantalla.
 */

require('dotenv').config();

const nodemailer = require('nodemailer');

const USUARIO = process.env.SMTP_USER;
const CLAVE = process.env.SMTP_APP_PASSWORD;
const DESTINO = process.env.SMTP_TO || USUARIO;

function fallar(titulo, detalle) {
  console.error('\n  ✗ ' + titulo);
  if (detalle) console.error('\n' + detalle);
  console.error('');
  process.exit(1);
}

async function main() {
  console.log('\nProbando el envío de correo de Prisma\n');

  // 1. ¿Están los datos en el .env?
  if (!USUARIO) {
    fallar(
      'Falta SMTP_USER en el archivo .env',
      '  Debe decir:  SMTP_USER=prismaprimaria@gmail.com'
    );
  }

  if (!CLAVE || CLAVE === 'pendiente-generar-contrasena-de-aplicacion') {
    fallar(
      'Todavía no has puesto la contraseña de aplicación',
      '  Abre el archivo .env y reemplaza la línea:\n' +
        '    SMTP_APP_PASSWORD=pendiente-generar-contrasena-de-aplicacion\n\n' +
        '  por tus 16 letras, sin espacios:\n' +
        '    SMTP_APP_PASSWORD=abcdefghijklmnop\n\n' +
        '  Se genera en https://myaccount.google.com/apppasswords\n' +
        '  (requiere verificación en dos pasos activada en la cuenta).'
    );
  }

  // Un descuido común: pegarla con los espacios que muestra Google.
  if (/\s/.test(CLAVE)) {
    fallar(
      'La contraseña de aplicación trae espacios',
      '  Google la muestra en cuatro bloques, pero se guarda de corrido.\n' +
        '  Quita los espacios en el archivo .env y vuelve a intentar.'
    );
  }

  if (CLAVE.length !== 16) {
    console.warn(
      '  ! Aviso: las contraseñas de aplicación de Google traen 16 caracteres,\n' +
        '    y esta tiene ' +
        CLAVE.length +
        '. Si falla la conexión, revisa que esté completa.\n'
    );
  }

  console.log('  Cuenta que envía:  ' + USUARIO);
  console.log('  Correo de destino: ' + DESTINO);
  console.log('  Contraseña:        ' + '•'.repeat(CLAVE.length) + ' (oculta)\n');

  const transporte = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: USUARIO, pass: CLAVE }
  });

  // 2. ¿Gmail acepta las credenciales?
  console.log('  Conectando con Gmail…');
  try {
    await transporte.verify();
    console.log('  ✓ Gmail aceptó las credenciales.\n');
  } catch (error) {
    var pista = '';
    if (/invalid login|username and password not accepted|badcredentials/i.test(error.message)) {
      pista =
        '\n  Gmail rechazó el usuario o la contraseña. Revisa que:\n' +
        '   · La contraseña sea la de APLICACIÓN, no la del login normal.\n' +
        '   · Esté sin espacios y completa (16 caracteres).\n' +
        '   · SMTP_USER sea la misma cuenta donde generaste la contraseña.';
    } else if (/timeout|ENOTFOUND|ECONNREFUSED|EAI_AGAIN/i.test(error.message)) {
      pista =
        '\n  No se pudo llegar a los servidores de Gmail.\n' +
        '   · Revisa tu conexión a internet.\n' +
        '   · Algunas redes escolares o de oficina bloquean el puerto de correo.';
    }
    fallar('No se pudo conectar con Gmail: ' + error.message, pista);
  }

  // 3. Correo de prueba de verdad.
  console.log('  Enviando correo de prueba…');
  try {
    const resultado = await transporte.sendMail({
      from: `"Sitio web Prisma" <${USUARIO}>`,
      to: DESTINO,
      subject: '[Prisma] Prueba de configuración del formulario',
      text:
        'Si estás leyendo esto, el formulario de contacto del sitio de Prisma ' +
        'ya puede enviar correos correctamente.\n\n' +
        'Este mensaje lo generó scripts/probar-correo.js y se puede borrar.\n',
      html:
        '<div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;' +
        'border:1px solid #e6dbc9;">' +
        '<div style="background:#481215;padding:18px 22px;color:#e9c88b;' +
        'font-family:Georgia,serif;font-size:17px;letter-spacing:.06em;">' +
        'PRISMA · Prueba de configuración</div>' +
        '<div style="height:5px;background:linear-gradient(90deg,#c0392b,#d9762b,' +
        '#e5aa1c,#4e8c4a,#2a8c8c,#2e6da4,#5b4a9e,#8e3e7e);"></div>' +
        '<div style="padding:20px 22px;color:#2a2320;font-size:14px;line-height:1.6;">' +
        '<p style="margin:0 0 12px;">Si estás leyendo esto, el formulario de contacto ' +
        'del sitio ya puede enviar correos correctamente.</p>' +
        '<p style="margin:0;color:#5f544e;font-size:12px;">Este mensaje lo generó ' +
        '<code>scripts/probar-correo.js</code> y se puede borrar.</p>' +
        '</div></div>'
    });

    console.log('  ✓ Correo enviado. Identificador: ' + resultado.messageId);
    console.log('\n  Listo. Revisa la bandeja de ' + DESTINO + '.');
    console.log('  Si no aparece en unos minutos, checa la carpeta de spam.\n');
  } catch (error) {
    fallar('El correo no salió: ' + error.message);
  }
}

main().catch((error) => {
  fallar('Error inesperado: ' + error.message);
});
