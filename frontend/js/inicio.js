/* =====================================================================
   inicio.js — LO QUE SOLO TIENE index.html
    1) tarjetas «La física en tu día a día»
    2) dato curioso al azar
    3) misiones diarias (3 por día, se guardan en localStorage)
   Va después de datos.js y comun.js.
   ===================================================================== */

/* ---------- 1. LA FÍSICA EN TU DÍA A DÍA ---------- */
// Busca el tema (libro) que tiene ese id, para usar su color y su título
function buscarTema(id) {
  let encontrado = null;
  temas.forEach((tema) => {
    if (tema.id === id) encontrado = tema;
  });
  return encontrado;
}

function dibujarDiaADia() {
  let html = "";
  diaADia.forEach((fila) => {
    const [id, pregunta, explicacion, cuenta] = fila; // desestructuración
    const tema = buscarTema(id);
    html +=
      '<li class="tarjeta" style="--c:' + tema.c + '">' +
      '<span class="tema">' + tema.titulo + "</span>" +
      "<h3>" + pregunta + "</h3>" +
      "<p>" + explicacion + "</p>" +
      '<p class="cuenta">' + cuenta + "</p>" +
      // aula.html#mru abre directamente el libro de MRU
      '<a href="aula.html#' + id + '">Leer el libro →</a>' +
      "</li>";
  });
  document.getElementById("listaDiaADia").innerHTML = html;
}

/* ---------- 2. DATO CURIOSO ---------- */
let datoActual = -1;

function mostrarDato() {
  let nuevo = azar(0, datosCuriosos.length - 1);
  // si sale el mismo dato que ya se ve, tomamos el siguiente
  if (nuevo === datoActual) nuevo = (nuevo + 1) % datosCuriosos.length;
  datoActual = nuevo;
  const texto = document.getElementById("textoDato");
  texto.classList.add("cambia"); // se desvanece, cambia y vuelve a aparecer
  setTimeout(() => {
    texto.textContent = datosCuriosos[nuevo];
    texto.classList.remove("cambia");
  }, 200);
}

document.getElementById("btnOtroDato").addEventListener("click", mostrarDato);

/* ---------- 3. MISIONES DIARIAS ----------
   La fecha de hoy ("2026-11-28") es la "semilla": el mismo día siempre
   salen las mismas 3 misiones, y al día siguiente cambian. */
const hoy = new Date();
const claveHoy = "misiones-" + hoy.getFullYear() + "-" + (hoy.getMonth() + 1) + "-" + hoy.getDate();
let cumplidas = JSON.parse(localStorage.getItem(claveHoy) || "[]"); // posiciones (0, 1, 2) ya resueltas
let misionesHoy = [];
let ordenTocado = []; // para las misiones de ordenar: lo que el usuario va tocando

// número "al azar" que depende de la semilla (siempre igual para la misma fecha)
function azarSemilla(semilla) {
  const x = Math.sin(semilla) * 10000;
  return x - Math.floor(x);
}

function elegirMisiones() {
  let semilla = hoy.getFullYear() * 1000 + hoy.getMonth() * 40 + hoy.getDate();
  const lista = misiones.map((m) => m);
  // mezclamos el banco (Fisher-Yates) con la semilla
  for (let i = lista.length - 1; i > 0; i--) {
    const j = Math.floor(azarSemilla(semilla++) * (i + 1));
    [lista[i], lista[j]] = [lista[j], lista[i]];
  }
  // tomamos 3 de temas distintos
  const temasUsados = [];
  lista.forEach((m) => {
    if (misionesHoy.length < 3 && !temasUsados.includes(m.tema)) {
      misionesHoy.push(m);
      temasUsados.push(m.tema);
    }
  });
}

