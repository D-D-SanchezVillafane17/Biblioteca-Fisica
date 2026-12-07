/* =====================================================================
   panel.js — PANEL DEL PROFESOR Y DE TI (panel.html)
   Profesor: Alumnos (reporte de cada uno) y Material.
   TI: lo mismo + Licencias, Usuarios y Mantenimiento.
   Todo lo valida también el servidor: aquí solo se dibuja.
   ===================================================================== */
const rolPanel = rolActual();
const contenido = document.getElementById("panelContenido");
const escapar = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const fecha = (f) => (f ? new Date(f).toLocaleDateString("es-PE", { day: "2-digit", month: "short", year: "numeric" }) : "—");

// solo profesores y TI
if (rolPanel !== "profesor" && rolPanel !== "ti") {
  contenido.innerHTML =
    '<div class="panel-vacio"><img src="img/profesor-sticker.png" alt=""><h2>Esta zona es para profesores y TI</h2>' +
    '<p class="ayuda">Si eres profesor, inicia sesión con la cuenta que te dio TI de tu colegio.</p>' +
    '<a class="btn" href="index.html">Volver al inicio</a></div>';
  document.getElementById("panelTitulo").textContent = "Acceso restringido";
} else {
  iniciarPanel();
}

function iniciarPanel() {
  const u = sesionActual().usuario;
  document.getElementById("panelRol").textContent = rolPanel === "ti" ? "Área de TI" : "Profesor" + (u.colegio ? " · " + u.colegio : "");
  document.getElementById("panelTitulo").textContent = rolPanel === "ti" ? "Panel de TI" : "Panel del profesor";
  document.getElementById("panelAyuda").textContent = rolPanel === "ti"
    ? "Da acceso a los colegios con licencias, asigna profesores y mantén la página."
    : "Revisa cómo avanzan tus alumnos y sube material extra para ellos.";

  const pestanas = [["alumnos", "Alumnos"], ["material", "Material"]];
  if (rolPanel === "ti") pestanas.push(["licencias", "Licencias"], ["usuarios", "Usuarios"], ["mantenimiento", "Mantenimiento"]);
  document.getElementById("panelTabs").innerHTML = pestanas.map((p) => '<button role="tab" data-p="' + p[0] + '">' + p[1] + "</button>").join("");
  document.querySelectorAll("#panelTabs button").forEach((b) => b.addEventListener("click", () => abrirPestana(b.dataset.p)));
  abrirPestana(location.hash.slice(1) || "alumnos");
  if (rolPanel === "ti") dibujarResumen();
}

function abrirPestana(nombre) {
  const boton = document.querySelector('#panelTabs [data-p="' + nombre + '"]') || document.querySelector("#panelTabs button");
  nombre = boton.dataset.p;
  document.querySelectorAll("#panelTabs button").forEach((b) => b.classList.toggle("activa", b === boton));
  history.replaceState(null, "", "#" + nombre);
  contenido.innerHTML = '<p class="ayuda">Cargando…</p>';
  const vistas = { alumnos: vistaAlumnos, material: vistaMaterial, licencias: vistaLicencias, usuarios: vistaUsuarios, mantenimiento: vistaMantenimiento };
  vistas[nombre]().catch((error) => {
    contenido.innerHTML = '<p class="msg-error">' + escapar(error.message === "Failed to fetch" ? "No hay conexión con el servidor." : error.message) + "</p>";
  });
}

async function dibujarResumen() {
  try {
    const r = await api("/ti/resumen");
    document.getElementById("panelResumen").innerHTML =
      "<li><b>" + r.colegios + "</b>colegios</li><li><b>" + r.licencias + "</b>licencias vigentes</li>" +
      "<li><b>" + r.alumnos + "</b>alumnos</li><li><b>" + r.profesores + "</b>profesores</li>" +
      "<li><b>" + formatoTiempo(r.segundos_semana) + "</b>de uso esta semana</li>";
  } catch (error) {}
}

