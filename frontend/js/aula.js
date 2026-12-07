/* =====================================================================
   aula.js — EL AULA: libros, secciones (formulario, laboratorio,
   glosario) y el profesor. Va después de datos.js y comun.js.
   Partes:
    1) referencias a elementos del HTML y estado
    2) estante (el librero del aula)
    3) armar las páginas (teoría, cuestionario, problemas)
    4) mostrar páginas y la hoja que gira
    5) abrir y cerrar el libro
    6) cuestionario
    7) problemas
    8) formulario, laboratorio y glosario
    9) secciones del aula (ventanas) y el profesor
   10) eventos

   IDEA CLAVE DEL LIBRO: todas las páginas del modo actual están en el
   HTML. CSS muestra solo dos (clases "izq" y "der") y esconde las demás
   ("oculta"). En celular o con "reducir estímulos" se ven todas, una
   debajo de otra, como un documento.
   ===================================================================== */

/* ---------- 1. REFERENCIAS Y ESTADO ---------- */
const estante = document.getElementById("estante");
const visor = document.getElementById("visor");
const libro = document.getElementById("libro");
const contenedor = document.getElementById("paginas");
const fijo = document.getElementById("fijo");
const hoja = document.getElementById("hoja");
const hojaFrente = document.getElementById("hojaFrente");
const hojaDorso = document.getElementById("hojaDorso");
const tapa = document.getElementById("tapa");
const tapaFrente = document.getElementById("tapaFrente");
const tapaDorso = document.getElementById("tapaDorso");
const visorTitulo = document.getElementById("visorTitulo");
const numeroPagina = document.getElementById("numeroPagina");
const btnAnterior = document.getElementById("btnAnterior");
const btnSiguiente = document.getElementById("btnSiguiente");
const btnCerrar = document.getElementById("btnCerrar");

let temaActual = null;   // el tema (objeto) del libro abierto
let modo = "teoria";     // "teoria", "cuestionario" o "problemas"
let total = 0;           // cuántas páginas hay en el modo actual
let listaActual = [];    // el HTML de cada página del modo actual
let indice = 0;          // número de la página izquierda (0, 2, 4…)
let elegidas = [];       // respuestas marcadas en el cuestionario
let revisado = false;    // si ya se revisó el cuestionario
let problemasEnUso = []; // problemas con sus números ya generados
let animando = false;    // evita clics dobles mientras gira una hoja
let tiempos = [];        // temporizadores de abrir/cerrar (para cancelarlos)

// ¿Se está viendo el libro de dos páginas? En celular o con "reducir
// estímulos" los botones Anterior/Siguiente están ocultos (ancho 0).
const modoLibro = () => btnSiguiente.offsetWidth > 0;

/* ---------- 2. ESTANTE (el librero del aula) ---------- */
// La portada se usa en el estante y en la tapa del libro abierto
// La imagen ya trae dibujado el título; los textos quedan ocultos
// (solo para lectores de pantalla).
function portadaHTML(tema) {
  return '<img class="portada-img" src="img/portadas/' + tema.id + '.jpg" alt="">' +
    '<span class="t solo-lector">' + tema.titulo + '</span><span class="s solo-lector">' + tema.subtitulo + "</span>";
}

function dibujarEstante() {
  let html = "";
  // 1.º armamos el HTML de todas las portadas
  temas.forEach((tema, i) => {
    const resultado = progreso.get(tema.id); // undefined si aún no hizo el cuestionario
    html +=
      '<li class="celda"><button class="libro portada" id="libro-' + i + '"' +
      ' style="--c:' + tema.c + ";--c2:" + tema.c2 + '" aria-label="Abrir libro: ' + tema.titulo + '">' +
      portadaHTML(tema) +
      (resultado ? '<span class="insignia"><img src="img/estrella.png" alt="">' + resultado + "</span>" : "") +
      "</button></li>";
  });
  estante.innerHTML = html;
  // 2.º le damos a cada libro su clic. La flecha "recuerda" i: es un closure.
  temas.forEach((tema, i) => {
    document.getElementById("libro-" + i).addEventListener("click", () => abrirLibro(i));
  });
}

/* ---------- 3. ARMAR LAS PÁGINAS ---------- */
// Recibe un arreglo con el HTML de cada página y crea los <article>.
// Si el número de páginas es impar, agrega una en blanco (los libros
// abiertos siempre muestran dos).
function cargarPaginas(lista) {
  if (lista.length % 2 === 1) lista.push("");
  let html = "";
  lista.forEach((contenido, k) => {
    const vacia = contenido === "" ? " vacia" : "";
    html += '<article class="pag oculta' + vacia + '" id="pag-' + k + '">' + (contenido === "" ? '<div class="adorno">❦</div>' : contenido) + "</article>";
  });
  contenedor.innerHTML = html;
  listaActual = lista;
  total = lista.length;
}

// Convierte una página de datos.js en HTML. Solo dibuja las partes que existan.
function armarPagina(pagina, numero) {
  let html = '<p class="cap">' + temaActual.titulo + " · Teoría</p><h3>" + pagina.titulo + "</h3>";

  if (pagina.ejemplo) {
    html += '<div class="ejemplo"><p><b>Problema:</b> ' + pagina.ejemplo.enunciado + "</p><ol>";
    pagina.ejemplo.pasos.forEach((paso) => {
      html += "<li>" + paso + "</li>";
    });
    html += "</ol></div>";
  }
  if (pagina.parrafos) {
    pagina.parrafos.forEach((texto) => {
      html += "<p>" + texto + "</p>";
    });
  }
  if (pagina.formula) {
    html += '<p class="formula">' + pagina.formula + "</p>";
  }
  if (pagina.tabla) {
    html += "<table><thead><tr>";
    pagina.tabla.encabezados.forEach((titulo) => {
      html += "<th>" + titulo + "</th>";
    });
    html += "</tr></thead><tbody>";
    pagina.tabla.filas.forEach((fila) => {
      html += "<tr>";
      fila.forEach((celda) => {
        html += "<td>" + celda + "</td>";
      });
      html += "</tr>";
    });
    html += "</tbody></table>";
  }
  if (pagina.figura) {
    const { src, alt, pie } = pagina.figura; // desestructuración
    html += '<figure><img src="' + src + '" alt="' + alt + '"><figcaption>' + pie + "</figcaption></figure>";
  }
  if (pagina.lista) {
    html += "<ul>";
    pagina.lista.forEach((item) => {
      html += "<li>" + item + "</li>";
    });
    html += "</ul>";
  }
  html += '<span class="numero">— ' + numero + " —</span>";
  return html;
}

