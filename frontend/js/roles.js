/* =====================================================================
   roles.js — LO QUE CAMBIA SEGÚN EL ROL (las tres páginas)
    1) en el menú: "Material del profe" (con sesión) y "Panel" (profesor y TI)
    2) ventana con el material extra que subieron los profesores
   "Mi progreso" se oculta a los alumnos con CSS (body.rol-alumno).
   Va DESPUÉS de auth.js.
   ===================================================================== */
const rolUsuario = rolActual();
const listasMenu = document.querySelectorAll(".menu-lateral nav ul.baldosas");
const listaAula = listasMenu[listasMenu.length - 1];

function itemMenu(id, href, color, titulo, sub, imagen) {
  return '<li style="--t:' + color + '"><a href="' + href + '" id="' + id + '">' +
    '<span class="m-texto"><b>' + titulo + "</b><small>" + sub + "</small></span>" +
    '<span class="m-burbuja" aria-hidden="true"></span><img class="m-ilus" src="' + imagen + '" alt=""></a></li>';
}

if (rolUsuario !== "invitado") {
  listaAula.insertAdjacentHTML("beforeend", itemMenu("lat-7", "aula.html#material", "#c98a2e", "Material del profe", "Guías y fichas extra", "img/icono-material.svg"));
}
if (rolUsuario === "profesor" || rolUsuario === "ti") {
  const titulo = rolUsuario === "ti" ? "Panel de TI" : "Panel del profesor";
  const sub = rolUsuario === "ti" ? "Licencias, usuarios y más" : "Alumnos, reportes y material";
  document.querySelector(".menu-lateral nav").insertAdjacentHTML("beforeend",
    '<p class="menu-titulo">Gestión</p><ul class="baldosas">' +
    itemMenu("lat-8", "panel.html", "#5d6fb3", titulo, sub, "img/icono-panel.svg") + "</ul>");
}

/* ---------- MATERIAL DEL PROFE (ventana) ---------- */
document.body.insertAdjacentHTML("beforeend",
  '<div class="modal" id="modal-material" role="dialog" aria-modal="true" aria-label="Material del profe">' +
  '<div class="modal-caja"><button class="cerrar icono-btn" id="cerrarMaterial" aria-label="Cerrar">✕</button>' +
  "<h2>Material del profe</h2>" +
  '<p class="ayuda">Fichas, guías y ejercicios extra que subieron los profesores de tu colegio.</p>' +
  '<div id="listaMaterial" class="lista-material"></div></div></div>');

const modalMaterial = document.getElementById("modal-material");
function nombreTema(id) {
  const tema = temas.find((t) => t.id === id);
  return tema ? tema.titulo : "General";
}
async function abrirMaterial() {
  if (typeof cerrarMenu === "function") cerrarMenu();
  modalMaterial.classList.add("activo");
  const caja = document.getElementById("listaMaterial");
  caja.innerHTML = '<p class="ayuda">Cargando…</p>';
  try {
    const lista = await api("/materiales");
    if (lista.length === 0) {
      caja.innerHTML = '<p class="vacio-material">Tus profesores aún no subieron material. ¡Vuelve pronto!</p>';
      return;
    }
    let html = "";
    lista.forEach((m) => {
      const esPdf = m.archivo.endsWith(".pdf");
      html +=
        '<a class="ficha-material" href="uploads/' + m.archivo + '" target="_blank" rel="noopener" style="--c:' +
        ((temas.find((t) => t.id === m.tema) || {}).c || "#5d6fb3") + '">' +
        '<span class="tipo-material">' + (esPdf ? "PDF" : "IMG") + "</span>" +
        "<b>" + m.titulo.replace(/</g, "&lt;") + "</b>" +
        "<small>" + nombreTema(m.tema) + " · " + (m.autor || "TI") + " · " + new Date(m.creado_en).toLocaleDateString("es-PE") + "</small></a>";
    });
    caja.innerHTML = html;
  } catch (error) {
    caja.innerHTML = '<p class="vacio-material">No se pudo cargar: ' + error.message + "</p>";
  }
}
document.getElementById("cerrarMaterial").addEventListener("click", () => modalMaterial.classList.remove("activo"));
modalMaterial.addEventListener("click", (e) => {
  if (e.target === modalMaterial) modalMaterial.classList.remove("activo");
});
const enlaceMaterial = document.getElementById("lat-7");
if (enlaceMaterial) {
  enlaceMaterial.addEventListener("click", (e) => {
    if (document.getElementById("aula")) {
      e.preventDefault();
      abrirMaterial();
    }
  });
  if (document.getElementById("aula") && location.hash === "#material") abrirMaterial();
}
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    modalMaterial.classList.remove("activo");
    if (typeof cerrarLogin === "function") cerrarLogin();
  }
});