/* ---------- ALUMNOS ---------- */
let alumnos = [];
async function vistaAlumnos() {
  alumnos = await api("/profesor/alumnos");
  const secciones = [...new Set(alumnos.map((a) => a.seccion).filter(Boolean))];
  contenido.innerHTML =
    '<div class="barra-filtros"><input type="search" id="buscarAlumno" placeholder="Buscar alumno…">' +
    '<select id="filtroSeccion"><option value="">Todas las secciones</option>' +
    secciones.map((s) => "<option>" + escapar(s) + "</option>").join("") + "</select>" +
    '<button class="btn btn-sec" id="btnCSVAlumnos">Descargar lista (CSV)</button></div>' +
    '<div class="tabla-envoltura"><table class="tabla-panel"><thead><tr><th>Alumno</th><th>Sección</th><th>Tiempo activo</th>' +
    "<th>Días</th><th>Libros</th><th>Promedio</th><th>Último acceso</th><th></th></tr></thead><tbody id=\"filasAlumnos\"></tbody></table></div>" +
    '<div id="detalleAlumno"></div>';
  const pintar = () => {
    const q = document.getElementById("buscarAlumno").value.toLowerCase();
    const sec = document.getElementById("filtroSeccion").value;
    const filas = alumnos.filter((a) => (a.username + a.email).toLowerCase().includes(q) && (!sec || a.seccion === sec));
    document.getElementById("filasAlumnos").innerHTML = filas.length === 0
      ? '<tr><td colspan="8" class="celda-vacia">Aún no hay alumnos registrados con la licencia de tu colegio.</td></tr>'
      : filas.map((a) =>
        "<tr><td><b>" + escapar(a.username) + "</b><small>" + escapar(a.email) + (rolPanel === "ti" && a.colegio ? " · " + escapar(a.colegio) : "") + "</small></td>" +
        "<td>" + escapar(a.seccion || "—") + "</td><td>" + formatoTiempo(a.segundos) + "</td><td>" + a.dias + "</td>" +
        "<td>" + a.libros + "/" + temas.length + '<span class="mini-barra"><span style="width:' + Math.round((a.libros / temas.length) * 100) + '%"></span></span></td>' +
        "<td>" + (a.promedio === null ? "—" : a.promedio + "%") + "</td><td>" + fecha(a.ultimo_acceso) + "</td>" +
        '<td><button class="btn btn-sec btn-chico" data-id="' + a.id + '">Ver reporte</button></td></tr>').join("");
    document.querySelectorAll("#filasAlumnos [data-id]").forEach((b) => b.addEventListener("click", () => verAlumno(b.dataset.id)));
  };
  document.getElementById("buscarAlumno").addEventListener("input", pintar);
  document.getElementById("filtroSeccion").addEventListener("change", pintar);
  document.getElementById("btnCSVAlumnos").addEventListener("click", () => {
    let csv = "Alumno;Correo;Sección;Minutos activos;Días;Libros;Promedio;Último acceso\n";
    alumnos.forEach((a) => (csv += [a.username, a.email, a.seccion || "", Math.round(a.segundos / 60), a.dias, a.libros, a.promedio ?? "", fecha(a.ultimo_acceso)].join(";") + "\n"));
    descargar("alumnos-" + fechaClave(new Date()) + ".csv", csv);
  });
  pintar();
}

function descargar(nombre, texto) {
  const enlace = document.createElement("a");
  enlace.href = URL.createObjectURL(new Blob(["﻿" + texto], { type: "text/csv" }));
  enlace.download = nombre;
  enlace.click();
}