// TEORÍA: las páginas del tema + una página final con las fórmulas y los botones
function cargarTeoria() {
  modo = "teoria";
  const lista = [];
  temaActual.paginas.forEach((pagina, k) => {
    lista.push(armarPagina(pagina, k + 1));
  });
  let final = '<p class="cap">' + temaActual.titulo + "</p><h3>Fin del libro</h3><p>Las fórmulas que aprendiste:</p><table><tbody>";
  temaActual.formulas.forEach((fila) => {
    const [nombre, formula] = fila; // desestructuración de arreglo
    final += "<tr><td>" + nombre + "</td><td><i>" + formula + "</i></td></tr>";
  });
  final +=
    "</tbody></table>" +
    '<div class="practica"><p><b>¿Listo?</b> Pon a prueba lo que aprendiste.</p>' +
    '<button class="btn" id="btnPrueba">Ponte a prueba</button>' +
    '<button class="btn btn-sec" id="btnProblemas">Resolver problemas</button></div>';
  lista.push(final);
  cargarPaginas(lista);
  document.getElementById("btnPrueba").addEventListener("click", () => cambiarModo("cuestionario"));
  document.getElementById("btnProblemas").addEventListener("click", () => cambiarModo("problemas"));
}

/* ---------- 4. MOSTRAR PÁGINAS Y HOJA QUE GIRA ---------- */
// Pone a cada <article> su clase: izq, der u oculta
function mostrar() {
  listaActual.forEach((contenido, k) => {
    const pagina = document.getElementById("pag-" + k);
    pagina.classList.remove("izq", "der", "oculta");
    if (k === indice) {
      pagina.classList.add("izq");
    } else if (k === indice + 1) {
      pagina.classList.add("der");
    } else {
      pagina.classList.add("oculta");
    }
  });
  let nombre = "Teoría";
  if (modo === "cuestionario") nombre = "Cuestionario";
  if (modo === "problemas") nombre = "Problemas";
  numeroPagina.innerHTML = nombre + '<span class="rango"> · Páginas ' + (indice + 1) + "–" + (indice + 2) + " de " + total + "</span>";
  btnAnterior.disabled = indice === 0 && modo === "teoria";
  btnSiguiente.disabled = indice + 2 >= total;
}

// Devuelve el HTML de una página (o "" si no existe)
function contenidoDe(k) {
  const pagina = document.getElementById("pag-" + k);
  if (pagina === null) return "";
  return pagina.innerHTML;
}

/* Pasa la hoja. "cambiar" es una función que deja el libro en su nuevo
   estado (otro índice u otro modo). Mientras gira, unas COPIAS de las
   páginas viajan en la hoja, así el texto nunca desaparece:
   - adelante: la hoja lleva la página derecha vieja (frente) y la nueva
     izquierda (dorso); la izquierda vieja queda quieta en "fijo".
   - atrás: al revés, la hoja empieza a la izquierda y cae a la derecha. */
function voltear(direccion, cambiar) {
  if (animando) return;
  const viejaIzq = contenidoDe(indice);
  const viejaDer = contenidoDe(indice + 1);
  cambiar();
  mostrar();
  libro.scrollTop = 0;
  if (!modoLibro()) return; // en modo documento el cambio es inmediato

  const nuevaIzq = contenidoDe(indice);
  const nuevaDer = contenidoDe(indice + 1);
  if (direccion === "adelante") {
    fijo.innerHTML = viejaIzq;
    fijo.className = "pag fijo lado-izq";
    hojaFrente.innerHTML = viejaDer;
    hojaDorso.innerHTML = nuevaIzq;
  } else {
    fijo.innerHTML = viejaDer;
    fijo.className = "pag fijo lado-der";
    hojaFrente.innerHTML = nuevaDer;
    hojaDorso.innerHTML = viejaIzq;
  }
  hoja.className = "hoja " + direccion;
  animando = true;
  setTimeout(() => {
    // la hoja ya cayó: quitamos las copias, debajo están las páginas reales
    hoja.className = "hoja";
    fijo.className = "pag fijo";
    fijo.innerHTML = "";
    hojaFrente.innerHTML = "";
    hojaDorso.innerHTML = "";
    animando = false;
  }, 820);
}

function paginaSiguiente() {
  if (indice + 2 < total) {
    voltear("adelante", () => {
      indice = indice + 2;
    });
  }
}

function paginaAnterior() {
  if (indice > 0) {
    voltear("atras", () => {
      indice = indice - 2;
    });
  } else if (modo !== "teoria") {
    cambiarModo("teoria"); // desde el inicio del cuestionario vuelve a la teoría
  }
}

// Ir a la teoría, al cuestionario o a los problemas
function cambiarModo(nuevo) {
  const direccion = nuevo === "teoria" ? "atras" : "adelante";
  voltear(direccion, () => {
    if (nuevo === "teoria") {
      cargarTeoria();
      indice = total - 2; // volvemos a la última hoja (la de los botones)
    } else if (nuevo === "cuestionario") {
      cargarCuestionario();
      indice = 0;
    } else {
      cargarProblemas();
      indice = 0;
    }
  });
}

/* ---------- 5. ABRIR Y CERRAR EL LIBRO ---------- */
// Cancela los temporizadores pendientes (por si abren y cierran muy rápido)
function cancelarTiempos() {
  tiempos.forEach((t) => clearTimeout(t));
  tiempos = [];
}

