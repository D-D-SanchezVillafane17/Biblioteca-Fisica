/* =====================================================================
   perfil.js — FOTO DE PERFIL Y BIENVENIDA (las dos páginas)
    1) avatares: criaturas originales con bata de científico (SVG)
    2) saludo arriba con la foto y el nombre del usuario
    3) ventana para elegir la foto (se guarda en localStorage)
    4) el profesor saluda por su nombre en el aula
   Va DESPUÉS de auth.js (que ya puso el nombre del usuario).
   ===================================================================== */

// Partes que comparten todos: la bata blanca y los lentes de laboratorio
const bata = '<path d="M18 100c2-20 14-30 32-30s30 10 32 30z" fill="#f4f6f8" stroke="#2b2d33" stroke-width="2.5"/>' +
  '<path d="M50 70l-9 30M50 70l9 30" stroke="#2b2d33" stroke-width="2.5" fill="none"/>' +
  '<rect x="62" y="82" width="8" height="10" rx="1.5" fill="#7aa7d9" stroke="#2b2d33" stroke-width="1.5"/>';
const ojos = (y) => '<circle cx="41" cy="' + y + '" r="4" fill="#1d1e21"/><circle cx="59" cy="' + y + '" r="4" fill="#1d1e21"/>' +
  '<circle cx="42.5" cy="' + (y - 1.5) + '" r="1.3" fill="#fff"/><circle cx="60.5" cy="' + (y - 1.5) + '" r="1.3" fill="#fff"/>';
const lentes = (y) => '<g fill="rgba(170,220,255,.35)" stroke="#2b2d33" stroke-width="2.2"><circle cx="41" cy="' + y + '" r="8"/><circle cx="59" cy="' + y + '" r="8"/></g>' +
  '<path d="M49 ' + y + 'h2" stroke="#2b2d33" stroke-width="2.2"/>';

function svgAvatar(fondo, cuerpo) {
  return '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><circle cx="50" cy="50" r="50" fill="' + fondo + '"/>' + cuerpo + bata + "</svg>";
}