// reporte de un alumno (se puede imprimir: usa #reporteColegio)
async function verAlumno(id) {
  const d = await api("/profesor/alumnos/" + id);
  const segundos = d.dias.reduce((s, x) => s + x.segundos, 0);
  const sesiones = d.dias.reduce((s, x) => s + x.sesiones, 0);
  const sumaA = d.libros.reduce((s, x) => s + x.aciertos, 0);
  const sumaT = d.libros.reduce((s, x) => s + x.total, 0);
  // últimos 7 días
  const porDia = {};
  d.dias.forEach((x) => (porDia[x.dia] = Math.round(x.segundos / 60)));
  const nombresDia = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
  const semana = [];
  for (let k = 6; k >= 0; k--) {
    const f = new Date();
    f.setDate(f.getDate() - k);
    semana.push({ n: k === 0 ? "hoy" : nombresDia[f.getDay()], min: porDia[fechaClave(f)] || 0 });
  }
  const max = Math.max(10, ...semana.map((x) => x.min));
  const libros = temas.map((t) => {
    const l = d.libros.find((x) => x.libro === t.id);
    return "<tr><th>" + t.titulo + "</th><td>" + (l ? l.aciertos + "/" + l.total + (l.aciertos === l.total ? " ★" : "") : "Pendiente") + "</td></tr>";
  }).join("");
  const a = d.alumno;
  document.getElementById("detalleAlumno").innerHTML =
    '<div class="detalle-alumno"><div class="reporte" id="reporteColegio">' +
    '<div class="reporte-cabecera"><img src="img/logo.png" alt=""><div><b>Reporte de ' + escapar(a.username) + "</b>" +
    "<small>" + escapar(a.colegio || "") + (a.seccion ? " · Sección " + escapar(a.seccion) : "") + " · emitido el " + fecha(new Date()) + "</small></div></div>" +
    '<div class="detalle-columnas"><table class="tabla-reporte">' +
    "<tr><th>Correo</th><td>" + escapar(a.email) + "</td></tr>" +
    "<tr><th>Cuenta creada</th><td>" + fecha(a.creado_en) + "</td></tr>" +
    "<tr><th>Último acceso</th><td>" + fecha(a.ultimo_acceso) + "</td></tr>" +
    "<tr><th>Tiempo de uso activo</th><td>" + formatoTiempo(segundos) + "</td></tr>" +
    "<tr><th>Días con actividad</th><td>" + d.dias.filter((x) => x.segundos > 0).length + "</td></tr>" +
    "<tr><th>Sesiones</th><td>" + sesiones + "</td></tr>" +
    "<tr><th>Promedio de aciertos</th><td>" + (sumaT ? Math.round((sumaA / sumaT) * 100) + "%" : "—") + "</td></tr>" +
    '</table><table class="tabla-reporte">' + libros + "</table></div>" +
    '<h3 class="subt-reporte">Minutos por día (última semana)</h3><ul class="grafico-semana">' +
    semana.map((x, k) => '<li style="--h:' + Math.round((x.min / max) * 100) + "%;--k:" + k + '"><span class="valor">' + x.min + '</span><span class="barra-dia"></span><small>' + x.n + "</small></li>").join("") +
    '</ul><h3 class="subt-reporte">Últimas acciones</h3><ol class="linea-tiempo">' +
    (d.actividad.length ? d.actividad.map((x, k) => '<li class="act-' + escapar(x.tipo) + '" style="--k:' + k + '"><span class="punto">•</span><div><p>' + escapar(x.texto) + "</p><small>" + new Date(x.fecha).toLocaleString("es-PE") + "</small></div></li>").join("") : '<li class="vacio">Sin actividad todavía.</li>') +
    '</ol></div><div class="reporte-botones"><button class="btn" id="btnImprimirAlumno">Imprimir o guardar PDF</button>' +
    '<button class="btn btn-sec" id="btnCerrarDetalle">Cerrar reporte</button></div></div>';
  document.getElementById("btnImprimirAlumno").addEventListener("click", () => window.print());
  document.getElementById("btnCerrarDetalle").addEventListener("click", () => (document.getElementById("detalleAlumno").innerHTML = ""));
  document.getElementById("detalleAlumno").scrollIntoView({ behavior: "smooth" });
}