function abrirLibro(numero) {
  registrarActividad("libro", "Abrió el libro " + temas[numero].titulo);
  const tema = temas[numero];
  if (tema.paginas.length === 0) {
    alert("El libro «" + tema.titulo + "» todavía se está escribiendo.");
    return;
  }
  cancelarTiempos();
  temaActual = tema;
  indice = 0;
  cargarTeoria();
  indice = 0;
  mostrar();
  libro.scrollTop = 0;
  // la tapa es igual a la portada del estante; su dorso es la página 1
  tapaFrente.innerHTML = portadaHTML(tema);
  tapaFrente.style.background = "linear-gradient(145deg, " + tema.c2 + ", " + tema.c + ")";
  tapaDorso.innerHTML = contenidoDe(0);
  tapa.className = "tapa";
  visorTitulo.textContent = tema.titulo;

  visor.classList.add("activo");
  if (!modoLibro()) {
    // documento (celular o reducido): se abre de una vez
    visor.classList.add("zoom", "abierto");
    return;
  }
  // Libro: la animación ocurre en pasos, con temporizadores
  tiempos.push(setTimeout(() => visor.classList.add("zoom"), 60));       // 1. se acerca cerrado
  tiempos.push(setTimeout(() => visor.classList.add("abierto"), 1000));  // 2. la tapa gira
  tiempos.push(setTimeout(() => {
    tapa.classList.add("guardada"); // 3. la tapa ya es la página izquierda: la guardamos
    btnSiguiente.focus();
  }, 2050));
}

function cerrarLibro() {
  if (!visor.classList.contains("activo")) return;
  cancelarTiempos();
  if (!modoLibro()) {
    visor.classList.remove("activo", "zoom", "abierto");
    reaccionarProfesor();
    return;
  }
  // La tapa vuelve llevando una copia de la página izquierda actual
  tapaDorso.innerHTML = contenidoDe(indice);
  tapa.className = "tapa";
  tiempos.push(setTimeout(() => visor.classList.remove("abierto"), 30));  // 1. la tapa se cierra
  tiempos.push(setTimeout(() => visor.classList.remove("zoom"), 1100));   // 2. el libro se aleja
  tiempos.push(setTimeout(() => visor.classList.remove("activo"), 1500)); // 3. desaparece el fondo
  tiempos.push(setTimeout(reaccionarProfesor, 1600));                     // 4. el profesor comenta
}

/* ---------- 6. CUESTIONARIO (una pregunta por página) ---------- */
function cargarCuestionario() {
  modo = "cuestionario";
  elegidas = [];
  revisado = false;
  const lista = [];
  temaActual.preguntas.forEach((pregunta, i) => {
    elegidas.push(-1); // -1 = todavía sin responder
    let html = '<p class="cap">' + temaActual.titulo + " · Pregunta " + (i + 1) + " de " + temaActual.preguntas.length + "</p>";
    html += '<h3>Ponte a prueba</h3><fieldset class="pregunta"><legend>' + pregunta.texto + "</legend>";
    pregunta.opciones.forEach((opcion, j) => {
      html += '<button type="button" class="opcion" id="op-' + i + "-" + j + '">' + opcion + "</button>";
    });
    html += '</fieldset><p class="explicacion" id="exp-' + i + '"></p>';
    lista.push(html);
  });
  lista.push(
    '<p class="cap">' + temaActual.titulo + "</p><h3>Tu resultado</h3>" +
    '<p id="faltan">Responde todas las preguntas y luego revisa.</p>' +
    '<p class="marcador" id="marcador">? / ' + temaActual.preguntas.length + "</p>" +
    '<p id="resultado"></p>' +
    '<button class="btn" id="btnRevisar">Revisar respuestas</button>' +
    '<button class="btn btn-sec" id="btnOtraVez">Intentar de nuevo</button>' +
    '<button class="btn btn-sec" id="btnTeoria1">Volver a la teoría</button>'
  );
  cargarPaginas(lista);

  // cada opción, al hacer clic, se marca como elegida (closure con i y j)
  temaActual.preguntas.forEach((pregunta, i) => {
    pregunta.opciones.forEach((opcion, j) => {
      document.getElementById("op-" + i + "-" + j).addEventListener("click", () => elegirOpcion(i, j));
    });
  });
  document.getElementById("btnRevisar").addEventListener("click", revisarCuestionario);
  document.getElementById("btnOtraVez").addEventListener("click", () => {
    cargarCuestionario();
    indice = 0;
    mostrar();
    libro.scrollTop = 0;
  });
  document.getElementById("btnTeoria1").addEventListener("click", () => cambiarModo("teoria"));
}

function elegirOpcion(i, j) {
  if (revisado) return; // ya revisado: no se puede cambiar
  elegidas[i] = j;
  // quitamos la marca de las otras opciones de esa pregunta
  temaActual.preguntas[i].opciones.forEach((opcion, k) => {
    document.getElementById("op-" + i + "-" + k).classList.remove("elegida");
  });
  document.getElementById("op-" + i + "-" + j).classList.add("elegida");
}