const dibujos = [
  { id: "brotito", nombre: "Brotito", svg: svgAvatar("#cfe8c9",
    '<path d="M50 22c-4-10-14-12-18-8 6 2 10 6 12 10M50 22c3-10 13-13 18-9-6 1-10 5-12 10" fill="#5fae5b" stroke="#2b2d33" stroke-width="2"/>' +
    '<ellipse cx="50" cy="50" rx="25" ry="24" fill="#8fd17c" stroke="#2b2d33" stroke-width="2.5"/>' + ojos(48) +
    '<path d="M44 59q6 5 12 0" stroke="#2b2d33" stroke-width="2.2" fill="none" stroke-linecap="round"/>') },
  { id: "llamita", nombre: "Llamita", svg: svgAvatar("#f8dcc4",
    '<path d="M50 14c6 8 14 10 10 20 6-2 8-8 8-8 4 10 0 18-4 22H36c-6-6-8-16-2-24 0 6 4 8 6 8-4-10 4-14 10-18z" fill="#ff9a3c" stroke="#2b2d33" stroke-width="2"/>' +
    '<ellipse cx="50" cy="52" rx="23" ry="22" fill="#ffb867" stroke="#2b2d33" stroke-width="2.5"/>' + lentes(50) + ojos(50) +
    '<path d="M45 61q5 4 10 0" stroke="#2b2d33" stroke-width="2.2" fill="none" stroke-linecap="round"/>') },
  { id: "gotin", nombre: "Gotín", svg: svgAvatar("#cfe3f4",
    '<path d="M50 16C40 32 26 42 26 54a24 24 0 0 0 48 0c0-12-14-22-24-38z" fill="#6fb3ea" stroke="#2b2d33" stroke-width="2.5"/>' +
    '<ellipse cx="38" cy="44" rx="4" ry="7" fill="#fff" opacity=".6"/>' + ojos(55) +
    '<circle cx="50" cy="64" r="3" fill="#2b2d33"/>') },
  { id: "chispin", nombre: "Chispín", svg: svgAvatar("#f6edbd",
    '<path d="M52 8l-8 14h8l-6 12" fill="none" stroke="#e0a400" stroke-width="4" stroke-linejoin="round"/>' +
    '<rect x="26" y="28" width="48" height="46" rx="22" fill="#ffd84a" stroke="#2b2d33" stroke-width="2.5"/>' +
    '<circle cx="33" cy="56" r="4" fill="#f59a7a"/><circle cx="67" cy="56" r="4" fill="#f59a7a"/>' + ojos(48) +
    '<path d="M45 60q5 5 10 0" stroke="#2b2d33" stroke-width="2.2" fill="none" stroke-linecap="round"/>') },
  { id: "rocosito", nombre: "Rocosito", svg: svgAvatar("#dcd9d4",
    '<path d="M44 28l6-14 6 14z" fill="#b993e6" stroke="#2b2d33" stroke-width="2"/>' +
    '<path d="M26 50l8-18 18-6 16 8 8 18-4 18H30z" fill="#a8a29b" stroke="#2b2d33" stroke-width="2.5" stroke-linejoin="round"/>' +
    '<path d="M36 40l6-3M62 38l4 4" stroke="#7d776f" stroke-width="2"/>' + lentes(52) + ojos(52) +
    '<path d="M44 63h12" stroke="#2b2d33" stroke-width="2.2" stroke-linecap="round"/>') },
  { id: "nubi", nombre: "Nubi", svg: svgAvatar("#e6dcf3",
    '<path d="M30 66c-10 0-12-14-2-16-2-12 12-18 18-10 4-10 20-10 22 2 10-2 14 12 6 16 4 10-6 12-8 8H30z" fill="#fbf9ff" stroke="#2b2d33" stroke-width="2.5"/>' +
    '<circle cx="34" cy="58" r="4" fill="#f2b6c8"/><circle cx="66" cy="58" r="4" fill="#f2b6c8"/>' + ojos(52) +
    '<path d="M46 61q4 3 8 0" stroke="#2b2d33" stroke-width="2.2" fill="none" stroke-linecap="round"/>') },
  { id: "imancito", nombre: "Imancito", svg: svgAvatar("#f4d0d0",
    '<path d="M30 24v26a20 20 0 0 0 40 0V24H58v26a8 8 0 0 1-16 0V24z" fill="#e05656" stroke="#2b2d33" stroke-width="2.5"/>' +
    '<rect x="30" y="20" width="12" height="9" fill="#d9dde2" stroke="#2b2d33" stroke-width="2"/><rect x="58" y="20" width="12" height="9" fill="#d9dde2" stroke="#2b2d33" stroke-width="2"/>' +
    ojos(56) + '<path d="M45 64q5 3 10 0" stroke="#2b2d33" stroke-width="2" fill="none" stroke-linecap="round"/>') },
  { id: "pesita", nombre: "Pesita", svg: svgAvatar("#d8dde6",
    '<path d="M40 30a10 10 0 0 1 20 0" fill="none" stroke="#2b2d33" stroke-width="5"/>' +
    '<path d="M30 36h40l6 34H24z" fill="#59616e" stroke="#2b2d33" stroke-width="2.5" stroke-linejoin="round"/>' +
    '<text x="50" y="47" text-anchor="middle" font-size="8" font-weight="700" fill="#fff" font-family="Arial">1 kg</text>' +
    ojos(56) + '<path d="M45 64q5 3 10 0" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>') },
  { id: "cometin", nombre: "Cometín", svg: svgAvatar("#202a4a",
    '<path d="M28 34L8 20M30 44L6 40M34 26L20 8" stroke="#ffd84a" stroke-width="4" stroke-linecap="round"/>' +
    '<circle cx="50" cy="48" r="22" fill="#ffd84a" stroke="#2b2d33" stroke-width="2.5"/>' +
    lentes(48) + ojos(48)) },
];

