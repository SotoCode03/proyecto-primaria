/**
 * Carrusel de la galería.
 *
 * La foto activa ocupa el centro y las demás quedan en miniatura al costado.
 * Al pasar a la siguiente, la que estaba en el cuadro se encoge y se desvanece
 * mientras la nueva entra creciendo: el efecto que se pidió para esta sección.
 *
 * Se puede navegar con las flechas, con el teclado, deslizando el dedo en
 * celular o tocando una miniatura.
 */
(function () {
  "use strict";

  var FOTOS = [
    {
      archivo: "01_biblioteca",
      titulo: "Biblioteca escolar",
      texto:
        "Más de cuatro mil títulos organizados por edad lectora, con un rincón de lectura en voz alta para los primeros grados.",
      inteligencia: "Lingüística",
      color: "var(--int-linguistica)"
    },
    {
      archivo: "02_laboratorio",
      titulo: "Laboratorio de ciencias",
      texto:
        "Material adaptado a la primaria para que cada estudiante formule su propia pregunta y diseñe cómo responderla.",
      inteligencia: "Lógico-matemática",
      color: "var(--int-logica)"
    },
    {
      archivo: "03_comedor",
      titulo: "Comedor escolar",
      texto:
        "Menú supervisado por nutrición, con opciones para ambos turnos y espacio para que los grupos coman juntos.",
      inteligencia: "Interpersonal",
      color: "var(--int-interpersonal)"
    },
    {
      archivo: "04_area_deportiva",
      titulo: "Área deportiva",
      texto:
        "Cancha de usos múltiples y pista para atletismo, sede del taller de deporte y de los torneos internos.",
      inteligencia: "Corporal-cinestésica",
      color: "var(--int-corporal)"
    },
    {
      archivo: "05_jardines",
      titulo: "Jardines y huerto",
      texto:
        "Áreas verdes con huerto escolar y composta, donde el taller naturalista siembra y registra cada temporada.",
      inteligencia: "Naturalista",
      color: "var(--int-naturalista)"
    },
    {
      archivo: "06_salon_musica",
      titulo: "Salón de música",
      texto:
        "Sala acondicionada con percusiones, teclados y flautas para el coro escolar y la apreciación musical.",
      inteligencia: "Musical",
      color: "var(--int-musical)"
    },
    {
      archivo: "07_taller_arte",
      titulo: "Taller de arte",
      texto:
        "Caballetes, mesas de modelado y muro de exposición permanente con el trabajo reciente de los grupos.",
      inteligencia: "Espacial",
      color: "var(--int-espacial)"
    },
    {
      archivo: "08_zona_convivencia",
      titulo: "Zona de convivencia",
      texto:
        "Espacio techado para el receso, las asambleas de grupo y la resolución de conflictos entre pares.",
      inteligencia: "Intrapersonal",
      color: "var(--int-intrapersonal)"
    },
    {
      archivo: "09_salon_clases",
      titulo: "Salón de clases",
      texto:
        "Grupos de máximo 25 estudiantes, con mobiliario que se reacomoda según el trabajo sea individual o en equipo.",
      inteligencia: "Lingüística",
      color: "var(--int-linguistica)"
    },
    {
      archivo: "10_foto_grupal",
      titulo: "Comunidad Prisma",
      texto:
        "Estudiantes, docentes y familias: los tres lados que sostienen el proyecto educativo de la escuela.",
      inteligencia: "Interpersonal",
      color: "var(--int-interpersonal)"
    }
  ];

  var RUTA_GRANDE = "/img/galeria/";
  var RUTA_MINI = "/img/galeria/mini/";

  var indice = 0;
  var marco = document.getElementById("galeria-marco");
  var info = document.getElementById("galeria-info");
  var tiraMiniaturas = document.getElementById("galeria-miniaturas");
  var contador = document.getElementById("galeria-contador");
  var barra = document.getElementById("galeria-barra");
  var visor = document.getElementById("visor");
  var visorImagen = document.getElementById("visor-imagen");
  var visorPie = document.getElementById("visor-pie");

  if (!marco || !tiraMiniaturas) return;

  /** Escapa texto antes de meterlo al HTML. */
  function esc(texto) {
    return String(texto)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /** Crea las diez imágenes apiladas y las diez miniaturas. */
  function construir() {
    var laminas = "";
    var minis = "";

    FOTOS.forEach(function (foto, i) {
      laminas +=
        '<img class="galeria__lamina' +
        (i === 0 ? " activa" : "") +
        '" src="' +
        RUTA_GRANDE +
        esc(foto.archivo) +
        '.webp" alt="' +
        esc(foto.titulo) +
        '" ' +
        (i === 0 ? 'fetchpriority="high"' : 'loading="lazy"') +
        " />";

      minis +=
        '<button class="galeria__mini' +
        (i === 0 ? " activa" : "") +
        '" type="button" role="tab" data-indice="' +
        i +
        '" style="--color: ' +
        foto.color +
        '" aria-selected="' +
        (i === 0) +
        '" aria-label="Ver: ' +
        esc(foto.titulo) +
        '">' +
        '<img src="' +
        RUTA_MINI +
        esc(foto.archivo) +
        '.webp" alt="" loading="lazy" />' +
        '<span class="galeria__mini-numero">' +
        (i + 1) +
        "</span>" +
        "</button>";
    });

    marco.innerHTML = laminas;
    tiraMiniaturas.innerHTML = minis;
  }

  /** Actualiza el texto que acompaña a la foto activa. */
  function dibujarInfo() {
    var foto = FOTOS[indice];
    info.innerHTML =
      '<span class="galeria__etiqueta" style="--color: ' +
      foto.color +
      '">Inteligencia ' +
      esc(foto.inteligencia.toLowerCase()) +
      "</span>" +
      "<h2>" +
      esc(foto.titulo) +
      "</h2>" +
      "<p>" +
      esc(foto.texto) +
      "</p>";
  }

  /** Lleva la foto indicada al centro del escenario. */
  function mostrar(nuevo) {
    var total = FOTOS.length;
    nuevo = ((nuevo % total) + total) % total; // da la vuelta en ambos sentidos
    if (nuevo === indice) return;

    var laminas = marco.querySelectorAll(".galeria__lamina");
    var haciaAdelante = nuevo > indice || (indice === total - 1 && nuevo === 0);

    var saliente = laminas[indice];
    var entrante = laminas[nuevo];

    // La que estaba en el cuadro se encoge; la nueva entra creciendo.
    saliente.classList.remove("activa");
    saliente.classList.add(haciaAdelante ? "sale-izquierda" : "sale-derecha");

    entrante.classList.remove("sale-izquierda", "sale-derecha");
    entrante.classList.add("entra");

    // Se fuerza el cálculo del estilo para que la transición sí ocurra.
    void entrante.offsetWidth;
    entrante.classList.remove("entra");
    entrante.classList.add("activa");

    window.setTimeout(function () {
      saliente.classList.remove("sale-izquierda", "sale-derecha");
    }, 620);

    indice = nuevo;
    actualizarAccesorios();
    dibujarInfo();
  }

  /** Sincroniza miniaturas, contador y barra de avance. */
  function actualizarAccesorios() {
    var minis = tiraMiniaturas.querySelectorAll(".galeria__mini");
    for (var i = 0; i < minis.length; i++) {
      var activa = i === indice;
      minis[i].classList.toggle("activa", activa);
      minis[i].setAttribute("aria-selected", activa ? "true" : "false");
    }

    if (contador) contador.textContent = indice + 1 + " / " + FOTOS.length;
    if (barra) barra.style.width = ((indice + 1) / FOTOS.length) * 100 + "%";

    // La miniatura activa se mantiene a la vista.
    var activaEl = minis[indice];
    if (activaEl && activaEl.scrollIntoView) {
      activaEl.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
    }
  }

  /** Abre la vista ampliada de la foto activa. */
  function abrirVisor() {
    if (!visor) return;
    var foto = FOTOS[indice];
    visorImagen.src = RUTA_GRANDE + foto.archivo + ".webp";
    visorImagen.alt = foto.titulo;
    visorPie.textContent = foto.titulo;
    visor.hidden = false;
    document.body.style.overflow = "hidden";
    visor.querySelector(".visor__cerrar").focus();
  }

  function cerrarVisor() {
    if (!visor) return;
    visor.hidden = true;
    document.body.style.overflow = "";
  }

  function conectarEventos() {
    var anterior = document.querySelector(".galeria__flecha--anterior");
    var siguiente = document.querySelector(".galeria__flecha--siguiente");

    if (anterior) anterior.addEventListener("click", function () { mostrar(indice - 1); });
    if (siguiente) siguiente.addEventListener("click", function () { mostrar(indice + 1); });

    tiraMiniaturas.addEventListener("click", function (evento) {
      var boton = evento.target.closest(".galeria__mini");
      if (boton) mostrar(parseInt(boton.getAttribute("data-indice"), 10));
    });

    marco.addEventListener("click", abrirVisor);

    if (visor) {
      visor.querySelector(".visor__cerrar").addEventListener("click", cerrarVisor);
      visor.addEventListener("click", function (evento) {
        if (evento.target === visor) cerrarVisor();
      });
    }

    document.addEventListener("keydown", function (evento) {
      if (visor && !visor.hidden) {
        if (evento.key === "Escape") cerrarVisor();
        if (evento.key === "ArrowRight") { mostrar(indice + 1); abrirVisor(); }
        if (evento.key === "ArrowLeft") { mostrar(indice - 1); abrirVisor(); }
        return;
      }
      if (evento.key === "ArrowRight") mostrar(indice + 1);
      if (evento.key === "ArrowLeft") mostrar(indice - 1);
    });

    // Deslizar con el dedo en celular y tableta.
    var inicioX = 0;
    var inicioY = 0;
    marco.addEventListener(
      "touchstart",
      function (evento) {
        inicioX = evento.changedTouches[0].clientX;
        inicioY = evento.changedTouches[0].clientY;
      },
      { passive: true }
    );

    marco.addEventListener(
      "touchend",
      function (evento) {
        var dx = evento.changedTouches[0].clientX - inicioX;
        var dy = evento.changedTouches[0].clientY - inicioY;
        // Solo cuenta si el gesto fue claramente horizontal.
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
          mostrar(dx < 0 ? indice + 1 : indice - 1);
        }
      },
      { passive: true }
    );
  }

  construir();
  dibujarInfo();
  actualizarAccesorios();
  conectarEventos();
})();