function revisarCuestionario() {
  if (revisado) return;
  let faltan = 0;
  elegidas.forEach((valor) => {
    if (valor === -1) faltan++;
  });
  if (faltan > 0) {
    alert("Te falta responder " + faltan + " pregunta(s).");
    return;
  }
  revisado = true;
  let aciertos = 0;
  temaActual.preguntas.forEach((pregunta, i) => {
    const correcta = document.getElementById("op-" + i + "-" + pregunta.correcta);
    const explicacion = document.getElementById("exp-" + i);
    correcta.classList.add("bien");
    if (elegidas[i] === pregunta.correcta) {
      aciertos++;
      explicacion.textContent = "✔ ¡Correcto! " + pregunta.explicacion;
    } else {
      document.getElementById("op-" + i + "-" + elegidas[i]).classList.add("mal");
      explicacion.textContent = "✖ " + pregunta.explicacion;
    }
  });
  const cantidad = temaActual.preguntas.length;
  let mensaje = "";
  if (aciertos === cantidad) {
    mensaje = "¡Excelente, dominas el tema!";
  } else if (aciertos >= cantidad / 2) {
    mensaje = "¡Bien! Regresa a las preguntas para ver en qué fallaste.";
  } else {
    mensaje = "Vuelve a leer la teoría y vuelve a intentarlo.";
  }
  document.getElementById("faltan").textContent = "Cada pregunta ya muestra su explicación.";
  document.getElementById("marcador").textContent = aciertos + " / " + cantidad;
  document.getElementById("resultado").textContent = mensaje;

  // guardamos el resultado (Map + localStorage, en comun.js) y actualizamos el estante
  guardarProgreso(temaActual.id, aciertos + "/" + cantidad);
  mostrarEstrellas(aciertos, cantidad, mensaje);
  // el profesor reaccionará cuando cierres el libro
  if (aciertos === cantidad) {
    reaccion = "¡Perfecto, " + aciertos + " de " + cantidad + "! Eres un crack de la física.";
    reaccionSalto = true;
  } else if (aciertos >= cantidad / 2) {
    reaccion = "¡Bien hecho! Sacaste " + aciertos + " de " + cantidad + ". Repasa las que fallaste.";
  } else {
    reaccion = "No te rindas: relee la teoría y vuelve a intentarlo. ¡Yo te ayudo!";
  }
  dibujarEstante();
}

/* ---------- 7. PROBLEMAS (uno por página) ---------- */
function cargarProblemas() {
  modo = "problemas";
  problemasEnUso = [];
  const lista = [];
  temaActual.problemas.forEach((problema, i) => {
    const datos = problema.crear(); // números nuevos cada vez
    problemasEnUso.push(datos);
    lista.push(
      '<p class="cap">' + temaActual.titulo + " · Problema " + (i + 1) + " de " + temaActual.problemas.length + "</p>" +
      "<h3>" + problema.titulo + "</h3>" +
      "<p>" + datos.enunciado + "</p>" +
      '<div class="fila-respuesta">' +
      '<input type="number" step="any" id="resp-' + i + '" aria-label="Tu respuesta del problema ' + (i + 1) + '">' +
      "<span>" + datos.unidad + "</span>" +
      '<button class="btn" id="comprobar-' + i + '">Comprobar</button></div>' +
      '<div class="solucion" id="sol-' + i + '"></div>'
    );
  });
  lista.push(
    '<p class="cap">' + temaActual.titulo + "</p><h3>¿Quieres más?</h3>" +
    "<p>Cada vez que pides otros números, los problemas cambian. Así practicas el mismo razonamiento con datos nuevos.</p>" +
    '<button class="btn" id="btnOtros">Otros números</button>' +
    '<button class="btn btn-sec" id="btnTeoria2">Volver a la teoría</button>'
  );
  cargarPaginas(lista);

  temaActual.problemas.forEach((problema, i) => {
    document.getElementById("comprobar-" + i).addEventListener("click", () => revisarProblema(i));
    // con Enter también se comprueba
    document.getElementById("resp-" + i).addEventListener("keydown", (evento) => {
      if (evento.key === "Enter") revisarProblema(i);
    });
  });
  document.getElementById("btnOtros").addEventListener("click", () => {
    cargarProblemas();
    indice = 0;
    mostrar();
    libro.scrollTop = 0;
  });
  document.getElementById("btnTeoria2").addEventListener("click", () => cambiarModo("teoria"));
}

function revisarProblema(i) {
  const entrada = document.getElementById("resp-" + i);
  const solucion = document.getElementById("sol-" + i);
  const { respuesta, unidad, pasos } = problemasEnUso[i]; // desestructuración
  if (entrada.value === "") {
    alert("Escribe tu respuesta (solo el número).");
    return;
  }
  const valor = Number(entrada.value);
  // aceptamos una diferencia muy pequeña por el redondeo
  const esCorrecta = Math.abs(valor - respuesta) < 0.01;

  let html = "<p><b>" + (esCorrecta ? "✔ ¡Correcto!" : "✖ La respuesta es " + formato(respuesta) + " " + unidad + ".") + "</b></p><ol>";
  pasos.forEach((paso) => {
    html += "<li>" + paso + "</li>";
  });
  html += "</ol>";
  solucion.innerHTML = html;
  if (esCorrecta) {
    solucion.classList.add("bien");
    solucion.classList.remove("mal");
  } else {
    solucion.classList.add("mal");
    solucion.classList.remove("bien");
  }
}

/* ---------- 8. FORMULARIO, LABORATORIO Y GLOSARIO ---------- */
// Tabla con todas las fórmulas: la primera celda de cada libro ocupa varias filas (rowspan)
function dibujarFormulario() {
  let html = "";
  temas.forEach((tema) => {
    tema.formulas.forEach((fila, k) => {
      const [nombre, formula, unidad] = fila; // desestructuración de arreglo
      html += "<tr>";
      if (k === 0) html += '<td rowspan="' + tema.formulas.length + '"><b>' + tema.titulo + "</b></td>";
      html += "<td>" + nombre + '</td><td class="f">' + formula + "</td><td>" + unidad + "</td></tr>";
    });
  });
  document.getElementById("cuerpoFormulas").innerHTML = html;
}

// Simulador de MRU: calcula d = v · t y mueve el auto a velocidad constante
function simular() {
  const v = Number(document.getElementById("labVelocidad").value);
  const t = Number(document.getElementById("labTiempo").value);
  const auto = document.getElementById("labAuto");
  const resultado = document.getElementById("labResultado");
  if (v <= 0 || t <= 0 || v > 50 || t > 20) {
    alert("Usa una velocidad entre 1 y 50 m/s y un tiempo entre 1 y 20 s.");
    return;
  }
  const d = v * t;
  // elegimos el largo de la pista para que el auto quepa
  let pista = 100;
  if (d > 500) {
    pista = 1000;
  } else if (d > 100) {
    pista = 500;
  }
  resultado.textContent = "d = v · t = " + formato(v) + " · " + formato(t) + " = " + formato(d) + " m  (pista de " + pista + " m)";
  // 1.º el auto vuelve al inicio sin animación
  auto.style.transitionDuration = "0s";
  auto.style.left = "0%";
  // 2.º recorre la pista en el tiempo real elegido (velocidad constante)
  setTimeout(() => {
    auto.style.transitionDuration = t + "s";
    auto.style.left = (d / pista) * 90 + "%";
  }, 60);
}

