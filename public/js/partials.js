/**
 * Inyecta el menú y el pie compartidos, y enciende los comportamientos
 * comunes a todas las páginas: menú de celular, página activa y la
 * animación de aparición al hacer scroll.
 *
 * El menú y el pie viven en public/partials/ para editarlos en un solo
 * lugar en vez de repetirlos en las cinco páginas.
 */
(function () {
  "use strict";

  /** Marca en el menú el enlace de la página que se está viendo. */
  function marcarPaginaActual() {
    var archivo = window.location.pathname.split("/").pop() || "index.html";
    var enlaces = document.querySelectorAll(".nav__enlace");
    for (var i = 0; i < enlaces.length; i++) {
      if (enlaces[i].getAttribute("data-pagina") === archivo) {
        enlaces[i].setAttribute("aria-current", "page");
      }
    }
  }

  /** Abre y cierra el menú en pantallas chicas. */
  function activarMenuCelular() {
    var boton = document.querySelector(".nav__hamburguesa");
    var lista = document.getElementById("nav-enlaces");
    if (!boton || !lista) return;

    boton.addEventListener("click", function () {
      var abierto = lista.classList.toggle("abierto");
      boton.setAttribute("aria-expanded", abierto ? "true" : "false");
      boton.setAttribute("aria-label", abierto ? "Cerrar el menú" : "Abrir el menú");
    });

    // Al elegir una opción, el menú se cierra solo.
    lista.addEventListener("click", function (evento) {
      if (evento.target.closest("a")) {
        lista.classList.remove("abierto");
        boton.setAttribute("aria-expanded", "false");
        boton.setAttribute("aria-label", "Abrir el menú");
      }
    });
  }

  /** Hace aparecer los bloques conforme entran a la pantalla. */
  function activarAparicion() {
    var elementos = document.querySelectorAll(".revelar");
    if (!elementos.length) return;

    if (!("IntersectionObserver" in window)) {
      for (var i = 0; i < elementos.length; i++) elementos[i].classList.add("visible");
      return;
    }

    var observador = new IntersectionObserver(
      function (entradas) {
        entradas.forEach(function (entrada) {
          if (entrada.isIntersecting) {
            entrada.target.classList.add("visible");
            observador.unobserve(entrada.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
    );

    elementos.forEach(function (elemento) {
      observador.observe(elemento);
    });
  }

  /** Trae un partial y lo coloca dentro del contenedor indicado. */
  function cargarPartial(ruta, contenedor) {
    return fetch(ruta)
      .then(function (respuesta) {
        if (!respuesta.ok) throw new Error("No se pudo cargar " + ruta);
        return respuesta.text();
      })
      .then(function (html) {
        contenedor.innerHTML = html;
      });
  }

  function iniciar() {
    var ranuraMenu = document.getElementById("ranura-nav");
    var ranuraPie = document.getElementById("ranura-pie");
    var pendientes = [];

    if (ranuraMenu) pendientes.push(cargarPartial("/partials/nav.html", ranuraMenu));
    if (ranuraPie) pendientes.push(cargarPartial("/partials/footer.html", ranuraPie));

    Promise.all(pendientes)
      .then(function () {
        marcarPaginaActual();
        activarMenuCelular();
      })
      .catch(function (error) {
        console.error("Falló la carga de las partes compartidas:", error);
      });

    // La aparición no depende de los partials: se enciende de inmediato.
    activarAparicion();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar);
  } else {
    iniciar();
  }
})();
