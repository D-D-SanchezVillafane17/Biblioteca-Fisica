/* =====================================================================
   comun.js — LO QUE COMPARTEN LAS DOS PÁGINAS (inicio y aula)
    1) progreso de los cuestionarios (Map + localStorage)
    2) accesibilidad: tema, tamaño de letra, dislexia y reducir estímulos
    3) menú lateral (tres rayas) con el velo oscuro
    4) cifras del inicio
   Este archivo va DESPUÉS de datos.js y ANTES de auth.js.
   ===================================================================== */

const cuerpo = document.body;
const btnMenu = document.getElementById("btnMenu");
const btnCerrarMenu = document.getElementById("btnCerrarMenu");
const menuLateral = document.getElementById("menuLateral");
const velo = document.getElementById("velo");
const btnOscuro = document.getElementById("btnOscuro");
const btnClaro = document.getElementById("btnClaro");
const btnReducir = document.getElementById("btnReducir");
const btnSesion = document.getElementById("btnSesion");

/* ---------- 1. PROGRESO ---------- */
const progreso = new Map();

temas.forEach((tema) => {
  const guardado = localStorage.getItem("progreso-" + tema.id);
  if (guardado !== null) progreso.set(tema.id, guardado);
});

function guardarProgreso(id, resultado) {
  progreso.set(id, resultado);
  localStorage.setItem("progreso-" + id, resultado);
  const tema = temas.find((t) => t.id === id);
  registrarActividad("cuestionario", "Resolvió el cuestionario de " + tema.titulo + " (" + resultado + ")");
  // también al servidor, para que el profesor lo vea
  const [aciertos, total] = resultado.split("/");
  enviarAlServidor("/progreso", { libro: id, aciertos: Number(aciertos), total: Number(total) });
}

// Borra todo el progreso (botón «Reiniciar progreso» de Mi progreso)
function borrarProgreso() {
  temas.forEach((tema) => localStorage.removeItem("progreso-" + tema.id));
  progreso.clear();
}

/* ---------- 2. ACCESIBILIDAD ---------- */
const btnContraste = document.getElementById("btnContraste");
const btnDislexia = document.getElementById("btnDislexia");
const btnLetraMenos = document.getElementById("btnLetraMenos");
const btnLetraMas = document.getElementById("btnLetraMas");
const valorLetra = document.getElementById("valorLetra");
const porcentajes = ["100%", "115%", "130%"];
let nivelLetra = 0;

function ponerTema(nombre) {
  cuerpo.classList.remove("claro", "contraste");
  btnOscuro.classList.remove("activo");
  btnClaro.classList.remove("activo");
  btnContraste.classList.remove("activo");
  if (nombre === "claro") {
    cuerpo.classList.add("claro");
    btnClaro.classList.add("activo");
  } else if (nombre === "contraste") {
    cuerpo.classList.add("contraste");
    btnContraste.classList.add("activo");
  } else {
    nombre = "oscuro";
    btnOscuro.classList.add("activo");
  }
  localStorage.setItem("tema", nombre);
}

function ponerInterruptor(boton, clase, activar) {
  if (activar) {
    cuerpo.classList.add(clase);
    boton.classList.add("activo");
    boton.textContent = "Sí";
    localStorage.setItem(clase, "si");
  } else {
    cuerpo.classList.remove(clase);
    boton.classList.remove("activo");
    boton.textContent = "No";
    localStorage.setItem(clase, "no");
  }
  actualizarDocumento();
}

function ponerLetra(nivel) {
  if (nivel < 0) nivel = 0;
  if (nivel > 2) nivel = 2;
  nivelLetra = nivel;
  cuerpo.classList.remove("letra-1", "letra-2");
  if (nivel > 0) cuerpo.classList.add("letra-" + nivel);
  valorLetra.textContent = porcentajes[nivel];
  btnLetraMenos.disabled = nivel === 0;
  btnLetraMas.disabled = nivel === 2;
  localStorage.setItem("letra", nivel);
  actualizarDocumento();
}

function actualizarDocumento() {
  // la fuente para dislexia ya NO cambia a modo documento: el libro se sigue abriendo
  const leerComoDocumento = cuerpo.classList.contains("reducido") || nivelLetra > 0;
  if (leerComoDocumento) {
    cuerpo.classList.add("documento");
  } else {
    cuerpo.classList.remove("documento");
  }
}