// Conversor: km/h ÷ 3,6 = m/s y m/s × 3,6 = km/h
function convertir(aMetros) {
  const valor = Number(document.getElementById("convValor").value);
  const salida = document.getElementById("convResultado");
  if (aMetros) {
    salida.textContent = formato(valor) + " km/h = " + formato(valor / 3.6) + " m/s";
  } else {
    salida.textContent = formato(valor) + " m/s = " + formato(valor * 3.6) + " km/h";
  }
}

// Glosario: cada término muestra u oculta su definición
function dibujarGlosario() {
  let html = "";
  glosario.forEach((par, i) => {
    const [termino, definicion] = par;
    html +=
      '<li><button class="termino" id="termino-' + i + '"><span>' + termino + "</span><span>＋</span></button>" +
      '<p class="definicion" id="definicion-' + i + '">' + definicion + "</p></li>";
  });
  document.getElementById("listaGlosario").innerHTML = html;
  glosario.forEach((par, i) => {
    document.getElementById("termino-" + i).addEventListener("click", () => {
      document.getElementById("definicion-" + i).classList.toggle("active");
    });
  });
}

/* ---------- 9. SECCIONES DEL AULA Y PROFESOR ---------- */
const secciones = ["formulario", "laboratorio", "glosario", "progreso"];

// Abre la ventana de una sección (formulario, laboratorio, glosario o progreso)
function abrirSeccion(nombre) {
  // "Mi progreso" (reporte) es solo para profesores y TI
  if (nombre === "progreso" && !["profesor", "ti"].includes(typeof rolActual === "function" ? rolActual() : "invitado")) return;
  cerrarSecciones();
  if (nombre === "progreso") dibujarProgreso(); // siempre con los datos más recientes
  else registrarActividad("seccion", "Usó " + (nombre === "laboratorio" ? "el laboratorio" : "el " + nombre));
  document.getElementById("modal-" + nombre).classList.add("activo");
  document.getElementById("cerrar-" + nombre).focus();
}

function cerrarSecciones() {
  secciones.forEach((nombre) => {
    document.getElementById("modal-" + nombre).classList.remove("activo");
  });
}

// Consejos del profesor: cada clic muestra el siguiente
const consejos = [
  "¡Bienvenido al aula! Toca un objeto para empezar.",
  "En el librero están los libros de teoría. ¡Elige uno!",
  "¿Olvidaste una fórmula? Mira el afiche del Formulario.",
  "En la mesa del laboratorio puedes simular un MRU.",
  "Si no entiendes una palabra, búscala en el Glosario.",
  "Después de leer, resuelve el cuestionario y gana tu ★.",
];
let consejoActual = 0;
const globo = document.getElementById("globo");
// El profesor "escribe" su mensaje letra por letra (como en los juegos de Pokémon)
let escribiendo = null;
function decir(texto) {
  clearInterval(escribiendo);
  // el globo da un pequeño rebote cada vez que cambia el mensaje
  globo.classList.remove("rebota");
  setTimeout(() => globo.classList.add("rebota"), 10);
  if (document.body.classList.contains("reducido")) {
    globo.textContent = texto; // sin animación: aparece de una vez
    return;
  }
  let letras = 0;
  globo.textContent = "";
  escribiendo = setInterval(() => {
    letras++;
    globo.textContent = texto.substring(0, letras);
    if (letras >= texto.length) clearInterval(escribiendo);
  }, 22);
}

document.getElementById("btnProfesor").addEventListener("click", () => {
  consejoActual++;
  if (consejoActual === consejos.length) consejoActual = 0;
  decir(consejos[consejoActual]);
});

// Reacción del profesor después de un cuestionario
let reaccion = "";        // lo que dirá ("" = nada)
let reaccionSalto = false; // si además da un saltito
const profesor = document.getElementById("profesor");

function reaccionarProfesor() {
  if (reaccion === "") return;
  decir(reaccion);
  profesor.classList.add("habla"); // el globo se ve sin pasar el mouse
  if (reaccionSalto) profesor.classList.add("salta");
  setTimeout(() => profesor.classList.remove("habla", "salta"), 4000);
  reaccion = "";
  reaccionSalto = false;
}

/* ---------- MI PROGRESO Y REPORTE ----------
   Tres pestañas: Estante (libros), Tiempo y actividad, Reporte para el
   colegio. Los datos salen de "progreso" y del registro de uso (comun.js). */
let pestanaProgreso = "estante";

function resumenUso() {
  const dias = leerUso("uso-dias", {});
  let seg = 0;
  let sesiones = 0;
  let activos = 0;
  Object.keys(dias).forEach((d) => {
    seg += dias[d].seg;
    sesiones += dias[d].sesiones;
    if (dias[d].seg > 0) activos++;
  });
  // racha: días seguidos con uso, contando hacia atrás desde hoy (o ayer)
  let racha = 0;
  const dia = new Date();
  if (!dias[fechaClave(dia)] || dias[fechaClave(dia)].seg === 0) dia.setDate(dia.getDate() - 1);
  while (dias[fechaClave(dia)] && dias[fechaClave(dia)].seg > 0) {
    racha++;
    dia.setDate(dia.getDate() - 1);
  }
  let misionesHechas = 0;
  Object.keys(localStorage).forEach((k) => {
    if (k.startsWith("misiones-")) misionesHechas += leerUso(k, []).length;
  });
  return { dias, seg, sesiones, activos, racha, misionesHechas, desde: localStorage.getItem("uso-desde") };
}

