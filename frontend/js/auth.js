/* =====================================================================
   auth.js — INICIO DE SESIÓN, ROLES Y CONEXIÓN CON EL SERVIDOR
    1) api(): pide datos al servidor mandando el token de la sesión
    2) ventana de iniciar sesión / registrarse (con código del colegio)
    3) roles: clase "rol-alumno", "rol-profesor" o "rol-ti" en el <body>
    4) el aula pide iniciar sesión (la página funciona con licencia)
    5) aviso y modo mantenimiento que pone TI
   Va DESPUÉS de comun.js y ANTES de perfil.js.
   ===================================================================== */
const API_URL = ""; // vacío = el mismo servidor (node server.js sirve la página)

function sesionActual() {
  try {
    return { token: localStorage.getItem("token"), usuario: JSON.parse(localStorage.getItem("usuarioActivo")) };
  } catch (error) {
    return { token: null, usuario: null };
  }
}
function rolActual() {
  const u = sesionActual().usuario;
  return u ? u.rol : "invitado";
}

// fetch con el token. Si el servidor dice 401, la sesión venció: se cierra.
async function api(ruta, opciones = {}) {
  const token = localStorage.getItem("token");
  const respuesta = await fetch(API_URL + ruta, {
    method: opciones.method || "GET",
    headers: Object.assign({ "Content-Type": "application/json" }, token ? { Authorization: "Bearer " + token } : {}),
    body: opciones.body ? JSON.stringify(opciones.body) : undefined,
  });
  const datos = await respuesta.json().catch(() => ({}));
  if (respuesta.status === 401 && token) cerrarSesion(datos.error);
  if (!respuesta.ok) throw new Error(datos.error || "Error del servidor");
  return datos;
}

function cerrarSesion(mensaje) {
  localStorage.removeItem("token");
  localStorage.removeItem("usuarioActivo");
  if (mensaje) sessionStorage.setItem("aviso-sesion", mensaje);
  location.href = "index.html";
}

/* ---------- 2. VENTANA DE INICIAR SESIÓN ---------- */
document.body.insertAdjacentHTML("beforeend", `
<div class="modal" id="modalAuth" role="dialog" aria-modal="true" aria-labelledby="tituloAuth">
  <div class="modal-caja caja-auth">
    <button class="cerrar icono-btn" id="cerrarModalAuth" aria-label="Cerrar">✕</button>
    <h2 id="tituloAuth">Iniciar sesión</h2>
    <p class="ayuda" id="ayudaAuth">Entra con la cuenta que te dio tu colegio.</p>
    <form id="formAuth" class="form-auth">
      <label id="filaUser" hidden>Nombre de usuario
        <input type="text" id="authUser" autocomplete="username" minlength="3">
      </label>
      <label>
        <span id="etiquetaId">Usuario o correo</span>
        <input type="text" id="authIdentificador" required autocomplete="email">
      </label>
      <label>Contraseña
        <input type="password" id="authPass" required minlength="6" autocomplete="current-password">
      </label>
      <label id="filaCodigo" hidden>Código de tu colegio
        <input type="text" id="authCodigo" placeholder="FIS-XXXX-XXXX" autocomplete="off">
        <small>Te lo da tu profesor o el área de TI de tu colegio.</small>
      </label>
      <p class="msg-auth" id="msgAuth" role="alert"></p>
      <button type="submit" class="btn" id="btnSubmitAuth">Entrar</button>
    </form>
    <p class="cambiar-auth"><a href="#" id="cambiarModoAuth">¿Eres alumno nuevo? Regístrate con el código de tu colegio</a></p>
  </div>
</div>`);

const modalAuth = document.getElementById("modalAuth");
const authUser = document.getElementById("authUser");
const authIdentificador = document.getElementById("authIdentificador");
const authPass = document.getElementById("authPass");
const authCodigo = document.getElementById("authCodigo");
const msgAuth = document.getElementById("msgAuth");
let esRegistro = false;

function abrirLogin() {
  if (typeof cerrarMenu === "function") cerrarMenu();
  msgAuth.textContent = "";
  modalAuth.classList.add("activo");
  authIdentificador.focus();
}
function cerrarLogin() {
  modalAuth.classList.remove("activo");
}

function ponerModo(registro) {
  esRegistro = registro;
  msgAuth.textContent = "";
  document.getElementById("tituloAuth").textContent = registro ? "Crear cuenta de alumno" : "Iniciar sesión";
  document.getElementById("ayudaAuth").textContent = registro
    ? "Necesitas el código de la licencia de tu colegio."
    : "Entra con la cuenta que te dio tu colegio.";
  document.getElementById("filaUser").hidden = !registro;
  document.getElementById("filaCodigo").hidden = !registro;
  authUser.required = registro;
  authCodigo.required = registro;
  document.getElementById("etiquetaId").textContent = registro ? "Correo electrónico" : "Usuario o correo";
  authIdentificador.type = registro ? "email" : "text";
  document.getElementById("btnSubmitAuth").textContent = registro ? "Registrarme" : "Entrar";
  document.getElementById("cambiarModoAuth").textContent = registro
    ? "¿Ya tienes cuenta? Inicia sesión"
    : "¿Eres alumno nuevo? Regístrate con el código de tu colegio";
}

