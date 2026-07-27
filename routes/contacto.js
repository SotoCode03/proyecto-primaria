/**
 * POST /api/contacto — recibe el formulario del sitio y manda el correo.
 *
 * No hay base de datos en este proyecto: si el correo no sale, se le dice a
 * la persona con claridad para que reintente o llame por teléfono.
 */

const express = require('express');
const { validarContacto, esRobot } = require('../lib/validate');
const { enviarContacto } = require('../lib/mailer');

const router = express.Router();

router.post('/contacto', async (req, res) => {
  // Al robot se le responde que todo salió bien, pero no se manda nada.
  if (esRobot(req.body)) {
    return res.json({ ok: true });
  }

  const { valido, datos, errores } = validarContacto(req.body);
  if (!valido) {
    return res.status(400).json({ ok: false, errores });
  }

  try {
    await enviarContacto(datos);
    return res.json({ ok: true });
  } catch (error) {
    if (error.codigo === 'SIN_CONFIGURAR') {
      console.error(
        'No se pudo enviar el correo: falta SMTP_APP_PASSWORD en el archivo .env.\n' +
          'Genera una contraseña de aplicación de Gmail y colócala ahí.'
      );
      return res.status(503).json({
        ok: false,
        aviso:
          'El envío de correo todavía no está configurado en el servidor. ' +
          'Por ahora comunícate al 55 4021 8830.'
      });
    }

    console.error('Falló el envío del correo de contacto:', error.message);
    return res.status(502).json({
      ok: false,
      aviso:
        'No pudimos enviar tu mensaje en este momento. ' +
        'Inténtalo de nuevo más tarde o llámanos al 55 4021 8830.'
    });
  }
});

module.exports = router;