// código corto que cambia si cambian los datos (para que el colegio compare)
function codigoVerificacion(texto) {
  let h = 5381;
  for (let i = 0; i < texto.length; i++) h = (h * 33 + texto.charCodeAt(i)) >>> 0;
  const c = h.toString(36).toUpperCase().padStart(7, "0");
  return "BF-" + c.slice(0, 4) + "-" + c.slice(4);
}

function dibujarProgreso() {
  let resueltos = 0;
  let dominados = 0;
  let sumaAciertos = 0;
  let sumaTotal = 0;
  let siguiente = -1; // primer libro que falta resolver
  let lomos = "";

  temas.forEach((tema, i) => {
    const resultado = progreso.get(tema.id); // undefined si no lo resolvió
    let clase = "pendiente";
    let nota = "Pendiente";
    let porcentaje = 0;
    if (resultado) {
      const [aciertos, total] = resultado.split("/"); // "4/5" → ["4", "5"]
      resueltos++;
      sumaAciertos += Number(aciertos);
      sumaTotal += Number(total);
      porcentaje = Math.round((Number(aciertos) / Number(total)) * 100);
      nota = aciertos + "/" + total;
      clase = aciertos === total ? "dominado" : "repasar";
      if (aciertos === total) dominados++;
    } else if (siguiente === -1) {
      siguiente = i;
    }
    lomos +=
      '<button class="lomo ' + clase + (i === siguiente ? " aqui" : "") + '" id="prog-libro-' + i + '"' +
      ' style="--c:' + tema.c + ";--i:" + i + ";background-image:url(img/lomos/" + tema.id + '.jpg)" title="Abrir ' + tema.titulo + '">' +
      '<span class="solo-lector">' + tema.titulo + "</span>" +
      (clase === "dominado" ? '<img class="estrella-lomo" src="img/estrella.png" alt="Dominado">' : "") +
      '<span class="barrita"><span style="width:' + porcentaje + '%"></span></span>' +
      '<span class="nota">' + nota + "</span></button>";
  });

  const uso = resumenUso();
  const avance = Math.round((resueltos / temas.length) * 100);
  const promedio = sumaTotal > 0 ? Math.round((sumaAciertos / sumaTotal) * 100) : 0;
  let recomendacion = "¡Resolviste todos los libros! Repasa los que no tengan la estrella para dominarlos.";
  if (siguiente !== -1) recomendacion = "Te recomiendo seguir con <b>" + temas[siguiente].titulo + "</b>. Toca su libro en el estante.";

  // --- gráfico de los últimos 7 días (minutos por día) ---
  const nombresDia = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
  const semana = [];
  for (let k = 6; k >= 0; k--) {
    const d = new Date();
    d.setDate(d.getDate() - k);
    const info = uso.dias[fechaClave(d)];
    semana.push({ nombre: k === 0 ? "hoy" : nombresDia[d.getDay()], min: info ? Math.round(info.seg / 60) : 0 });
  }
  const maximo = Math.max(10, ...semana.map((x) => x.min));
  let barras = "";
  semana.forEach((x, k) => {
    barras += '<li style="--h:' + Math.round((x.min / maximo) * 100) + "%;--k:" + k + '"><span class="valor">' + x.min + '</span><span class="barra-dia"></span><small>' + x.nombre + "</small></li>";
  });

  // --- línea de tiempo de actividad ---
  const iconos = { sesion: "↪", libro: "▤", cuestionario: "✓", mision: "★", seccion: "•" };
  let linea = "";
  leerUso("uso-actividad", []).slice(0, 12).forEach((a, k) => {
    const f = new Date(a.t);
    const hora = f.toLocaleDateString("es-PE", { day: "2-digit", month: "short" }) + " · " + f.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });
    linea += '<li class="act-' + a.tipo + '" style="--k:' + k + '"><span class="punto">' + (iconos[a.tipo] || "•") + "</span><div><p>" + a.texto + "</p><small>" + hora + "</small></div></li>";
  });
  if (linea === "") linea = '<li class="vacio">Aún no hay actividad registrada.</li>';

  // --- reporte para el colegio ---
  const nombre = document.getElementById("perfilNombre").textContent;
  const correo = document.getElementById("perfilCorreo").textContent;
  const hoyTexto = new Date().toLocaleDateString("es-PE", { day: "2-digit", month: "long", year: "numeric" });
  const datosReporte = [nombre, correo, uso.seg, uso.activos, uso.sesiones, resueltos, promedio, uso.misionesHechas, fechaClave(new Date())].join("|");
  const codigo = codigoVerificacion(datosReporte);
  const filas = [
    ["Estudiante", nombre + " (" + correo + ")"],
    ["Periodo", "Desde " + (uso.desde || "hoy") + " hasta " + hoyTexto],
    ["Tiempo de uso activo", formatoTiempo(uso.seg)],
    ["Días con actividad", uso.activos + " días (racha actual: " + uso.racha + ")"],
    ["Sesiones", uso.sesiones],
    ["Libros resueltos", resueltos + " de " + temas.length + " · " + dominados + " dominados"],
    ["Promedio de aciertos", promedio + "%"],
    ["Misiones diarias cumplidas", uso.misionesHechas],
  ];
  let tabla = "";
  filas.forEach((f) => (tabla += "<tr><th>" + f[0] + "</th><td>" + f[1] + "</td></tr>"));

  document.getElementById("contenidoProgreso").innerHTML =
    '<div class="prog-resumen">' +
    '<div class="anillo-orbita"><span class="electron"></span><span class="electron e2"></span><div class="anillo" style="--p:' + avance + '%"><span>' + avance + "%</span></div></div>" +
    '<ul class="prog-cifras">' +
    '<li style="--d:0"><svg class="ico-cifra" viewBox="0 0 24 24"><path d="M4 4h5v16H4zM10 4h4v16h-4zM15.5 5l3.8-1 2.7 15.5-3.8 1z"/></svg><b data-meta="' + resueltos + '" data-fin="/' + temas.length + '">0</b>libros resueltos</li>' +
    '<li style="--d:1"><img class="ico-cifra" src="img/estrella.png" alt=""><b data-meta="' + dominados + '" data-fin="">0</b>dominados (5/5)</li>' +
    '<li style="--d:2"><svg class="ico-cifra" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle class="aro" cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/></svg><b data-meta="' + promedio + '" data-fin="%">0</b>de aciertos</li>' +
    '<li style="--d:3"><svg class="ico-cifra" viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path class="manecilla" d="M12 13V8"/><path d="M9 2h6"/></svg><b data-meta="' + Math.round(uso.seg / 60) + '" data-fin=" min">0</b>de uso activo</li>' +
    "</ul></div>" +
    '<div class="tabs-prog" role="tablist">' +
    '<button role="tab" data-p="estante">Estante</button>' +
    '<button role="tab" data-p="actividad">Tiempo y actividad</button>' +
    '<button role="tab" data-p="reporte">Reporte para el colegio</button>' +
    "</div>" +
    // panel 1
    '<section class="panel-prog" id="pp-estante">' +
    '<p class="prog-consejo"><img src="img/logo.png" alt=""><span>' + recomendacion + "</span></p>" +
    '<div class="estante-prog">' + lomos + "</div>" +
    '<button class="btn-reiniciar" id="btnReiniciar">Reiniciar progreso</button></section>' +
    // panel 2
    '<section class="panel-prog" id="pp-actividad">' +
    '<ul class="chips-uso">' +
    "<li><b>" + uso.racha + "</b> días de racha</li>" +
    "<li><b>" + uso.activos + "</b> días activos</li>" +
    "<li><b>" + uso.sesiones + "</b> sesiones</li>" +
    "<li><b>" + formatoTiempo(uso.seg) + "</b> en total</li></ul>" +
    '<div class="act-columnas"><div><h3>Minutos por día</h3><ul class="grafico-semana">' + barras + "</ul></div>" +
    '<div><h3>Últimas acciones</h3><ol class="linea-tiempo">' + linea + "</ol></div></div>" +
    '<p class="nota-uso">El tiempo solo cuenta mientras la página está abierta y en uso: si pasan 2 minutos sin mover el mouse, tocar o escribir, se detiene.</p></section>' +
    // panel 3
    '<section class="panel-prog" id="pp-reporte">' +
    '<div class="reporte" id="reporteColegio">' +
    '<div class="reporte-cabecera"><img src="img/logo.png" alt=""><div><b>Constancia de uso</b><small>Biblioteca de Física · emitida el ' + hoyTexto + "</small></div></div>" +
    '<table class="tabla-reporte">' + tabla + "</table>" +
    '<div class="sello" aria-hidden="true"><span>REGISTRO<br>DE USO</span></div>' +
    '<p class="codigo">Código de verificación: <b>' + codigo + "</b></p></div>" +
    '<div class="reporte-botones"><button class="btn" id="btnImprimir">Imprimir o guardar PDF</button>' +
    '<button class="btn btn-sec" id="btnCSV">Descargar registro (CSV)</button></div></section>';

  contarCifras();
  mostrarPestana(pestanaProgreso);
  document.querySelectorAll(".tabs-prog button").forEach((b) => b.addEventListener("click", () => mostrarPestana(b.dataset.p)));

  // cada libro cierra la ventana y se abre
  temas.forEach((tema, i) => {
    document.getElementById("prog-libro-" + i).addEventListener("click", () => {
      cerrarSecciones();
      abrirLibro(i);
    });
  });
  document.getElementById("btnReiniciar").addEventListener("click", () => {
    if (confirm("¿Seguro que quieres borrar tu progreso de los libros? (El registro de tiempo se mantiene.)")) {
      borrarProgreso();
      dibujarEstante();
      dibujarProgreso();
    }
  });
  document.getElementById("btnImprimir").addEventListener("click", () => window.print());
  document.getElementById("btnCSV").addEventListener("click", () => descargarCSV(uso, filas, codigo));
}