document.getElementById("cerrarModalAuth").addEventListener("click", cerrarLogin);
document.getElementById("cambiarModoAuth").addEventListener("click", (e) => {
  e.preventDefault();
  ponerModo(!esRegistro);
});

document.getElementById("formAuth").addEventListener("submit", async (e) => {
  e.preventDefault();
  msgAuth.className = "msg-auth";
  msgAuth.textContent = "Conectando…";
  try {
    if (esRegistro) {
      await api("/registro", { method: "POST", body: {
        username: authUser.value.trim(), email: authIdentificador.value.trim(),
        password: authPass.value, codigo: authCodigo.value.trim(),
      } });
      const correo = authIdentificador.value;
      ponerModo(false);
      authIdentificador.value = correo;
      msgAuth.className = "msg-auth ok";
      msgAuth.textContent = "¡Cuenta creada! Ahora inicia sesión.";
    } else {
      const datos = await api("/login", { method: "POST", body: { identificador: authIdentificador.value.trim(), password: authPass.value } });
      localStorage.setItem("token", datos.token);
      localStorage.setItem("usuarioActivo", JSON.stringify(datos.usuario));
      // el progreso que había en este navegador era de otra persona (o de invitado)
      temas.forEach((t) => localStorage.removeItem("progreso-" + t.id));
      location.reload();
    }
  } catch (error) {
    msgAuth.textContent = error.message === "Failed to fetch"
      ? "No hay conexión con el servidor (¿está corriendo node server.js?)."
      : error.message;
  }
});

/* ---------- 3. ROLES ---------- */
const nombresRol = { alumno: "Alumno", profesor: "Profesor", ti: "TI", invitado: "Invitado" };
function aplicarRol() {
  const rol = rolActual();
  cuerpo.classList.remove("rol-invitado", "rol-alumno", "rol-profesor", "rol-ti");
  cuerpo.classList.add("rol-" + rol);
  const u = sesionActual().usuario;
  if (u) {
    document.getElementById("perfilNombre").textContent = u.username;
    document.getElementById("perfilCorreo").textContent = u.email;
    btnSesion.textContent = "Cerrar sesión";
  } else {
    btnSesion.textContent = "Iniciar sesión";
  }
  // etiqueta con el rol (y el colegio) debajo del correo
  let etiqueta = document.getElementById("etiquetaRol");
  if (!etiqueta) {
    document.getElementById("perfilCorreo").insertAdjacentHTML("afterend", '<span class="etiqueta-rol" id="etiquetaRol"></span>');
    etiqueta = document.getElementById("etiquetaRol");
  }
  etiqueta.textContent = nombresRol[rol] + (u && u.colegio ? " · " + u.colegio : "");
}
aplicarRol();

btnSesion.addEventListener("click", () => {
  if (sesionActual().token) cerrarSesion();
  else abrirLogin();
});

// actualiza el rol con el servidor (si TI lo cambió, se nota al recargar)
if (sesionActual().token) {
  api("/yo").then((datos) => {
    localStorage.setItem("usuarioActivo", JSON.stringify(datos.usuario));
    aplicarRol();
    return api("/progreso");
  }).then((filas) => {
    // el progreso de la cuenta (guardado en el servidor) reemplaza al del navegador
    if (!filas) return;
    filas.forEach((f) => {
      progreso.set(f.libro, f.aciertos + "/" + f.total);
      localStorage.setItem("progreso-" + f.libro, f.aciertos + "/" + f.total);
    });
    if (typeof dibujarEstante === "function") dibujarEstante();
    if (typeof dibujarCifras === "function") dibujarCifras();
  }).catch(() => {});
}

/* ---------- 4. EL AULA PIDE SESIÓN ---------- */
if (document.getElementById("aula") && !sesionActual().token) {
  cuerpo.classList.add("sin-acceso");
  document.body.insertAdjacentHTML("beforeend",
    '<div class="bloqueo-aula" id="bloqueoAula"><div class="caja-bloqueo">' +
    '<img src="img/profesor-sticker.png" alt="">' +
    "<h2>El aula es para alumnos de colegios con licencia</h2>" +
    "<p>Inicia sesión con tu cuenta, o regístrate con el código que te dio tu colegio.</p>" +
    '<div class="botones-bloqueo"><button class="btn" id="bloqueoEntrar">Iniciar sesión</button>' +
    '<a class="btn btn-sec" href="index.html">Volver al inicio</a></div></div></div>');
  document.getElementById("bloqueoEntrar").addEventListener("click", abrirLogin);
}

/* ---------- 5. AVISO Y MANTENIMIENTO ---------- */
function mostrarAviso(texto) {
  if (!texto) return;
  document.body.insertAdjacentHTML("afterbegin",
    '<div class="aviso-general" role="status"><span>' + texto.replace(/</g, "&lt;") + '</span><button aria-label="Cerrar aviso">✕</button></div>');
  document.querySelector(".aviso-general button").addEventListener("click", (e) => e.target.parentElement.remove());
}
mostrarAviso(sessionStorage.getItem("aviso-sesion"));
sessionStorage.removeItem("aviso-sesion");
fetch(API_URL + "/config").then((r) => r.json()).then((config) => {
  if (config.mantenimiento === "si") mostrarAviso("🔧 La página está en mantenimiento. Algunas funciones pueden no estar disponibles.");
  if (config.aviso) mostrarAviso(config.aviso);
}).catch(() => {});