// mezcla simple para mostrar las opciones de "ordenar" desordenadas
function mezclar(arreglo, semilla) {
  const copia = arreglo.map((x, i) => i);
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azarSemilla(semilla + i) * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function flechaSVG(angulo) {
  if (angulo === null) return '<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="10"/></svg><span>No se mueve</span>';
  return '<svg viewBox="0 0 60 60"><g transform="rotate(' + -angulo + ' 30 30)"><line x1="10" y1="30" x2="46" y2="30"/><polygon points="52,30 42,24 42,36"/></g></svg>';
}

function zonaMision(m, n) {
  if (m.tipo === "deslizador") {
    const medio = m.min;
    return '<div class="m-deslizador"><input type="range" id="m-rango-' + n + '" min="' + m.min + '" max="' + m.max + '" step="' + m.paso + '" value="' + medio + '" aria-label="Valor">' +
      '<output id="m-valor-' + n + '">' + medio + " " + m.unidad + "</output></div>";
  }
  if (m.tipo === "ordenar") {
    let html = '<div class="m-ordenar">';
    mezclar(m.opciones, n * 7 + hoy.getDate()).forEach((k) => {
      html += '<button class="m-chip" id="m-op-' + n + "-" + k + '">' + m.opciones[k] + "</button>";
    });
    return html + "</div>";
  }
  if (m.tipo === "flechas") {
    let html = '<div class="m-flechas">';
    m.opciones.forEach((a, k) => {
      html += '<button class="m-flecha" id="m-op-' + n + "-" + k + '" aria-label="Opción ' + (k + 1) + '">' + flechaSVG(a) + "</button>";
    });
    return html + "</div>";
  }
  // vf
  let html = '<ul class="m-vf">';
  m.frases.forEach((f, k) => {
    html += '<li><span>' + f[0] + '</span><span class="m-vf-botones">' +
      '<button id="m-v-' + n + "-" + k + '">V</button><button id="m-f-' + n + "-" + k + '">F</button></span></li>';
  });
  return html + "</ul>";
}

function dibujarMisiones() {
  let html = "";
  misionesHoy.forEach((m, n) => {
    const tema = buscarTema(m.tema);
    const hecha = cumplidas.includes(n);
    html +=
      '<li class="mision' + (hecha ? " hecha" : "") + '" id="mision-' + n + '" style="--c:' + tema.c + ";--n:" + n + '">' +
      '<div class="m-top"><span class="tema">' + tema.titulo + "</span>" +
      '<img class="m-estrella" src="img/estrella.png" alt=""></div>' +
      "<h3>" + m.titulo + "</h3><p>" + m.texto + "</p>" +
      zonaMision(m, n) +
      '<div class="m-pie"><button class="btn" id="m-comprobar-' + n + '">Comprobar</button>' +
      '<span class="m-aviso" id="m-aviso-' + n + '">' + (hecha ? "✔ ¡Misión cumplida!" : "") + "</span></div></li>";
  });
  document.getElementById("listaMisiones").innerHTML = html;
  misionesHoy.forEach((m, n) => prepararMision(m, n));
  dibujarEstadoMisiones();
}

function prepararMision(m, n) {
  const respuesta = { valor: null, vf: [] }; // lo que va eligiendo el usuario
  if (m.tipo === "deslizador") {
    const rango = document.getElementById("m-rango-" + n);
    rango.addEventListener("input", () => {
      document.getElementById("m-valor-" + n).textContent = rango.value + " " + m.unidad;
    });
  }
  if (m.tipo === "ordenar") {
    ordenTocado[n] = [];
    m.opciones.forEach((op, k) => {
      const chip = document.getElementById("m-op-" + n + "-" + k);
      chip.addEventListener("click", () => {
        // tocar de nuevo una opción la quita (y las que vinieron después)
        const pos = ordenTocado[n].indexOf(k);
        if (pos !== -1) ordenTocado[n] = ordenTocado[n].slice(0, pos);
        else ordenTocado[n].push(k);
        m.opciones.forEach((x, j) => {
          const c = document.getElementById("m-op-" + n + "-" + j);
          const lugar = ordenTocado[n].indexOf(j);
          c.dataset.lugar = lugar === -1 ? "" : lugar + 1;
          c.classList.toggle("elegido", lugar !== -1);
        });
      });
    });
  }
  if (m.tipo === "flechas") {
    m.opciones.forEach((a, k) => {
      document.getElementById("m-op-" + n + "-" + k).addEventListener("click", (e) => {
        respuesta.valor = k;
        document.querySelectorAll("#mision-" + n + " .m-flecha").forEach((b) => b.classList.remove("elegido"));
        e.currentTarget.classList.add("elegido");
      });
    });
  }
  if (m.tipo === "vf") {
    m.frases.forEach((f, k) => {
      ["v", "f"].forEach((letra) => {
        document.getElementById("m-" + letra + "-" + n + "-" + k).addEventListener("click", () => {
          respuesta.vf[k] = letra === "v";
          document.getElementById("m-v-" + n + "-" + k).classList.toggle("elegido", letra === "v");
          document.getElementById("m-f-" + n + "-" + k).classList.toggle("elegido", letra === "f");
        });
      });
    });
  }
  document.getElementById("m-comprobar-" + n).addEventListener("click", () => comprobarMision(m, n, respuesta));
  if (cumplidas.includes(n)) {
    document.querySelectorAll("#mision-" + n + " button, #mision-" + n + " input").forEach((el) => (el.disabled = true));
  }
}

function comprobarMision(m, n, respuesta) {
  const aviso = document.getElementById("m-aviso-" + n);
  let bien = false;
  if (m.tipo === "deslizador") {
    bien = Number(document.getElementById("m-rango-" + n).value) === m.respuesta;
  } else if (m.tipo === "ordenar") {
    if (ordenTocado[n].length < m.opciones.length) {
      aviso.textContent = "Toca todas las opciones en orden.";
      return;
    }
    bien = ordenTocado[n].every((k, pos) => k === pos); // el orden correcto es el del banco
  } else if (m.tipo === "flechas") {
    if (respuesta.valor === null) {
      aviso.textContent = "Elige una flecha.";
      return;
    }
    bien = m.opciones[respuesta.valor] === m.respuesta;
  } else {
    if (respuesta.vf.filter((x) => x !== undefined).length < m.frases.length) {
      aviso.textContent = "Marca las 3 frases.";
      return;
    }
    bien = m.frases.every((f, k) => f[1] === respuesta.vf[k]);
  }
  const tarjeta = document.getElementById("mision-" + n);
  if (bien) {
    cumplidas.push(n);
    localStorage.setItem(claveHoy, JSON.stringify(cumplidas));
    tarjeta.classList.add("hecha", "recien");
    registrarActividad("mision", "Cumplió la misión «" + m.titulo + "»");
    aviso.textContent = "✔ ¡Misión cumplida!";
    document.querySelectorAll("#mision-" + n + " button, #mision-" + n + " input").forEach((el) => (el.disabled = true));
    dibujarEstadoMisiones();
  } else {
    aviso.textContent = "Casi… Pista: " + m.pista;
    tarjeta.classList.remove("error");
    void tarjeta.offsetWidth; // reinicia la animación de "sacudir"
    tarjeta.classList.add("error");
  }
}

function dibujarEstadoMisiones() {
  let html = "";
  for (let k = 0; k < 3; k++) {
    html += '<img src="img/estrella.png" alt="" class="' + (k < cumplidas.length ? "ganada" : "") + '">';
  }
  document.getElementById("estrellasDia").innerHTML = html + "<b>" + cumplidas.length + "/3</b>";
}

// cuenta regresiva hasta la medianoche (nuevas misiones)
function actualizarReloj() {
  const ahora = new Date();
  const manana = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + 1);
  const seg = Math.floor((manana - ahora) / 1000);
  const dos = (x) => String(x).padStart(2, "0");
  document.getElementById("relojMisiones").textContent =
    "Nuevas misiones en " + dos(Math.floor(seg / 3600)) + ":" + dos(Math.floor((seg % 3600) / 60)) + ":" + dos(seg % 60);
}

dibujarDiaADia();
mostrarDato();
elegirMisiones();
dibujarMisiones();
actualizarReloj();
setInterval(actualizarReloj, 1000);