/* ---------- MATERIAL ---------- */
async function vistaMaterial() {
  const lista = await api("/materiales");
  const yo = sesionActual().usuario;
  contenido.innerHTML =
    '<form class="panel form-material" id="formMaterial"><h3>Subir material</h3>' +
    '<div class="campos"><label>Título<input type="text" id="matTitulo" required maxlength="150" placeholder="Ej. Ficha de ejercicios de MRU"></label>' +
    '<label>Tema<select id="matTema">' + temas.map((t) => '<option value="' + t.id + '">' + t.titulo + "</option>").join("") + '<option value="general">General</option></select></label>' +
    '<label>Archivo (PDF o imagen, máx. 10 MB)<input type="file" id="matArchivo" accept=".pdf,.png,.jpg,.jpeg,.webp" required></label></div>' +
    '<button class="btn" type="submit">Subir</button> <span class="msg-auth" id="msgMaterial"></span>' +
    (rolPanel === "ti" ? '<p class="ayuda">Lo que sube TI lo ven todos los colegios.</p>' : '<p class="ayuda">Lo verán los alumnos de tu colegio en "Material del profe".</p>') +
    "</form>" +
    '<div class="lista-material">' + (lista.length === 0 ? '<p class="vacio-material">Todavía no hay material.</p>' :
      lista.map((m) =>
        '<div class="ficha-material" style="--c:' + ((temas.find((t) => t.id === m.tema) || {}).c || "#5d6fb3") + '">' +
        '<span class="tipo-material">' + (m.archivo.endsWith(".pdf") ? "PDF" : "IMG") + "</span>" +
        '<a href="uploads/' + m.archivo + '" target="_blank" rel="noopener"><b>' + escapar(m.titulo) + "</b></a>" +
        "<small>" + nombreTema(m.tema) + " · " + escapar(m.autor || "TI") + " · " + fecha(m.creado_en) + "</small>" +
        (rolPanel === "ti" || m.profesor_id === yo.id ? '<button class="btn-borrar" data-id="' + m.id + '">Borrar</button>' : "") + "</div>").join("")) + "</div>";

  document.getElementById("formMaterial").addEventListener("submit", (e) => {
    e.preventDefault();
    const archivo = document.getElementById("matArchivo").files[0];
    const msg = document.getElementById("msgMaterial");
    if (archivo.size > 10 * 1024 * 1024) {
      msg.textContent = "El archivo pesa más de 10 MB.";
      return;
    }
    msg.className = "msg-auth";
    msg.textContent = "Subiendo…";
    // el archivo se manda como texto base64 dentro del JSON
    const lector = new FileReader();
    lector.onload = async () => {
      try {
        await api("/materiales", { method: "POST", body: {
          titulo: document.getElementById("matTitulo").value, tema: document.getElementById("matTema").value,
          nombreArchivo: archivo.name, datos: lector.result.split(",")[1],
        } });
        abrirPestana("material");
      } catch (error) {
        msg.textContent = error.message;
      }
    };
    lector.readAsDataURL(archivo);
  });
  document.querySelectorAll(".btn-borrar").forEach((b) => b.addEventListener("click", async () => {
    if (!confirm("¿Borrar este material?")) return;
    await api("/materiales/" + b.dataset.id, { method: "DELETE" });
    abrirPestana("material");
  }));
}