function mostrarPestana(nombre) {
  pestanaProgreso = nombre;
  document.querySelectorAll(".tabs-prog button").forEach((b) => {
    b.classList.toggle("activa", b.dataset.p === nombre);
    b.setAttribute("aria-selected", b.dataset.p === nombre);
  });
  document.querySelectorAll(".panel-prog").forEach((p) => p.classList.toggle("activo", p.id === "pp-" + nombre));
}

// archivo CSV (se abre en Excel): resumen + una fila por día
function descargarCSV(uso, filas, codigo) {
  let csv = "Constancia de uso - Biblioteca de Física\n";
  filas.forEach((f) => (csv += '"' + f[0] + '";"' + String(f[1]).replace(/"/g, "'") + '"\n'));
  csv += '"Código de verificación";"' + codigo + '"\n\nFecha;Minutos activos;Sesiones\n';
  Object.keys(uso.dias).sort().forEach((d) => {
    csv += d + ";" + Math.round(uso.dias[d].seg / 60) + ";" + uso.dias[d].sesiones + "\n";
  });
  const enlace = document.createElement("a");
  enlace.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv" }));
  enlace.download = "reporte-uso-" + fechaClave(new Date()) + ".csv";
  enlace.click();
}

// Los números de las cifras suben de 0 hasta su valor (0,8 s)
function contarCifras() {
  document.querySelectorAll(".prog-cifras b").forEach((b) => {
    const meta = Number(b.dataset.meta);
    const fin = b.dataset.fin;
    if (cuerpo.classList.contains("reducido")) {
      b.textContent = meta + fin;
      return;
    }
    const inicio = performance.now();
    function paso(ahora) {
      const t = Math.min((ahora - inicio) / 800, 1);
      const suave = 1 - Math.pow(1 - t, 3); // empieza rápido y frena al final
      b.textContent = Math.round(meta * suave) + fin;
      if (t < 1) requestAnimationFrame(paso);
    }
    requestAnimationFrame(paso);
  });
}

/* ---------- ESTRELLAS AL TERMINAR UN CUESTIONARIO ----------
   Una ventanita con una estrella por pregunta: se van encendiendo una
   tras otra según los aciertos. Se cierra con el botón o sola en 4 s. */
function mostrarEstrellas(aciertos, total, mensaje) {
  const capa = document.getElementById("capaEstrellas");
  let html = "";
  for (let k = 0; k < total; k++) {
    html += '<img src="img/estrella.png" alt="" class="' + (k < aciertos ? "ganada" : "vacia") + '" style="--k:' + k + '">';
  }
  document.getElementById("filaEstrellas").innerHTML = html;
  document.getElementById("textoEstrellas").textContent = aciertos + " de " + total + " · " + mensaje;
  capa.classList.add("activo");
}
document.getElementById("cerrarEstrellas").addEventListener("click", () => {
  document.getElementById("capaEstrellas").classList.remove("activo");
});

/* ---------- LABORATORIO DE VECTORES ----------
   A va al este y B al norte (forman 90°): R = √(A² + B²) y θ = atan(B / A). */
function sumarVectores() {
  const A = Number(document.getElementById("vecA").value);
  const B = Number(document.getElementById("vecB").value);
  if (A <= 0 || B <= 0 || A > 100 || B > 100) {
    alert("Usa valores entre 1 y 100 metros.");
    return;
  }
  const R = Math.sqrt(A * A + B * B);
  const angulo = (Math.atan(B / A) * 180) / Math.PI; // de radianes a grados
  // escala: el vector más largo mide 180 px en el dibujo
  const k = 180 / Math.max(A, B);
  const x0 = 40;
  const y0 = 210;
  const x1 = x0 + A * k;
  const y1 = y0 - B * k;
  document.getElementById("vecDibujo").innerHTML =
    '<line x1="' + x0 + '" y1="' + y0 + '" x2="' + x1 + '" y2="' + y0 + '" stroke="#3b7dd8" stroke-width="5" marker-end="url(#punta-a)"/>' +
    '<line x1="' + x1 + '" y1="' + y0 + '" x2="' + x1 + '" y2="' + y1 + '" stroke="#2e9c6a" stroke-width="5" marker-end="url(#punta-b)"/>' +
    '<line x1="' + x0 + '" y1="' + y0 + '" x2="' + x1 + '" y2="' + y1 + '" stroke="#d1495b" stroke-width="5" marker-end="url(#punta-r)"/>' +
    '<text x="' + (x0 + x1) / 2 + '" y="' + (y0 + 22) + '" fill="#3b7dd8" text-anchor="middle">A = ' + formato(A) + " m</text>" +
    '<text x="' + (x1 + 10) + '" y="' + (y0 + y1) / 2 + '" fill="#2e9c6a">B = ' + formato(B) + " m</text>" +
    '<text x="' + ((x0 + x1) / 2 - 14) + '" y="' + ((y0 + y1) / 2 - 10) + '" fill="#d1495b" text-anchor="end">R = ' + formato(R) + " m</text>";
  document.getElementById("vecResultado").textContent =
    "R = √(" + formato(A) + "² + " + formato(B) + "²) = " + formato(R) + " m, con un ángulo de " + formato(angulo) + "° sobre el este";
}

/* ---------- 10. EVENTOS ---------- */
btnSiguiente.addEventListener("click", paginaSiguiente);
btnAnterior.addEventListener("click", paginaAnterior);
btnCerrar.addEventListener("click", cerrarLibro);
// clic en el fondo oscuro (fuera del libro) también cierra
visor.addEventListener("click", (evento) => {
  if (evento.target === visor) cerrarLibro();
});

// Objetos del aula: cada uno abre su sección
document.getElementById("objFormulario").addEventListener("click", () => abrirSeccion("formulario"));
document.getElementById("objGlosario").addEventListener("click", () => abrirSeccion("glosario"));
document.getElementById("objLaboratorio").addEventListener("click", () => abrirSeccion("laboratorio"));

// Botón ✕ y clic en el fondo oscuro cierran la ventana
secciones.forEach((nombre) => {
  const modal = document.getElementById("modal-" + nombre);
  document.getElementById("cerrar-" + nombre).addEventListener("click", cerrarSecciones);
  modal.addEventListener("click", (evento) => {
    if (evento.target === modal) cerrarSecciones();
  });
});

// Enlaces del menú lateral que abren secciones del aula (lat-2 … lat-5)
secciones.forEach((nombre, i) => {
  document.getElementById("lat-" + (i + 2)).addEventListener("click", () => abrirSeccion(nombre));
});

// Teclado: Escape cierra el libro o la ventana; las flechas cambian de página
document.addEventListener("keydown", (evento) => {
  if (evento.key === "Escape") cerrarSecciones();
  if (!visor.classList.contains("activo")) return;
  if (evento.key === "Escape") cerrarLibro();
  if (evento.target.tagName === "INPUT" || !modoLibro()) return; // no cambiar de página mientras se escribe
  if (evento.key === "ArrowRight") paginaSiguiente();
  if (evento.key === "ArrowLeft") paginaAnterior();
});

// Laboratorio
document.getElementById("btnSimular").addEventListener("click", simular);
document.getElementById("btnVectores").addEventListener("click", sumarVectores);
document.getElementById("btnAms").addEventListener("click", () => convertir(true));
document.getElementById("btnAkmh").addEventListener("click", () => convertir(false));

// Al cargar la página dibujamos todo lo que viene de datos.js
window.addEventListener("load", () => {
  dibujarEstante();
  dibujarFormulario();
  dibujarGlosario();
  // si llegamos desde otra página con un enlace como aula.html#formulario
  secciones.forEach((nombre) => {
    if (location.hash === "#" + nombre) abrirSeccion(nombre);
  });
  // aula.html#mru abre directamente ese libro (enlaces de «La física en tu día a día»)
  temas.forEach((tema, i) => {
    if (location.hash === "#" + tema.id) abrirLibro(i);
  });
  sumarVectores(); // el laboratorio de vectores empieza con un ejemplo dibujado
});