function aplicarAjustes() {
  ponerTema(localStorage.getItem("tema"));
  ponerLetra(Number(localStorage.getItem("letra")));
  ponerInterruptor(btnDislexia, "dislexia", localStorage.getItem("dislexia") === "si");
  ponerInterruptor(btnReducir, "reducido", localStorage.getItem("reducido") === "si");
}
aplicarAjustes();

window.addEventListener("pageshow", aplicarAjustes);
window.addEventListener("focus", aplicarAjustes);

btnOscuro.addEventListener("click", () => ponerTema("oscuro"));
btnClaro.addEventListener("click", () => ponerTema("claro"));
btnContraste.addEventListener("click", () => ponerTema("contraste"));
btnLetraMenos.addEventListener("click", () => ponerLetra(nivelLetra - 1));
btnLetraMas.addEventListener("click", () => ponerLetra(nivelLetra + 1));
btnDislexia.addEventListener("click", () => ponerInterruptor(btnDislexia, "dislexia", !cuerpo.classList.contains("dislexia")));
btnReducir.addEventListener("click", () => ponerInterruptor(btnReducir, "reducido", !cuerpo.classList.contains("reducido")));

/* ---------- 3. MENÚ LATERAL ---------- */
// barrita del botón «Mi progreso» (libros resueltos de 6)
function dibujarBotonProgreso() {
  const relleno = document.getElementById("mpRelleno");
  if (relleno === null) return;
  relleno.style.width = Math.round((progreso.size / temas.length) * 100) + "%";
  document.getElementById("mpCuenta").textContent = progreso.size + " de " + temas.length + " libros";
  // mini estante: los 6 lomos; los que faltan se ven grises
  let lomos = "";
  temas.forEach((tema, i) => {
    lomos += '<span class="mini-lomo' + (progreso.has(tema.id) ? "" : " falta") + '" style="--i:' + i + ";background-image:url(img/lomos/" + tema.id + '.jpg)"></span>';
  });
  document.getElementById("mpLomos").innerHTML = lomos;
}
function abrirMenu() {
  dibujarBotonProgreso();
  menuLateral.classList.add("active");
  velo.classList.add("active");
  btnCerrarMenu.focus();
}
function cerrarMenu() {
  menuLateral.classList.remove("active");
  velo.classList.remove("active");
}

btnMenu.addEventListener("click", abrirMenu);
btnCerrarMenu.addEventListener("click", cerrarMenu);
velo.addEventListener("click", cerrarMenu);
document.addEventListener("keydown", (evento) => {
  if (evento.key === "Escape") cerrarMenu();
});

const enlacesMenu = new Array(0, 1, 2, 3, 4, 5, 6);
enlacesMenu.forEach((n) => {
  document.getElementById("lat-" + n).addEventListener("click", cerrarMenu);
});

/* ---------- 4. CIFRAS DEL INICIO ---------- */
function dibujarCifras() {
  const cifras = document.getElementById("cifras");
  if (cifras === null) return;
  let listos = 0;
  temas.forEach((tema) => {
    if (tema.paginas.length > 0) listos++;
  });
  cifras.innerHTML =
    "<li><b>" + temas.length + "</b>libros</li>" +
    "<li><b>" + listos + "</b>listos para leer</li>" +
    "<li><b>" + progreso.size + "</b>cuestionarios resueltos</li>";
}
dibujarCifras();

/* ---------- 5. REGISTRO DE USO (para el reporte del colegio) ----------
   - uso-dias: { "2026-11-30": { seg: 840, sesiones: 2 }, ... }
   - uso-actividad: las últimas 60 acciones { t: fecha en ms, tipo, texto }
   - uso-desde: el día de la primera visita
   El tiempo SOLO suma si la pestaña está visible y hubo movimiento,
   teclado, toque o scroll en los últimos 2 minutos (si el niño deja la
   página abierta y se va, no cuenta). */
const PASO_USO = 15; // cada 15 segundos
let ultimaInteraccion = Date.now();