/* =====================================================================
   FOTOS DE PERFIL (9)  ←  AQUÍ PUEDES PONER TUS PROPIAS IMÁGENES
   Escribe en "url" el enlace de la imagen (https://...) o una ruta de
   tu carpeta (por ejemplo "img/avatares/pikachu.png").
   Si "url" queda vacío (""), se usa el dibujo que viene incluido.
   Las imágenes se ven en un círculo: mejor si son cuadradas.
   ===================================================================== */
const FOTOS_PERFIL = [
  { nombre: "Brotito", url: "" },
  { nombre: "Llamita", url: "" },
  { nombre: "Gotín", url: "" },
  { nombre: "Chispín", url: "" },
  { nombre: "Rocosito", url: "" },
  { nombre: "Nubi", url: "" },
  { nombre: "Imancito", url: "" },
  { nombre: "Pesita", url: "" },
  { nombre: "Cometín", url: "" },
];

// une cada foto con su dibujo de respaldo
const avatares = FOTOS_PERFIL.map((foto, i) => ({
  id: "avatar-" + i,
  nombre: foto.nombre,
  svg: foto.url
    ? '<img src="' + foto.url + '" alt="" onerror="this.replaceWith(this.nextElementSibling.content.cloneNode(true))"><template>' + dibujos[i].svg + "</template>"
    : dibujos[i].svg,
}));

function usuarioActual() {
  const user = JSON.parse(localStorage.getItem("usuarioActivo"));
  return user ? user.username : "Invitado";
}
function avatarActual() {
  const id = localStorage.getItem("avatar") || "avatar-0";
  return avatares.find((a) => a.id === id) || avatares[0];
}

/* ---------- 2. SALUDO ARRIBA (al lado del botón del menú) ---------- */
document.getElementById("btnMenu").insertAdjacentHTML("beforebegin",
  '<button class="saludo-usuario" id="saludoUsuario" title="Cambiar foto de perfil">' +
  '<span class="saludo-texto"><span class="saludo-hola">¡Hola, <b id="saludoNombre"></b>! <span class="mano" aria-hidden="true">👋</span></span>' +
  '<small class="saludo-frase" id="saludoFrase">¿Listo para experimentar?</small></span>' +
  '<span class="foto-envoltura"><span class="anillo-saludo" aria-hidden="true"></span>' +
  '<span class="foto-perfil" id="fotoCabecera"></span><span class="electron-saludo" aria-hidden="true"></span></span></button>');

// frases que van cambiando debajo del saludo (física + pokémon)
const frasesSaludo = [
  "¿Listo para experimentar?",
  "¡Atrapa todas las fórmulas!",
  "La gravedad te espera ↓",
  "F = m·a ¡a darle con fuerza!",
  "Tu compañero quiere aprender",
  "¡Hoy hay misiones nuevas! ★",
];
let fraseActual = 0;
setInterval(() => {
  const frase = document.getElementById("saludoFrase");
  frase.classList.add("cambia");
  setTimeout(() => {
    fraseActual = (fraseActual + 1) % frasesSaludo.length;
    frase.textContent = frasesSaludo[fraseActual];
    frase.classList.remove("cambia");
  }, 300);
}, 4500);

/* ---------- 3. VENTANA PARA ELEGIR LA FOTO ---------- */
let opciones = "";
avatares.forEach((a) => {
  opciones += '<button class="opcion-avatar" data-id="' + a.id + '">' + a.svg + "<span>" + a.nombre + "</span></button>";
});
document.body.insertAdjacentHTML("beforeend",
  '<div class="modal" id="modal-avatar" role="dialog" aria-modal="true" aria-label="Elige tu foto de perfil">' +
  '<div class="modal-caja caja-avatar"><button class="cerrar icono-btn" id="cerrarAvatar" aria-label="Cerrar">✕</button>' +
  "<h2>Elige tu compañero</h2>" +
  '<p class="ayuda">Científicos del laboratorio del profesor. Tu foto aparece en el menú y arriba de la página.</p>' +
  '<div class="grilla-avatares">' + opciones + "</div></div></div>");