/* ---------- TI: LICENCIAS ---------- */
async function vistaLicencias() {
  const [colegios, licencias] = await Promise.all([api("/ti/colegios"), api("/ti/licencias")]);
  const hoy = fechaClave(new Date());
  const enUnAnio = fechaClave(new Date(Date.now() + 365 * 86400000));
  contenido.innerHTML =
    '<div class="dos-formularios">' +
    '<form class="panel" id="formColegio"><h3>1. Registrar colegio</h3><div class="campos"><label>Nombre del colegio<input type="text" id="nomColegio" required></label></div>' +
    '<button class="btn" type="submit">Agregar colegio</button></form>' +
    '<form class="panel" id="formLicencia"><h3>2. Crear licencia</h3><div class="campos">' +
    '<label>Colegio<select id="licColegio" required>' + colegios.map((c) => '<option value="' + c.id + '">' + escapar(c.nombre) + "</option>").join("") + "</select></label>" +
    '<label>Cupos (alumnos)<input type="number" id="licCupos" min="1" value="100" required></label>' +
    '<label>Vence<input type="date" id="licVence" min="' + hoy + '" value="' + enUnAnio + '" required></label></div>' +
    '<button class="btn" type="submit"' + (colegios.length ? "" : " disabled") + ">Generar código</button> <span class=\"msg-auth\" id=\"msgLic\"></span></form></div>" +
    '<div class="tabla-envoltura"><table class="tabla-panel"><thead><tr><th>Colegio</th><th>Código para los alumnos</th><th>Cupos usados</th><th>Vence</th><th>Estado</th><th></th></tr></thead><tbody>' +
    (licencias.length === 0 ? '<tr><td colspan="6" class="celda-vacia">Aún no hay licencias.</td></tr>' :
      licencias.map((l) => {
        const vencida = l.vence < hoy;
        const estado = !l.activa ? "Desactivada" : vencida ? "Vencida" : "Vigente";
        return "<tr><td>" + escapar(l.colegio) + '</td><td><code class="codigo-lic">' + l.codigo + '</code> <button class="btn-copiar" data-codigo="' + l.codigo + '">Copiar</button></td>' +
          "<td>" + l.usados + " / " + l.cupos + '<span class="mini-barra"><span style="width:' + Math.min(100, Math.round((l.usados / l.cupos) * 100)) + '%"></span></span></td>' +
          "<td>" + l.vence + '</td><td><span class="estado estado-' + estado.toLowerCase() + '">' + estado + "</span></td>" +
          '<td class="acciones"><button class="btn btn-sec btn-chico" data-renovar="' + l.id + '">Renovar 1 año</button>' +
          '<button class="btn btn-sec btn-chico" data-cupos="' + l.id + '">Cupos</button>' +
          '<button class="btn btn-sec btn-chico" data-activa="' + l.id + '" data-valor="' + !l.activa + '">' + (l.activa ? "Desactivar" : "Activar") + "</button></td></tr>";
      }).join("")) + "</tbody></table></div>";

  document.getElementById("formColegio").addEventListener("submit", async (e) => {
    e.preventDefault();
    await api("/ti/colegios", { method: "POST", body: { nombre: document.getElementById("nomColegio").value } });
    abrirPestana("licencias");
    dibujarResumen();
  });
  document.getElementById("formLicencia").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const r = await api("/ti/licencias", { method: "POST", body: {
        colegio_id: document.getElementById("licColegio").value, cupos: document.getElementById("licCupos").value, vence: document.getElementById("licVence").value,
      } });
      alert("Licencia creada. Código para los alumnos: " + r.codigo);
      abrirPestana("licencias");
      dibujarResumen();
    } catch (error) {
      document.getElementById("msgLic").textContent = error.message;
    }
  });
  document.querySelectorAll(".btn-copiar").forEach((b) => b.addEventListener("click", () => {
    navigator.clipboard.writeText(b.dataset.codigo);
    b.textContent = "¡Copiado!";
  }));
  const cambiar = async (id, datos) => {
    await api("/ti/licencias/" + id, { method: "PATCH", body: datos });
    abrirPestana("licencias");
    dibujarResumen();
  };
  document.querySelectorAll("[data-renovar]").forEach((b) => b.addEventListener("click", () => {
    const l = licencias.find((x) => x.id == b.dataset.renovar);
    const base = l.vence > hoy ? new Date(l.vence + "T12:00") : new Date();
    base.setFullYear(base.getFullYear() + 1);
    cambiar(l.id, { vence: fechaClave(base), activa: true });
  }));
  document.querySelectorAll("[data-cupos]").forEach((b) => b.addEventListener("click", () => {
    const n = prompt("Nueva cantidad de cupos:");
    if (n && Number(n) > 0) cambiar(b.dataset.cupos, { cupos: Number(n) });
  }));
  document.querySelectorAll("[data-activa]").forEach((b) => b.addEventListener("click", () => cambiar(b.dataset.activa, { activa: b.dataset.valor === "true" })));
}