function fechaClave(fecha) {
  const dos = (x) => String(x).padStart(2, "0");
  return fecha.getFullYear() + "-" + dos(fecha.getMonth() + 1) + "-" + dos(fecha.getDate());
}
function leerUso(clave, vacio) {
  try {
    return JSON.parse(localStorage.getItem(clave)) || vacio;
  } catch (error) {
    return vacio;
  }
}
function registrarActividad(tipo, texto) {
  const lista = leerUso("uso-actividad", []);
  lista.unshift({ t: Date.now(), tipo: tipo, texto: texto });
  localStorage.setItem("uso-actividad", JSON.stringify(lista.slice(0, 60)));
  enviarAlServidor("/actividad", { tipo: tipo, texto: texto });
}

// Envía datos al servidor solo si hay sesión (api está en auth.js).
// Si falla (sin internet), no rompe nada: queda guardado en el navegador.
function enviarAlServidor(ruta, datos) {
  if (typeof api !== "function" || !localStorage.getItem("token")) return;
  api(ruta, { method: "POST", body: datos }).catch(() => {});
}
let segundosPendientes = 0;

["mousemove", "keydown", "scroll", "touchstart", "click"].forEach((evento) => {
  window.addEventListener(evento, () => (ultimaInteraccion = Date.now()), { passive: true });
});

// primera visita y una sesión nueva por cada vez que se abre el sitio
if (localStorage.getItem("uso-desde") === null) localStorage.setItem("uso-desde", fechaClave(new Date()));
if (sessionStorage.getItem("sesion-contada") === null) {
  sessionStorage.setItem("sesion-contada", "si");
  const dias = leerUso("uso-dias", {});
  const hoyClave = fechaClave(new Date());
  dias[hoyClave] = dias[hoyClave] || { seg: 0, sesiones: 0 };
  dias[hoyClave].sesiones++;
  localStorage.setItem("uso-dias", JSON.stringify(dias));
  registrarActividad("sesion", "Entró a la Biblioteca de Física");
  setTimeout(() => enviarAlServidor("/uso", { segundos: 0, sesion: true }), 500);
}

setInterval(() => {
  const activo = document.visibilityState === "visible" && Date.now() - ultimaInteraccion < 120000;
  if (!activo) return;
  const dias = leerUso("uso-dias", {});
  const hoyClave = fechaClave(new Date());
  dias[hoyClave] = dias[hoyClave] || { seg: 0, sesiones: 1 };
  dias[hoyClave].seg += PASO_USO;
  localStorage.setItem("uso-dias", JSON.stringify(dias));
  // cada minuto se manda al servidor el tiempo activo acumulado
  segundosPendientes += PASO_USO;
  if (segundosPendientes >= 60) {
    enviarAlServidor("/uso", { segundos: segundosPendientes });
    segundosPendientes = 0;
  }
}, PASO_USO * 1000);

// "2 h 05 min" a partir de segundos
function formatoTiempo(seg) {
  const h = Math.floor(seg / 3600);
  const m = Math.floor((seg % 3600) / 60);
  if (h === 0) return m + " min";
  return h + " h " + String(m).padStart(2, "0") + " min";
}

/* ---------- 6. "VIDEITOS" DEL MENÚ ----------
   Al pasar el mouse por una tarjeta del menú se ve una escena animada
   pequeña (hecha con CSS) relacionada con esa sección. */
const escenasMenu = {
  0: '<span class="pista-auto"></span><img class="ve-auto" src="img/carrito.png" alt="">',
  1: '<span class="ve-pokebola"></span><span class="ve-sombra"></span>',
  6: '<img class="ve-estrella" src="img/estrella.png" alt=""><span class="ve-chispa c1">✦</span><span class="ve-chispa c2">✦</span><span class="ve-chispa c3">✦</span>',
  2: '<span class="ve-formulas">F = m·a<br>v = d / t<br>a = Δv / t<br>P = m·g<br>F = m·a<br>v = d / t</span>',
  3: '<img class="ve-matraz" src="img/matraz.png" alt=""><span class="ve-burbuja b1"></span><span class="ve-burbuja b2"></span><span class="ve-burbuja b3"></span>',
  4: '<span class="ve-letras">A B C D E F G H I J K L M N Ñ O P Q R S T U V W X Y Z A B C D E F G</span>',
};
Object.keys(escenasMenu).forEach((n) => {
  const enlace = document.getElementById("lat-" + n);
  if (enlace) enlace.insertAdjacentHTML("beforeend", '<span class="m-video" aria-hidden="true">' + escenasMenu[n] + "</span>");
});
