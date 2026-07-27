/**
 * Formulario de contacto: revisión en el navegador y envío al servidor.
 *
 * La validación de aquí es para dar aviso rápido a quien escribe; la que
 * cuenta es la del servidor (lib/validate.js), porque esta se puede saltar.
 */
(function () {
  "use strict";

  var form = document.getElementById("form-contacto");
  if (!form) return;

  var boton = document.getElementById("boton-enviar");
  var aviso = document.getElementById("aviso-formulario");
  var mensaje = document.getElementById("mensaje");
  var contador = document.getElementById("contador-mensaje");

  // Mismo criterio que el servidor: sin espacios en el correo.
  var REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var REGLAS = {
    nombre: function (valor) {
      if (!valor) return "Escribe tu nombre completo.";
      if (valor.length < 2) return "El nombre es demasiado corto.";
      if (valor.length > 120) return "El nombre no puede pasar de 120 caracteres.";
      return "";
    },
    correo: function (valor) {
      if (!valor) return "Escribe tu correo electrónico.";
      if (valor.length > 160) return "El correo no puede pasar de 160 caracteres.";
      if (!REGEX_CORREO.test(valor)) return "Revisa el correo: no parece una dirección válida.";
      return "";
    },
    telefono: function (valor) {
      if (!valor) return "";
      if (valor.length > 40) return "El teléfono no puede pasar de 40 caracteres.";
      if (!/^[\d\s()+-]{7,40}$/.test(valor)) return "Usa solo números, espacios, guiones o paréntesis.";
      return "";
    },
    motivo: function (valor) {
      if (!valor) return "Elige el motivo de tu mensaje.";
      return "";
    },
    mensaje: function (valor) {
      if (!valor) return "Escribe tu mensaje.";
      if (valor.length < 10) return "Cuéntanos un poco más (mínimo 10 caracteres).";
      if (valor.length > 4000) return "El mensaje no puede pasar de 4000 caracteres.";
      return "";
    }
  };

  /** Pinta o limpia el error de un campo. */
  function marcarError(campo, texto) {
    var entrada = document.getElementById(campo);
    var salida = document.getElementById("error-" + campo);
    if (!entrada || !salida) return;

    salida.textContent = texto;
    entrada.classList.toggle("con-error", Boolean(texto));
    if (texto) {
      entrada.setAttribute("aria-invalid", "true");
    } else {
      entrada.removeAttribute("aria-invalid");
    }
  }

  /** Revisa todos los campos y devuelve el primero con problema. */
  function revisarTodo() {
    var primerError = null;
    Object.keys(REGLAS).forEach(function (campo) {
      var entrada = document.getElementById(campo);
      if (!entrada) return;
      var problema = REGLAS[campo](entrada.value.trim());
      marcarError(campo, problema);
      if (problema && !primerError) primerError = entrada;
    });
    return primerError;
  }

  function mostrarAviso(texto, tipo) {
    aviso.textContent = texto;
    aviso.className = "formulario__aviso formulario__aviso--" + tipo;
    aviso.hidden = false;
  }

  // Contador de caracteres del mensaje.
  if (mensaje && contador) {
    mensaje.addEventListener("input", function () {
      contador.textContent = mensaje.value.length + " / 4000";
    });
  }

  // El error se limpia en cuanto la persona corrige el campo.
  Object.keys(REGLAS).forEach(function (campo) {
    var entrada = document.getElementById(campo);
    if (!entrada) return;
    entrada.addEventListener("blur", function () {
      marcarError(campo, REGLAS[campo](entrada.value.trim()));
    });
    entrada.addEventListener("input", function () {
      if (entrada.classList.contains("con-error")) {
        marcarError(campo, REGLAS[campo](entrada.value.trim()));
      }
    });
  });

  form.addEventListener("submit", function (evento) {
    evento.preventDefault();

    var primerError = revisarTodo();
    if (primerError) {
      mostrarAviso("Revisa los campos marcados antes de enviar.", "error");
      primerError.focus();
      return;
    }

    var datos = {
      nombre: document.getElementById("nombre").value.trim(),
      correo: document.getElementById("correo").value.trim(),
      telefono: document.getElementById("telefono").value.trim(),
      motivo: document.getElementById("motivo").value,
      turno: document.getElementById("turno").value,
      grado: document.getElementById("grado").value,
      mensaje: document.getElementById("mensaje").value.trim(),
      sitioWeb: document.getElementById("sitio-web").value
    };

    // El botón se bloquea para que un doble clic no mande dos correos.
    boton.disabled = true;
    boton.textContent = "Enviando…";
    mostrarAviso("Enviando tu mensaje…", "espera");

    fetch("/api/contacto", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos)
    })
      .then(function (respuesta) {
        return respuesta.json().then(function (cuerpo) {
          return { ok: respuesta.ok, cuerpo: cuerpo };
        });
      })
      .then(function (resultado) {
        if (resultado.ok && resultado.cuerpo.ok) {
          form.reset();
          if (contador) contador.textContent = "0 / 4000";
          mostrarAviso(
            "¡Listo! Recibimos tu mensaje y te respondemos en un plazo máximo de dos días hábiles.",
            "exito"
          );
          return;
        }

        // El servidor puede regresar errores por campo.
        if (resultado.cuerpo && resultado.cuerpo.errores) {
          Object.keys(resultado.cuerpo.errores).forEach(function (campo) {
            marcarError(campo, resultado.cuerpo.errores[campo]);
          });
          mostrarAviso("Revisa los campos marcados antes de enviar.", "error");
          return;
        }

        mostrarAviso(
          (resultado.cuerpo && resultado.cuerpo.aviso) ||
            "No pudimos enviar tu mensaje. Inténtalo de nuevo o llámanos al 55 4021 8830.",
          "error"
        );
      })
      .catch(function () {
        mostrarAviso(
          "No pudimos conectar con el servidor. Revisa tu conexión o llámanos al 55 4021 8830.",
          "error"
        );
      })
      .finally(function () {
        boton.disabled = false;
        boton.textContent = "Enviar mensaje";
      });
  });
})();