/* ---------- TI: USUARIOS ---------- */
async function vistaUsuarios(busqueda = "") {
  const [usuarios, colegios] = await Promise.all([api("/ti/usuarios?q=" + encodeURIComponent(busqueda)), api("/ti/colegios")]);
  const opcionesColegio = (sel) => '<option value="">— Sin colegio —</option>' +
    colegios.map((c) => '<option value="' + c.id + '"' + (c.id === sel ? " selected" : "") + ">" + escapar(c.nombre) + "</option>").join("");
  contenido.innerHTML =
    '<form class="panel" id="formNuevoProfe"><h3>Crear cuenta de profesor</h3><div class="campos">' +
    '<label>Usuario<input type="text" id="npUser" required minlength="3"></label>' +
    '<label>Correo<input type="email" id="npEmail" required></label>' +
    '<label>Colegio<select id="npColegio">' + opcionesColegio(null) + "</select></label>" +
    '<label>Sección (opcional)<input type="text" id="npSeccion" placeholder="Ej. 3.º A"></label></div>' +
    '<button class="btn" type="submit">Crear profesor</button> <span class="msg-auth" id="msgProfe"></span>' +
    '<p class="ayuda">También puedes buscar una cuenta que ya exista y cambiarle el rol a "Profesor".</p></form>' +
    '<div class="barra-filtros"><input type="search" id="buscarUsuario" placeholder="Buscar por usuario o correo…" value="' + escapar(busqueda) + '"></div>' +
    '<div class="tabla-envoltura"><table class="tabla-panel"><thead><tr><th>Usuario</th><th>Rol</th><th>Colegio</th><th>Sección</th><th>Estado</th><th></th></tr></thead><tbody>' +
    usuarios.map((u) =>
      '<tr data-fila="' + u.id + '"><td><b>' + escapar(u.username) + "</b><small>" + escapar(u.email) + "</small></td>" +
      '<td><select data-campo="rol">' + ["alumno", "profesor", "ti"].map((r) => "<option" + (r === u.rol ? " selected" : "") + ' value="' + r + '">' + nombresRol[r] + "</option>").join("") + "</select></td>" +
      '<td><select data-campo="colegio_id">' + opcionesColegio(u.colegio_id) + "</select></td>" +
      '<td><input type="text" data-campo="seccion" value="' + escapar(u.seccion || "") + '" size="6"></td>' +
      "<td>" + (u.desactivado ? '<span class="estado estado-desactivada">Desactivado</span>' : '<span class="estado estado-vigente">Activo</span>') + "</td>" +
      '<td class="acciones"><button class="btn btn-chico" data-guardar="' + u.id + '">Guardar</button>' +
      '<button class="btn btn-sec btn-chico" data-reiniciar="' + u.id + '">Nueva contraseña</button>' +
      '<button class="btn btn-sec btn-chico" data-bloquear="' + u.id + '" data-valor="' + !u.desactivado + '">' + (u.desactivado ? "Activar" : "Desactivar") + "</button></td></tr>").join("") +
    "</tbody></table></div>";

  let espera;
  document.getElementById("buscarUsuario").addEventListener("input", (e) => {
    clearTimeout(espera);
    espera = setTimeout(() => vistaUsuarios(e.target.value).then(() => {
      const caja = document.getElementById("buscarUsuario");
      caja.focus();
      caja.setSelectionRange(caja.value.length, caja.value.length);
    }), 350);
  });
  document.getElementById("formNuevoProfe").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const r = await api("/ti/usuarios", { method: "POST", body: {
        username: document.getElementById("npUser").value, email: document.getElementById("npEmail").value, rol: "profesor",
        colegio_id: document.getElementById("npColegio").value, seccion: document.getElementById("npSeccion").value,
      } });
      alert("Profesor creado. Contraseña temporal: " + r.temporal + "\nDásela al profesor; podrá entrar con su usuario o correo.");
      vistaUsuarios(busqueda);
    } catch (error) {
      document.getElementById("msgProfe").textContent = error.message;
    }
  });
  const fila = (id) => document.querySelector('[data-fila="' + id + '"]');
  document.querySelectorAll("[data-guardar]").forEach((b) => b.addEventListener("click", async () => {
    const f = fila(b.dataset.guardar);
    try {
      await api("/ti/usuarios/" + b.dataset.guardar, { method: "PATCH", body: {
        rol: f.querySelector('[data-campo="rol"]').value, colegio_id: f.querySelector('[data-campo="colegio_id"]').value,
        seccion: f.querySelector('[data-campo="seccion"]').value,
      } });
      b.textContent = "✔ Guardado";
      dibujarResumen();
    } catch (error) {
      alert(error.message);
    }
  }));
  document.querySelectorAll("[data-reiniciar]").forEach((b) => b.addEventListener("click", async () => {
    if (!confirm("¿Crear una contraseña temporal nueva para esta cuenta?")) return;
    const r = await api("/ti/usuarios/" + b.dataset.reiniciar + "/reiniciar", { method: "POST" });
    alert("Contraseña temporal: " + r.temporal);
  }));
  document.querySelectorAll("[data-bloquear]").forEach((b) => b.addEventListener("click", async () => {
    try {
      await api("/ti/usuarios/" + b.dataset.bloquear, { method: "PATCH", body: { desactivado: b.dataset.valor === "true" } });
      vistaUsuarios(busqueda);
    } catch (error) {
      alert(error.message);
    }
  }));
}

