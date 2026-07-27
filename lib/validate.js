/**
 * Validación del formulario de contacto, del lado del servidor.
 *
 * Esta es la que cuenta: la del navegador se puede saltar mandando la
 * petición directo al endpoint.
 */

// La expresión rechaza espacios a propósito. Un correo con salto de línea o
// espacio permitiría inyectar cabeceras en el mensaje que arma nodemailer,
// porque el correo de quien escribe se usa como "responder a".
const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const MOTIVOS = [
  'Agendar una visita',
  'Informes de inscripción',
  'Dudas sobre el plan de estudios',
  'Costos y colegiaturas',
  'Otro'
];

const TURNOS = ['', 'Matutino', 'Vespertino', 'Aún no lo decido'];

const GRADOS = [
  '',
  '1.er grado',
  '2.° grado',
  '3.er grado',
  '4.° grado',
  '5.° grado',
  '6.° grado'
];

/** Convierte cualquier entrada en texto limpio y acotado. */
function texto(valor, tope) {
  if (typeof valor !== 'string') return '';
  return valor.trim().slice(0, tope);
}

/**
 * Revisa los datos recibidos.
 * Devuelve { valido, datos, errores } — errores es un objeto campo → mensaje.
 */
function validarContacto(cuerpo) {
  const entrada = cuerpo && typeof cuerpo === 'object' ? cuerpo : {};
  const errores = {};

  const datos = {
    nombre: texto(entrada.nombre, 120),
    correo: texto(entrada.correo, 160),
    telefono: texto(entrada.telefono, 40),
    motivo: texto(entrada.motivo, 60),
    turno: texto(entrada.turno, 30),
    grado: texto(entrada.grado, 20),
    mensaje: texto(entrada.mensaje, 4000)
  };

  if (!datos.nombre) {
    errores.nombre = 'Escribe tu nombre completo.';
  } else if (datos.nombre.length < 2) {
    errores.nombre = 'El nombre es demasiado corto.';
  }

  if (!datos.correo) {
    errores.correo = 'Escribe tu correo electrónico.';
  } else if (!REGEX_CORREO.test(datos.correo)) {
    errores.correo = 'Revisa el correo: no parece una dirección válida.';
  }

  if (datos.telefono && !/^[\d\s()+-]{7,40}$/.test(datos.telefono)) {
    errores.telefono = 'Usa solo números, espacios, guiones o paréntesis.';
  }

  if (!datos.motivo) {
    errores.motivo = 'Elige el motivo de tu mensaje.';
  } else if (!MOTIVOS.includes(datos.motivo)) {
    errores.motivo = 'El motivo seleccionado no es válido.';
  }

  // Turno y grado son opcionales: si llegan con algo raro, se descartan
  // en silencio en vez de detener el envío.
  if (!TURNOS.includes(datos.turno)) datos.turno = '';
  if (!GRADOS.includes(datos.grado)) datos.grado = '';

  if (!datos.mensaje) {
    errores.mensaje = 'Escribe tu mensaje.';
  } else if (datos.mensaje.length < 10) {
    errores.mensaje = 'Cuéntanos un poco más (mínimo 10 caracteres).';
  }

  return {
    valido: Object.keys(errores).length === 0,
    datos,
    errores
  };
}

/** El campo trampa solo lo llenan los robots. */
function esRobot(cuerpo) {
  const trampa = cuerpo && cuerpo.sitioWeb;
  return typeof trampa === 'string' && trampa.trim() !== '';
}

module.exports = { validarContacto, esRobot, MOTIVOS, TURNOS, GRADOS };
