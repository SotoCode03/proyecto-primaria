/**
 * Pestañas del mapa curricular por grado.
 *
 * La carga horaria se mantiene aquí, en un solo lugar, para no repetir seis
 * tablas casi iguales dentro del HTML. Los seis grados suman 30 horas de
 * clase por semana, igual en el turno matutino y en el vespertino.
 */
(function () {
  "use strict";

  var GRADOS = {
    1: {
      nombre: "1.er grado",
      edad: "6 a 7 años",
      enfoque: "Aprender a leer el mundo",
      descripcion:
        "El año de la alfabetización inicial. Se trabaja la lectura y la escritura junto con el reconocimiento del entorno inmediato: la casa, la escuela y la colonia.",
      proyecto: {
        titulo: "Mi libro de los sentidos",
        detalle:
          "Cada estudiante arma un libro artesanal donde registra lo que ve, oye, toca, huele y prueba durante el ciclo. Reúne dibujo, escritura y sonido."
      },
      filas: [
        { campo: "Lenguajes", materias: "Lengua materna, Inglés, Artes", horas: 11 },
        {
          campo: "Saberes y pensamiento científico",
          materias: "Matemáticas, Conocimiento del medio",
          horas: 8
        },
        {
          campo: "Ética, naturaleza y sociedades",
          materias: "Formación cívica, Cuidado del entorno",
          horas: 3
        },
        {
          campo: "De lo humano y lo comunitario",
          materias: "Educación física, Vida saludable, Socioemocional",
          horas: 3
        },
        { campo: "Taller de talentos", materias: "A elección del estudiante", horas: 5, taller: true }
      ]
    },
    2: {
      nombre: "2.° grado",
      edad: "7 a 8 años",
      enfoque: "La palabra y el número",
      descripcion:
        "Se consolida la lectura autónoma y las operaciones básicas. Aparecen los primeros trabajos en equipo con reglas acordadas por el propio grupo.",
      proyecto: {
        titulo: "El mercado de la escuela",
        detalle:
          "Durante un mes el grupo monta un mercado: fija precios, lleva cuentas, diseña carteles y atiende a las familias. Matemáticas y lenguaje aplicados."
      },
      filas: [
        { campo: "Lenguajes", materias: "Lengua materna, Inglés, Artes", horas: 11 },
        {
          campo: "Saberes y pensamiento científico",
          materias: "Matemáticas, Conocimiento del medio",
          horas: 8
        },
        {
          campo: "Ética, naturaleza y sociedades",
          materias: "Formación cívica, Cuidado del entorno",
          horas: 3
        },
        {
          campo: "De lo humano y lo comunitario",
          materias: "Educación física, Vida saludable, Socioemocional",
          horas: 3
        },
        { campo: "Taller de talentos", materias: "A elección del estudiante", horas: 5, taller: true }
      ]
    },
    3: {
      nombre: "3.er grado",
      edad: "8 a 9 años",
      enfoque: "La comunidad donde vivo",
      descripcion:
        "Se separan Ciencias naturales, Historia y Geografía. La mirada se amplía de la escuela a la colonia, la alcaldía y la ciudad.",
      proyecto: {
        titulo: "Mapa vivo de mi colonia",
        detalle:
          "El grupo levanta un mapa de la zona con entrevistas a vecinos, fotografías y registro de servicios. Se presenta en la muestra de talentos."
      },
      filas: [
        { campo: "Lenguajes", materias: "Lengua materna, Inglés, Artes", horas: 10 },
        {
          campo: "Saberes y pensamiento científico",
          materias: "Matemáticas, Ciencias naturales",
          horas: 9
        },
        {
          campo: "Ética, naturaleza y sociedades",
          materias: "Historia, Geografía, Formación cívica y ética",
          horas: 4
        },
        {
          campo: "De lo humano y lo comunitario",
          materias: "Educación física, Vida saludable, Socioemocional",
          horas: 2
        },
        { campo: "Taller de talentos", materias: "A elección del estudiante", horas: 5, taller: true }
      ]
    },
    4: {
      nombre: "4.° grado",
      edad: "9 a 10 años",
      enfoque: "México y sus regiones",
      descripcion:
        "El estudio del país: su geografía, su diversidad cultural y los procesos históricos que le dieron forma. Se intensifica el trabajo con fuentes.",
      proyecto: {
        titulo: "Museo de las regiones",
        detalle:
          "Cada equipo se hace cargo de una región del país y monta una sala del museo escolar, con maquetas, línea del tiempo, música y cocina típica."
      },
      filas: [
        { campo: "Lenguajes", materias: "Lengua materna, Inglés, Artes", horas: 10 },
        {
          campo: "Saberes y pensamiento científico",
          materias: "Matemáticas, Ciencias naturales",
          horas: 9
        },
        {
          campo: "Ética, naturaleza y sociedades",
          materias: "Historia, Geografía, Formación cívica y ética",
          horas: 4
        },
        {
          campo: "De lo humano y lo comunitario",
          materias: "Educación física, Vida saludable, Socioemocional",
          horas: 2
        },
        { campo: "Taller de talentos", materias: "A elección del estudiante", horas: 5, taller: true }
      ]
    },
    5: {
      nombre: "5.° grado",
      edad: "10 a 11 años",
      enfoque: "Preguntar como científico",
      descripcion:
        "El método: formular una hipótesis, diseñar cómo comprobarla, registrar datos y sostener una conclusión frente a quien pregunte.",
      proyecto: {
        titulo: "Feria de ciencias",
        detalle:
          "Cada estudiante elige una pregunta que le interese de verdad, diseña un experimento para responderla y defiende sus resultados ante el público."
      },
      filas: [
        { campo: "Lenguajes", materias: "Lengua materna, Inglés, Artes", horas: 9 },
        {
          campo: "Saberes y pensamiento científico",
          materias: "Matemáticas, Ciencias naturales",
          horas: 9
        },
        {
          campo: "Ética, naturaleza y sociedades",
          materias: "Historia, Geografía, Formación cívica y ética",
          horas: 5
        },
        {
          campo: "De lo humano y lo comunitario",
          materias: "Educación física, Vida saludable, Socioemocional",
          horas: 2
        },
        { campo: "Taller de talentos", materias: "A elección del estudiante", horas: 5, taller: true }
      ]
    },
    6: {
      nombre: "6.° grado",
      edad: "11 a 12 años",
      enfoque: "Mi lugar en el mundo",
      descripcion:
        "El año de cierre. Se consolidan las herramientas para la secundaria y se acompaña al estudiante en el reconocimiento de sus propias fortalezas.",
      proyecto: {
        titulo: "Proyecto de egreso: mi perfil de talentos",
        detalle:
          "Cada estudiante revisa su historia en la escuela, elige los trabajos que mejor lo representan y presenta ante el grupo quién es y a dónde quiere ir."
      },
      filas: [
        { campo: "Lenguajes", materias: "Lengua materna, Inglés, Artes", horas: 9 },
        {
          campo: "Saberes y pensamiento científico",
          materias: "Matemáticas, Ciencias naturales",
          horas: 9
        },
        {
          campo: "Ética, naturaleza y sociedades",
          materias: "Historia, Geografía, Formación cívica y ética",
          horas: 5
        },
        {
          campo: "De lo humano y lo comunitario",
          materias: "Educación física, Vida saludable, Socioemocional",
          horas: 2
        },
        { campo: "Taller de talentos", materias: "A elección del estudiante", horas: 5, taller: true }
      ]
    }
  };

  /** Escapa texto antes de meterlo al HTML. */
  function esc(texto) {
    return String(texto)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function dibujarGrado(clave) {
    var grado = GRADOS[clave];
    var panel = document.getElementById("grado-panel");
    if (!grado || !panel) return;

    var total = grado.filas.reduce(function (suma, fila) {
      return suma + fila.horas;
    }, 0);

    var filas = grado.filas
      .map(function (fila) {
        return (
          '<tr class="' +
          (fila.taller ? "grados__fila-taller" : "") +
          '"><th scope="row">' +
          esc(fila.campo) +
          '</th><td class="grados__materias">' +
          esc(fila.materias) +
          '</td><td class="grados__horas">' +
          fila.horas +
          " h</td></tr>"
        );
      })
      .join("");

    panel.innerHTML =
      '<div class="grados__encabezado">' +
      "<div>" +
      "<h3>" +
      esc(grado.nombre) +
      ' <span class="grados__edad">' +
      esc(grado.edad) +
      "</span></h3>" +
      '<p class="grados__enfoque">' +
      esc(grado.enfoque) +
      "</p>" +
      "<p>" +
      esc(grado.descripcion) +
      "</p>" +
      "</div>" +
      '<div class="grados__proyecto">' +
      '<span class="grados__proyecto-etiqueta">Proyecto del grado</span>' +
      "<h4>" +
      esc(grado.proyecto.titulo) +
      "</h4>" +
      "<p>" +
      esc(grado.proyecto.detalle) +
      "</p>" +
      "</div>" +
      "</div>" +
      '<div class="grados__tabla-caja">' +
      '<table class="grados__tabla">' +
      "<caption>Carga horaria semanal de " +
      esc(grado.nombre) +
      "</caption>" +
      '<thead><tr><th scope="col">Campo formativo</th><th scope="col">Contenidos</th>' +
      '<th scope="col">Horas</th></tr></thead>' +
      "<tbody>" +
      filas +
      "</tbody>" +
      '<tfoot><tr><th scope="row" colspan="2">Total semanal</th>' +
      '<td class="grados__horas">' +
      total +
      " h</td></tr></tfoot>" +
      "</table></div>";
  }

  function iniciar() {
    var pestanas = document.querySelectorAll(".grados__pestana");
    if (!pestanas.length) return;

    pestanas.forEach(function (pestana) {
      pestana.addEventListener("click", function () {
        pestanas.forEach(function (otra) {
          otra.setAttribute("aria-selected", otra === pestana ? "true" : "false");
        });
        dibujarGrado(pestana.getAttribute("data-grado"));
      });
    });

    dibujarGrado("1");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar);
  } else {
    iniciar();
  }
})();