const modalAvatar = document.getElementById("modal-avatar");
function abrirAvatar() {
  if (typeof cerrarMenu === "function") cerrarMenu();
  modalAvatar.classList.add("activo");
  marcarAvatar();
}
function cerrarAvatar() {
  modalAvatar.classList.remove("activo");
}
function marcarAvatar() {
  document.querySelectorAll(".opcion-avatar").forEach((b) => b.classList.toggle("elegido", b.dataset.id === avatarActual().id));
}
document.querySelectorAll(".opcion-avatar").forEach((b) => {
  b.addEventListener("click", () => {
    localStorage.setItem("avatar", b.dataset.id);
    pintarPerfil();
    marcarAvatar();
    setTimeout(cerrarAvatar, 350);
  });
});
document.getElementById("cerrarAvatar").addEventListener("click", cerrarAvatar);
modalAvatar.addEventListener("click", (e) => {
  if (e.target === modalAvatar) cerrarAvatar();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") cerrarAvatar();
});
document.getElementById("saludoUsuario").addEventListener("click", abrirAvatar);

// el perfil del menú también abre la ventana (y muestra un lapicito)
const perfilMenu = document.querySelector(".perfil");
perfilMenu.setAttribute("role", "button");
perfilMenu.setAttribute("tabindex", "0");
perfilMenu.title = "Cambiar foto de perfil";
perfilMenu.addEventListener("click", abrirAvatar);
perfilMenu.addEventListener("keydown", (e) => {
  if (e.key === "Enter") abrirAvatar();
});

function pintarPerfil() {
  const a = avatarActual();
  document.getElementById("fotoCabecera").innerHTML = a.svg;
  document.getElementById("saludoNombre").textContent = usuarioActual();
  const viejo = perfilMenu.querySelector("svg.avatar, .foto-perfil");
  const nuevo = document.createElement("span");
  nuevo.className = "foto-perfil foto-menu";
  nuevo.innerHTML = a.svg + '<span class="lapiz" aria-hidden="true">✎</span>';
  viejo.replaceWith(nuevo);
  // carnet: nivel = 1 + libros resueltos + libros dominados
  let estrellas = 0;
  progreso.forEach((r) => {
    const [a, t] = r.split("/");
    if (a === t) estrellas++;
  });
  let carnet = perfilMenu.querySelector(".carnet-nivel");
  if (carnet === null) {
    perfilMenu.insertAdjacentHTML("afterbegin", '<span class="carnet-titulo" aria-hidden="true">Carnet de científico</span>');
    perfilMenu.querySelector("div").insertAdjacentHTML("beforeend", '<span class="carnet-nivel"></span>');
    carnet = perfilMenu.querySelector(".carnet-nivel");
  }
  carnet.innerHTML = "Nivel " + (1 + progreso.size + estrellas) + ' · <img src="img/estrella.png" alt="estrellas"> ' + estrellas;
}
pintarPerfil();

/* ---------- 4. EL PROFESOR SALUDA POR TU NOMBRE (solo en el aula) ---------- */
if (typeof consejos !== "undefined") {
  const nombre = usuarioActual();
  consejos[0] = nombre === "Invitado"
    ? "¡Bienvenido al aula, entrenador! Toca un objeto para empezar."
    : "¡Bienvenido al aula, " + nombre + "! Toca un objeto para empezar.";
  globo.textContent = consejos[0];
}

// al entrar al aula, el profesor muestra el saludo unos segundos
if (typeof profesor !== "undefined") {
  setTimeout(() => {
    profesor.classList.add("habla");
    setTimeout(() => profesor.classList.remove("habla"), 4500);
  }, 700);
}