/* ---------- TI: MANTENIMIENTO ---------- */
async function vistaMantenimiento() {
  const config = await fetch(API_URL + "/config").then((r) => r.json());
  contenido.innerHTML =
    '<div class="dos-formularios"><div class="panel"><h3>Modo mantenimiento</h3>' +
    '<p class="ayuda">Mientras esté activo, solo TI puede iniciar sesión y todos ven un aviso arriba de la página.</p>' +
    '<button class="interruptor' + (config.mantenimiento === "si" ? " activo" : "") + '" id="btnMantenimiento" aria-pressed="' + (config.mantenimiento === "si") + '">' +
    (config.mantenimiento === "si" ? "Sí" : "No") + "</button></div>" +
    '<form class="panel" id="formAviso"><h3>Aviso general</h3><p class="ayuda">Se muestra arriba en todas las páginas (déjalo vacío para quitarlo).</p>' +
    '<textarea id="textoAviso" rows="3" maxlength="300" placeholder="Ej. El sábado de 8 a 10 p. m. la página estará en mantenimiento.">' + escapar(config.aviso) + "</textarea>" +
    '<button class="btn" type="submit">Guardar aviso</button> <span class="msg-auth ok" id="msgAviso"></span></form></div>' +
    '<div class="panel"><h3>Actualizaciones de la página</h3><p class="ayuda">Las nuevas versiones se suben en el servidor (no desde aquí):</p>' +
    "<ol class=\"pasos-ti\"><li>Activa el modo mantenimiento.</li><li>Haz una copia de la base de datos (<code>pg_dump</code>) y de la carpeta <code>backend/uploads</code>.</li>" +
    "<li>Reemplaza los archivos de <code>frontend/</code> y <code>backend/</code> por la versión nueva.</li>" +
    "<li>Si cambió <code>database.sql</code>, aplica los cambios a la base de datos.</li><li>Reinicia <code>node server.js</code> y desactiva el mantenimiento.</li></ol></div>";
  const btn = document.getElementById("btnMantenimiento");
  btn.addEventListener("click", async () => {
    const activar = btn.getAttribute("aria-pressed") !== "true";
    if (activar && !confirm("Los alumnos y profesores no podrán iniciar sesión. ¿Activar?")) return;
    await api("/ti/config", { method: "PUT", body: { mantenimiento: activar } });
    vistaMantenimiento();
  });
  document.getElementById("formAviso").addEventListener("submit", async (e) => {
    e.preventDefault();
    await api("/ti/config", { method: "PUT", body: { aviso: document.getElementById("textoAviso").value } });
    document.getElementById("msgAviso").textContent = "✔ Guardado";
  });
}
