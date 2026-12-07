/* =====================================================================
   datos.js — TODO EL CONTENIDO DE LA BIBLIOTECA
   Aquí no hay lógica: solo los temas (libros), su teoría, preguntas,
   problemas, el formulario y el glosario.
   Para agregar un libro, copia un objeto de tema y cambia sus datos.

   Cada tema tiene:
   - id, titulo, subtitulo, c, c2, icono → la portada (colores e ícono SVG)
   - formulas   → filas para la sección «Formulario»
   - paginas    → la teoría (cada objeto es una página del libro)
   - preguntas  → cuestionario de alternativas
   - problemas  → problemas con números al azar
   ===================================================================== */

/* ---------- Ayudas (funciones de flecha con retorno implícito) ---------- */
const azar = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
const elegir = (lista) => lista[azar(0, lista.length - 1)];
const redondear = (numero) => Math.round(numero * 100) / 100;

/* Escribe un número con coma decimal (estilo peruano): 7.2 → "7,2".
   Solo usa operaciones: parte entera y hasta dos decimales. */
function formato(numero) {
  const signo = numero < 0 ? "−" : "";
  const n = Math.abs(redondear(numero));
  const entero = Math.floor(n);
  const decimales = Math.round((n - entero) * 100);
  if (decimales === 0) return signo + entero;
  if (decimales % 10 === 0) return signo + entero + "," + decimales / 10;
  if (decimales < 10) return signo + entero + ",0" + decimales;
  return signo + entero + "," + decimales;
}

/* -------------------------------------------------------------------
   GLOSARIO: [término, definición]
   ------------------------------------------------------------------- */
const glosario = [
  ["Magnitud", "Propiedad que se puede medir, como la longitud, la masa o el tiempo."],
  ["Unidad", "Cantidad que se usa como referencia para medir (metro, kilogramo, segundo)."],
  ["Sistema Internacional (SI)", "Conjunto de unidades acordado en todo el mundo; es el sistema legal en el Perú."],
  ["Notación científica", "Forma de escribir un número como a × 10ⁿ, con a entre 1 y 10."],
  ["Escalar", "Magnitud que queda definida solo con un número y su unidad (masa, tiempo)."],
  ["Vector", "Magnitud que necesita módulo, dirección y sentido (velocidad, fuerza)."],
  ["Trayectoria", "Camino que sigue un cuerpo al moverse."],
  ["Desplazamiento", "Vector que va desde la posición inicial hasta la final."],
  ["Rapidez", "Qué tan rápido se mueve un cuerpo, sin importar hacia dónde."],
  ["Velocidad", "Rapidez con dirección y sentido; es un vector."],
  ["Aceleración", "Cuánto cambia la velocidad en cada segundo (m/s²)."],
  ["Fuerza", "Interacción que puede cambiar el movimiento de un cuerpo; se mide en newtons (N)."],
  ["Masa", "Cantidad de materia de un cuerpo; se mide en kilogramos (kg)."],
  ["Peso", "Fuerza con la que la Tierra atrae a un cuerpo: P = m · g."],
  ["Resultante", "Un solo vector que reemplaza a varios y produce el mismo efecto."],
  ["Componentes", "Las partes de un vector sobre los ejes x e y: Rx = R · cos θ y Ry = R · sen θ."],
  ["Gravedad (g)", "Aceleración con la que caen los cuerpos cerca de la Tierra: 9,81 m/s² hacia abajo."],
  ["Caída libre", "Movimiento de un cuerpo solo bajo la acción de la gravedad (un MRUA vertical)."],
  ["Inercia", "Tendencia de un cuerpo a seguir en reposo o en MRU si no hay fuerza neta."],
  ["Fuerza neta", "Suma vectorial de todas las fuerzas que actúan sobre un cuerpo."],
  ["Newton (N)", "Unidad de fuerza del SI: 1 N = 1 kg · m/s²."],
  ["Normal", "Fuerza que hace una superficie sobre un cuerpo apoyado, perpendicular a ella."],
  ["Rozamiento", "Fuerza que se opone al deslizamiento entre dos superficies."],
];

/* Glosario dentro de los libros: glosa("vector", "Vector") devuelve la palabra
   subrayada con su definición escondida. Al pasar el mouse (o tocarla) la
   definición aparece (solo CSS: :hover y :focus). El Map guarda término → definición. */
const definiciones = new Map();
glosario.forEach((par) => {
  const [termino, definicion] = par;
  definiciones.set(termino, definicion);
});
const glosa = (texto, termino) =>
  '<span class="glosa" tabindex="0"><b>' + texto + '</b><span class="glosa-def">' + definiciones.get(termino) + "</span></span>";

/* Una página puede tener estas partes (todas opcionales menos el título):
   titulo, ejemplo: { enunciado, pasos: [] }, parrafos: [], formula,
   tabla: { encabezados, filas }, figura: { src, alt, pie }, lista: [] */

/* -------------------------------------------------------------------
   TEMA 1: MAGNITUDES Y UNIDADES
   ------------------------------------------------------------------- */
const temaMagnitudes = {
  id: "magnitudes",
  titulo: "Magnitudes y unidades",
  subtitulo: "Medir con el SI",
  c: "#2f5f95",
  c2: "#4a7cb8",
  icono: '<svg viewBox="0 0 64 64"><rect x="6" y="22" width="52" height="20" rx="2"/><path d="M14 22v8M22 22v12M30 22v8M38 22v12M46 22v8"/></svg>',
  formulas: [
    ["km/h a m/s", "v (m/s) = v (km/h) ÷ 3,6", "m/s"],
    ["m/s a km/h", "v (km/h) = v (m/s) × 3,6", "km/h"],
    ["Notación científica", "a × 10ⁿ  (1 ≤ a &lt; 10)", "—"],
    ["Horas a segundos", "1 h = 60 min = 3600 s", "s"],
  ],
  paginas: [
    {
      titulo: "¿Qué es una magnitud?",
      parrafos: [
        "Una " + glosa("magnitud", "Magnitud") + " es una propiedad que se puede <b>medir</b>: la longitud de una mesa, la masa de una mochila o el tiempo de una carrera.",
        "<b>Medir</b> es comparar con una cantidad que tomamos como referencia, llamada " + glosa("unidad", "Unidad") + ". Por eso toda medida tiene un <b>número</b> y una <b>unidad</b>: 5 m, 2 kg, 30 s.",
        "Decir solo «mide 5» no sirve: ¿5 metros, 5 centímetros o 5 kilómetros?",
      ],
      lista: [
        "<b>Magnitudes fundamentales:</b> se definen por sí solas (longitud, masa, tiempo…).",
        "<b>Magnitudes derivadas:</b> se obtienen combinando las fundamentales (velocidad = longitud ÷ tiempo).",
      ],
    },
    {
      titulo: "El Sistema Internacional (SI)",
      parrafos: [
        "Para que todos midamos igual, se acordó el " + glosa("Sistema Internacional de Unidades (SI)", "Sistema Internacional (SI)") + ". En el Perú es el sistema legal de medidas. Tiene <b>7 magnitudes fundamentales</b>:",
      ],
      tabla: {
        encabezados: ["Magnitud", "Unidad", "Símbolo"],
        filas: [
          ["Longitud", "metro", "m"],
          ["Masa", "kilogramo", "kg"],
          ["Tiempo", "segundo", "s"],
          ["Intensidad de corriente", "ampere", "A"],
          ["Temperatura", "kelvin", "K"],
          ["Cantidad de sustancia", "mol", "mol"],
          ["Intensidad luminosa", "candela", "cd"],
        ],
      },
    },
    {
      titulo: "Magnitudes derivadas",
      parrafos: ["Se forman multiplicando o dividiendo las fundamentales. Las más usadas en mecánica son:"],
      tabla: {
        encabezados: ["Magnitud", "Se obtiene con", "Unidad SI"],
        filas: [
          ["Área", "largo × ancho", "m²"],
          ["Volumen", "largo × ancho × alto", "m³"],
          ["Velocidad", "distancia ÷ tiempo", "m/s"],
          ["Aceleración", "velocidad ÷ tiempo", "m/s²"],
          ["Densidad", "masa ÷ volumen", "kg/m³"],
          ["Fuerza", "masa × aceleración", "newton (N) = kg·m/s²"],
          ["Energía y trabajo", "fuerza × distancia", "joule (J) = N·m"],
          ["Potencia", "energía ÷ tiempo", "watt (W) = J/s"],
        ],
      },
    },
    {
      titulo: "Prefijos del SI",
      parrafos: [
        "Un <b>prefijo</b> se escribe delante de la unidad para formar <b>múltiplos</b> (más grandes) o <b>submúltiplos</b> (más pequeños). Cada prefijo equivale a una potencia de 10:",
      ],
      tabla: {
        encabezados: ["Prefijo", "Símbolo", "Vale"],
        filas: [
          ["giga", "G", "10⁹ = 1 000 000 000"],
          ["mega", "M", "10⁶ = 1 000 000"],
          ["kilo", "k", "10³ = 1000"],
          ["centi", "c", "10⁻² = 0,01"],
          ["mili", "m", "10⁻³ = 0,001"],
          ["micro", "µ", "10⁻⁶ = 0,000 001"],
          ["nano", "n", "10⁻⁹ = 0,000 000 001"],
        ],
      },
      lista: [
        "5 km = 5 × 1000 m = <b>5000 m</b>.",
        "250 mg = 250 × 0,001 g = <b>0,25 g</b>.",
        "Ojo con las mayúsculas: <b>k</b> (kilo) va en minúscula y <b>M</b> (mega) en mayúscula.",
      ],
    },
    {
      titulo: "Notación científica",
      parrafos: [
        "La " + glosa("notación científica", "Notación científica") + " escribe números muy grandes o muy pequeños de forma corta: un número <b>a</b> (entre 1 y 10) multiplicado por una potencia de 10.",
      ],
      formula: "a × 10ⁿ &emsp; con 1 ≤ a &lt; 10",
      lista: [
        "Velocidad de la luz: 300 000 000 m/s = <b>3 × 10⁸ m/s</b> (la coma se movió 8 lugares a la izquierda).",
        "Grosor de un cabello: 0,00008 m = <b>8 × 10⁻⁵ m</b> (la coma se movió 5 lugares a la derecha).",
        "Regla rápida: si el número es <b>grande</b>, n es <b>positivo</b>; si es <b>menor que 1</b>, n es <b>negativo</b>.",
      ],
    },
    {
      titulo: "Conversión de unidades",
      parrafos: [
        "Para cambiar de unidad se multiplica por un <b>factor de conversión</b>: una fracción que vale 1, como (1000 m / 1 km).",
      ],
      figura: {
        src: "img/magnitudes-escalera.svg",
        alt: "Escalera de unidades de longitud, de km a mm",
        pie: "Cada escalón hacia abajo multiplica por 10; hacia arriba divide entre 10.",
      },
      lista: [
        "2,5 km × (1000 m / 1 km) = <b>2500 m</b>.",
        "3 h × (3600 s / 1 h) = <b>10 800 s</b>.",
        "90 km/h ÷ 3,6 = <b>25 m/s</b> (porque 1 km/h = 1000 m / 3600 s).",
      ],
    },
    {
      titulo: "Ejemplo resuelto y errores comunes",
      ejemplo: {
        enunciado: "Una atleta corre 1,5 km en 5 min. ¿Cuál es su velocidad en m/s?",
        pasos: [
          "<b>Convertimos al SI:</b> d = 1,5 km = 1500 m; t = 5 min = 5 × 60 = 300 s.",
          "<b>Fórmula:</b> v = d / t.",
          "<b>Reemplazo:</b> v = 1500 m / 300 s = <b>5 m/s</b>.",
        ],
      },
      lista: [
        "<b>m y M no son lo mismo:</b> m es mili (10⁻³) y M es mega (10⁶).",
        "<b>La unidad de masa del SI es el kilogramo</b>, no el gramo.",
        "<b>Los símbolos no llevan punto ni plural:</b> se escribe 5 km, no «5 kms.».",
        "<b>En notación científica a va de 1 a 9,99…:</b> 45 × 10³ se escribe 4,5 × 10⁴.",
      ],
    },
  ],
  preguntas: [
    {
      texto: "¿Cuál de estas es una magnitud fundamental del SI?",
      opciones: ["Velocidad", "Fuerza", "Masa", "Área"],
      correcta: 2,
      explicacion: "La masa es fundamental; velocidad, fuerza y área son derivadas.",
    },
    {
      texto: "La unidad de masa en el SI es el…",
      opciones: ["gramo", "kilogramo", "newton", "litro"],
      correcta: 1,
      explicacion: "El kilogramo (kg) es la unidad base de masa. El newton mide fuerza.",
    },
    {
      texto: "El prefijo «mili» (m) equivale a…",
      opciones: ["10³", "10⁻²", "10⁻⁶", "10⁻³"],
      correcta: 3,
      explicacion: "Mili = 10⁻³ = 0,001. Por ejemplo, 1 mm = 0,001 m.",
    },
    {
      texto: "0,00052 escrito en notación científica es…",
      opciones: ["5,2 × 10⁻⁴", "52 × 10⁻⁵", "5,2 × 10⁴", "0,52 × 10⁻³"],
      correcta: 0,
      explicacion: "La coma se mueve 4 lugares a la derecha y a debe estar entre 1 y 10: 5,2 × 10⁻⁴.",
    },
    {
      texto: "90 km/h equivalen a…",
      opciones: ["9 m/s", "25 m/s", "90 m/s", "324 m/s"],
      correcta: 1,
      explicacion: "90 ÷ 3,6 = 25 m/s.",
    },
  ],
  problemas: [
    {
      titulo: "Horas y minutos a segundos",
      crear: () => {
        const h = azar(1, 5);
        const m = azar(5, 55);
        const s = h * 3600 + m * 60;
        return {
          enunciado: "Un viaje en bus dura " + h + " h y " + m + " min. ¿Cuántos segundos dura?",
          respuesta: s,
          unidad: "s",
          pasos: [
            "Horas a segundos: " + h + " × 3600 = " + h * 3600 + " s.",
            "Minutos a segundos: " + m + " × 60 = " + m * 60 + " s.",
            "Total: " + h * 3600 + " + " + m * 60 + " = " + s + " s.",
          ],
        };
      },
    },
    {
      titulo: "De m/s a km/h",
      crear: () => {
        const ms = azar(2, 40);
        const kmh = redondear(ms * 3.6);
        return {
          enunciado: "Un guepardo corre a " + ms + " m/s. ¿Cuál es su velocidad en km/h?",
          respuesta: kmh,
          unidad: "km/h",
          pasos: ["Para pasar de m/s a km/h se multiplica por 3,6.", ms + " × 3,6 = " + formato(kmh) + " km/h."],
        };
      },
    },
    {
      titulo: "Notación científica",
      crear: () => {
        const k = azar(1, 9) * 10 + azar(1, 9); // dos cifras sin cero final: a = k / 10
        const n = elegir([-5, -4, -3, 3, 4, 5, 6]);
        const ceros = ["", "0", "00", "000", "0000", "00000"];
        let escrito = "";
        if (n < 0) {
          escrito = "0," + ceros[-n - 1] + k; // ejemplo: k = 36, n = −4 → 0,00036
        } else {
          escrito = k + ceros[n - 1]; // ejemplo: k = 36, n = 4 → 36000
        }
        return {
          enunciado: "Escribe " + escrito + " en notación científica (a × 10ⁿ). ¿Cuánto vale el exponente n?",
          respuesta: n,
          unidad: "",
          pasos: [
            "Movemos la coma hasta que quede un solo dígito distinto de cero a la izquierda: a = " + formato(k / 10) + ".",
            n < 0 ? "La coma se movió " + -n + " lugares a la derecha, así que n es negativo." : "La coma se movió " + n + " lugares a la izquierda, así que n es positivo.",
            escrito + " = " + formato(k / 10) + " × 10^" + n + " → n = " + n + ".",
          ],
        };
      },
    },
  ],
};

/* -------------------------------------------------------------------
   TEMA 3: MRU
   ------------------------------------------------------------------- */
const temaMRU = {
    id: "mru",
    titulo: "MRU",
    subtitulo: "Movimiento rectilíneo uniforme",
    c: "#2f7a5a",
    c2: "#46977a",
    icono: '<svg viewBox="0 0 64 64"><circle cx="14" cy="26" r="5"/><circle cx="32" cy="26" r="5"/><circle cx="50" cy="26" r="5"/><path d="M8 46H52"/><polygon class="relleno" points="58,46 49,41 49,51"/></svg>',
    formulas: [
      ["Velocidad", "v = d / t", "m/s"],
      ["Distancia", "d = v · t", "m"],
      ["Tiempo", "t = d / v", "s"],
      ["Tiempo de encuentro", "t = d / (v₁ + v₂)", "s"],
      ["Tiempo de alcance", "t = d / (v₁ − v₂)", "s"],
    ],
    paginas: [
      {
        titulo: "¿Qué es el MRU?",
        parrafos: [
          "Un cuerpo tiene <b>movimiento rectilíneo uniforme (MRU)</b> cuando se mueve en <b>línea recta</b> y con <b>velocidad constante</b>: no acelera, no frena y no cambia de dirección.",
          "Por eso recorre <b>distancias iguales en tiempos iguales</b>. Si un auto avanza 20 m en el primer segundo, avanzará 20 m en cada segundo siguiente.",
        ],
        figura: {
          src: "img/mru-recorrido.svg",
          alt: "Un auto avanza 20 metros en cada segundo",
          pie: "En cada segundo el auto avanza la misma distancia: 20 m.",
        },
      },
      {
        titulo: "Conceptos clave",
        lista: [
          "<b>Posición (x):</b> dónde está el cuerpo respecto a un punto de referencia.",
          "<b>Distancia (d):</b> longitud del camino recorrido. Se mide en metros (m).",
          "<b>Tiempo (t):</b> duración del movimiento. Se mide en segundos (s).",
          "" + glosa("Rapidez:", "Rapidez") + " qué tan rápido se mueve (solo el número y su unidad).",
          "" + glosa("Velocidad (v):", "Velocidad") + " rapidez <b>con dirección y sentido</b>; es un vector. En el MRU su valor no cambia.",
          "" + glosa("Aceleración (a):", "Aceleración") + " en el MRU es <b>cero</b>, porque la velocidad no cambia.",
        ],
        parrafos: ["La unidad de velocidad en el Sistema Internacional es el <b>metro por segundo (m/s)</b>."],
      },
      {
        titulo: "Fórmulas del MRU",
        parrafos: ["Todas salen de una sola fórmula. Despeja la que necesites:"],
        formula: "v = d / t",
        tabla: {
          encabezados: ["Quiero hallar", "Fórmula", "Unidad (SI)"],
          filas: [
            ["Velocidad", "v = d / t", "m/s"],
            ["Distancia", "d = v · t", "m"],
            ["Tiempo", "t = d / v", "s"],
          ],
        },
        lista: [
          "Para pasar de <b>km/h a m/s</b> se divide entre 3,6 (porque 1 km/h = 1000 m / 3600 s).",
          "Para pasar de <b>m/s a km/h</b> se multiplica por 3,6.",
          "Ejemplo: 72 km/h ÷ 3,6 = <b>20 m/s</b>.",
        ],
      },
      {
        titulo: "Gráficas del MRU",
        figura: {
          src: "img/mru-graficas.svg",
          alt: "Gráfica posición-tiempo recta y gráfica velocidad-tiempo horizontal",
          pie: "Izquierda: posición–tiempo. Derecha: velocidad–tiempo.",
        },
        lista: [
          "<b>Posición–tiempo (x–t):</b> es una recta inclinada. Su <b>pendiente</b> es la velocidad: más inclinada = más rápido.",
          "<b>Velocidad–tiempo (v–t):</b> es una recta horizontal, porque v no cambia.",
          "El <b>área bajo la recta v–t</b> (un rectángulo: base t × altura v) es la distancia recorrida.",
        ],
      },
      {
        titulo: "Ejemplo resuelto",
        ejemplo: {
          enunciado: "Un bus interprovincial recorre 180 km en 2,5 h a velocidad constante. ¿Cuál es su velocidad en km/h y en m/s?",
          pasos: [
            "<b>Datos:</b> d = 180 km; t = 2,5 h.",
            "<b>Fórmula:</b> v = d / t.",
            "<b>Reemplazo:</b> v = 180 km / 2,5 h = <b>72 km/h</b>.",
            "<b>Conversión:</b> 72 ÷ 3,6 = <b>20 m/s</b>.",
            "<b>Respuesta:</b> el bus va a 72 km/h, que es lo mismo que 20 m/s.",
          ],
        },
      },
      {
        titulo: "Encuentro y alcance",
        ejemplo: {
          enunciado: "Dos ciclistas están separados 300 m y salen al mismo tiempo, uno hacia el otro, a 6 m/s y 4 m/s. ¿En cuánto tiempo se encuentran?",
          pasos: [
            "Como se acercan, cada segundo la distancia entre ellos baja 6 + 4 = 10 m.",
            "t = d / (v₁ + v₂) = 300 / 10 = <b>30 s</b>.",
          ],
        },
        parrafos: [
          "<b>Encuentro</b> (van uno hacia el otro): las velocidades se <b>suman</b>. <b>Alcance</b> (van en el mismo sentido y v₁ &gt; v₂): se <b>restan</b>.",
        ],
        formula: "t enc = d / (v₁ + v₂) &emsp;&emsp; t alc = d / (v₁ − v₂)",
        lista: [
          "Un perro a 8 m/s persigue a un gato a 6 m/s que le lleva 20 m de ventaja: lo alcanza en t = 20 / (8 − 6) = <b>10 s</b>.",
        ],
      },
      {
        titulo: "Errores comunes",
        lista: [
          "<b>Mezclar unidades:</b> no dividas kilómetros entre segundos. Primero pasa todo a las mismas unidades.",
          "<b>Pensar que hay aceleración:</b> en el MRU la aceleración siempre es 0.",
          "<b>Confundir rapidez con velocidad:</b> la velocidad también indica hacia dónde va el cuerpo.",
          "<b>Sumar velocidades en el alcance:</b> si van en el mismo sentido, se <b>restan</b> (v₁ − v₂).",
        ],
      },
    ],

    preguntas: [
      {
        texto: "En el MRU, la velocidad del cuerpo…",
        opciones: ["Aumenta con el tiempo", "Se mantiene constante", "Disminuye con el tiempo", "Siempre es cero"],
        correcta: 1,
        explicacion: "En el MRU la velocidad no cambia: es constante.",
      },
      {
        texto: "¿Cuánto vale la aceleración en un MRU?",
        opciones: ["9,81 m/s²", "Depende de la velocidad", "0 m/s²", "1 m/s²"],
        correcta: 2,
        explicacion: "Si la velocidad no cambia, la aceleración es cero.",
      },
      {
        texto: "36 km/h equivalen a…",
        opciones: ["10 m/s", "36 m/s", "3,6 m/s", "100 m/s"],
        correcta: 0,
        explicacion: "36 ÷ 3,6 = 10 m/s.",
      },
      {
        texto: "La gráfica posición–tiempo de un MRU es…",
        opciones: ["Una parábola", "Una recta horizontal", "Una curva que sube cada vez más", "Una recta inclinada"],
        correcta: 3,
        explicacion: "La posición cambia lo mismo cada segundo, así que la gráfica es una recta inclinada; su pendiente es la velocidad.",
      },
      {
        texto: "Un ciclista va a 5 m/s durante 60 s. ¿Qué distancia recorre?",
        opciones: ["12 m", "65 m", "300 m", "3000 m"],
        correcta: 2,
        explicacion: "d = v · t = 5 m/s · 60 s = 300 m.",
      },
    ],

    /* Cada problema tiene una función "crear" que inventa números nuevos
       y devuelve el enunciado, la respuesta correcta y los pasos. */
    problemas: [
      {
        titulo: "Hallar la velocidad",
        crear: () => {
          const v = azar(2, 30);
          const t = azar(2, 20);
          const d = v * t;
          return {
            enunciado: "Una corredora recorre " + d + " m en " + t + " s con velocidad constante. ¿Cuál es su velocidad?",
            respuesta: v,
            unidad: "m/s",
            pasos: ["Datos: d = " + d + " m; t = " + t + " s.", "Fórmula: v = d / t.", "v = " + d + " / " + t + " = " + v + " m/s."],
          };
        },
      },
      {
        titulo: "Convertir y hallar la distancia",
        crear: () => {
          const kmh = elegir([18, 36, 54, 72, 90, 108]);
          const ms = kmh / 3.6;
          const t = azar(5, 60);
          const d = redondear(ms * t);
          return {
            enunciado: "Un auto viaja a " + kmh + " km/h durante " + t + " s. ¿Qué distancia recorre, en metros?",
            respuesta: d,
            unidad: "m",
            pasos: [
              "Primero pasamos la velocidad a m/s: " + kmh + " ÷ 3,6 = " + redondear(ms) + " m/s.",
              "Fórmula: d = v · t.",
              "d = " + redondear(ms) + " · " + t + " = " + d + " m.",
            ],
          };
        },
      },
      {
        titulo: "Tiempo de encuentro",
        crear: () => {
          const v1 = elegir([40, 50, 60, 70, 80]);
          const v2 = elegir([30, 40, 50, 60]);
          const t = azar(1, 5);
          const d = (v1 + v2) * t;
          return {
            enunciado: "Dos autos están separados " + d + " km y salen al mismo tiempo, uno hacia el otro, a " + v1 + " km/h y " + v2 + " km/h. ¿En cuántas horas se encuentran?",
            respuesta: t,
            unidad: "h",
            pasos: [
              "Como se acercan, sus velocidades se suman: " + v1 + " + " + v2 + " = " + (v1 + v2) + " km/h.",
              "Fórmula: t = d / (v₁ + v₂).",
              "t = " + d + " / " + (v1 + v2) + " = " + t + " h.",
            ],
          };
        },
      },
    ],
};

/* -------------------------------------------------------------------
   TEMA 2: VECTORES
   ------------------------------------------------------------------- */
const temaVectores = {
  id: "vectores",
  titulo: "Vectores",
  subtitulo: "Módulo, dirección y sentido",
  c: "#6a4a94",
  c2: "#8a6cb4",
  icono: '<svg viewBox="0 0 64 64"><path d="M12 52L50 14"/><polygon class="relleno" points="52,12 41,15 49,23"/><path d="M12 52H50V14" stroke-dasharray="3 5" opacity=".7"/></svg>',
  formulas: [
    ["Resultante (mismo sentido)", "R = A + B", "según la magnitud"],
    ["Resultante (sentidos opuestos)", "R = A − B", "según la magnitud"],
    ["Resultante (perpendiculares)", "R = √(A² + B²)", "según la magnitud"],
    ["Componente x", "Rx = R · cos θ", "según la magnitud"],
    ["Componente y", "Ry = R · sen θ", "según la magnitud"],
  ],
  paginas: [
    {
      titulo: "Escalares y vectores",
      parrafos: [
        "Algunas magnitudes quedan claras solo con un número y su unidad: «la clase dura 90 min». Son " + glosa("magnitudes escalares", "Escalar") + ".",
        "Otras necesitan además saber <b>hacia dónde</b>: no basta decir «camina 5 km», hay que decir «5 km hacia el norte». Son " + glosa("magnitudes vectoriales", "Vector") + " y se representan con una flecha llamada <b>vector</b>.",
      ],
      tabla: {
        encabezados: ["Escalares", "Vectoriales"],
        filas: [
          ["Masa (kg)", "Desplazamiento (m)"],
          ["Tiempo (s)", "Velocidad (m/s)"],
          ["Temperatura (K)", "Aceleración (m/s²)"],
          ["Distancia (m)", "Fuerza (N)"],
          ["Rapidez (m/s)", "Peso (N)"],
        ],
      },
    },
    {
      titulo: "Partes de un vector",
      figura: {
        src: "img/vector-partes.svg",
        alt: "Un vector con su origen, su módulo, el ángulo de dirección y su sentido",
        pie: "Un vector es una flecha: su largo, su inclinación y su punta tienen significado.",
      },
      lista: [
        "<b>Origen:</b> el punto donde empieza la flecha (donde actúa).",
        "<b>Módulo:</b> el tamaño o valor del vector, con su unidad. Ej.: 30 N.",
        "<b>Dirección:</b> la recta sobre la que está; se indica con un ángulo θ.",
        "<b>Sentido:</b> hacia dónde apunta la flecha, sobre esa recta.",
      ],
    },
    {
      titulo: "Suma en la misma dirección",
      parrafos: [
        "Sumar vectores no siempre es sumar sus módulos: depende de cómo estén orientados. El resultado se llama " + glosa("resultante (R)", "Resultante") + ".",
        "<b>Mismo sentido:</b> se suman los módulos. Dos personas empujan un auto hacia adelante con 200 N y 150 N:",
      ],
      formula: "R = 200 N + 150 N = 350 N",
      lista: [
        "<b>Sentidos opuestos:</b> se restan y R apunta hacia el vector mayor. En un «jalar la soga» con 300 N y 250 N: R = 300 − 250 = <b>50 N</b> hacia el equipo de 300 N.",
        "Si las dos fuerzas opuestas son iguales, <b>R = 0</b> y la soga no se mueve.",
      ],
    },
    {
      titulo: "Vectores perpendiculares",
      parrafos: [
        "Si dos vectores forman <b>90°</b>, la resultante es la hipotenusa de un triángulo rectángulo. Se usa el <b>teorema de Pitágoras</b>:",
      ],
      formula: "R = √(A² + B²)",
      figura: {
        src: "img/vectores-suma.svg",
        alt: "Vectores de 4 y 3 unidades, perpendiculares, con resultante 5",
        pie: "4 y 3 forman 90°: la resultante mide 5, no 7.",
      },
      lista: [
        "Tríos que conviene recordar: <b>3-4-5</b>, <b>6-8-10</b>, <b>5-12-13</b> y <b>8-15-17</b>.",
      ],
    },
    {
      titulo: "Descomposición de un vector",
      parrafos: [
        "Todo vector inclinado se puede cambiar por dos vectores perpendiculares: uno en el eje x y otro en el eje y. Se llaman " + glosa("componentes", "Componentes") + ".",
      ],
      formula: "Rx = R · cos θ &emsp;&emsp; Ry = R · sen θ",
      tabla: {
        encabezados: ["Ángulo θ", "sen θ", "cos θ"],
        filas: [
          ["30°", "0,5", "≈ 0,87"],
          ["37°", "≈ 0,6", "≈ 0,8"],
          ["45°", "≈ 0,71", "≈ 0,71"],
          ["53°", "≈ 0,8", "≈ 0,6"],
          ["60°", "≈ 0,87", "0,5"],
        ],
      },
      lista: ["θ se mide desde el eje x. Los ángulos de <b>37° y 53°</b> salen del triángulo 3-4-5."],
    },
    {
      titulo: "Ejemplos resueltos",
      ejemplo: {
        enunciado: "Un dron vuela 40 m al este y luego 30 m al norte. ¿Cuál es su desplazamiento total?",
        pasos: [
          "Los dos tramos forman 90°: usamos Pitágoras.",
          "R = √(40² + 30²) = √(1600 + 900) = √2500.",
          "<b>R = 50 m</b>, aunque recorrió 70 m de distancia.",
        ],
      },
      parrafos: [
        "<b>Descomponer:</b> una fuerza de 50 N forma 37° con el piso. Fx = 50 · 0,8 = <b>40 N</b> (empuja hacia adelante) y Fy = 50 · 0,6 = <b>30 N</b> (levanta).",
      ],
    },
    {
      titulo: "Errores comunes",
      lista: [
        "<b>Sumar siempre los módulos:</b> solo se suman si tienen el mismo sentido. Si son perpendiculares, usa Pitágoras.",
        "" + glosa("Confundir distancia con desplazamiento:", "Desplazamiento") + " la distancia es todo el camino; el desplazamiento es la flecha del inicio al final.",
        "<b>Cambiar seno por coseno:</b> si θ se mide desde el eje x, el coseno va con x y el seno con y.",
        "<b>Olvidar el sentido:</b> al restar, di hacia dónde apunta la resultante.",
      ],
    },
  ],
  preguntas: [
    {
      texto: "¿Cuál de estas es una magnitud vectorial?",
      opciones: ["Masa", "Tiempo", "Velocidad", "Temperatura"],
      correcta: 2,
      explicacion: "La velocidad necesita dirección y sentido; las otras son escalares.",
    },
    {
      texto: "Dos fuerzas de 6 N y 8 N actúan en el mismo sentido. La resultante es…",
      opciones: ["14 N", "2 N", "10 N", "48 N"],
      correcta: 0,
      explicacion: "Mismo sentido: se suman. 6 + 8 = 14 N.",
    },
    {
      texto: "Las mismas fuerzas de 6 N y 8 N, pero formando 90°, dan una resultante de…",
      opciones: ["14 N", "2 N", "48 N", "10 N"],
      correcta: 3,
      explicacion: "R = √(6² + 8²) = √100 = 10 N.",
    },
    {
      texto: "El módulo de un vector indica…",
      opciones: ["Hacia dónde apunta", "Su tamaño o valor", "El ángulo con el eje x", "Dónde empieza"],
      correcta: 1,
      explicacion: "El módulo es el valor del vector (su largo), con su unidad.",
    },
    {
      texto: "Un vector de 10 N forma 37° con el eje x. Su componente x mide… (cos 37° ≈ 0,8)",
      opciones: ["6 N", "3,7 N", "8 N", "10 N"],
      correcta: 2,
      explicacion: "Rx = R · cos θ = 10 · 0,8 = 8 N.",
    },
  ],
  problemas: [
    {
      titulo: "Fuerzas en la misma recta",
      crear: () => {
        const a = azar(10, 60);
        const b = azar(5, 50);
        const opuestas = azar(0, 1) === 1;
        let r = a + b;
        let pasos = ["Mismo sentido: los módulos se suman.", "R = " + a + " + " + b + " = " + r + " N."];
        if (opuestas) {
          r = Math.abs(a - b);
          pasos = ["Sentidos opuestos: se restan (el mayor menos el menor).", "R = " + Math.max(a, b) + " − " + Math.min(a, b) + " = " + r + " N."];
        }
        return {
          enunciado: "Sobre una caja actúan dos fuerzas de " + a + " N y " + b + " N " + (opuestas ? "en sentidos opuestos" : "en el mismo sentido") + ". ¿Cuál es el módulo de la resultante?",
          respuesta: r,
          unidad: "N",
          pasos: pasos,
        };
      },
    },
    {
      titulo: "Vectores perpendiculares",
      crear: () => {
        const [x, y, z] = elegir([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]);
        const k = azar(1, 4);
        const a = x * k;
        const b = y * k;
        const r = z * k;
        return {
          enunciado: "Una persona camina " + a + " m hacia el este y luego " + b + " m hacia el norte. ¿Cuál es el módulo de su desplazamiento?",
          respuesta: r,
          unidad: "m",
          pasos: [
            "Este y norte forman 90°: usamos R = √(A² + B²).",
            "R = √(" + a + "² + " + b + "²) = √(" + a * a + " + " + b * b + ") = √" + (a * a + b * b) + ".",
            "R = " + r + " m.",
          ],
        };
      },
    },
    {
      titulo: "Componente horizontal",
      crear: () => {
        const r = azar(2, 20) * 5;
        const angulo = elegir([37, 53]);
        const coseno = angulo === 37 ? 0.8 : 0.6;
        const rx = redondear(r * coseno);
        return {
          enunciado: "Un niño jala su carrito con una fuerza de " + r + " N que forma " + angulo + "° con el piso. ¿Cuánto vale la componente horizontal? (cos 37° = 0,8; cos 53° = 0,6)",
          respuesta: rx,
          unidad: "N",
          pasos: [
            "Fórmula: Rx = R · cos θ.",
            "Rx = " + r + " · cos " + angulo + "° = " + r + " · " + formato(coseno) + ".",
            "Rx = " + formato(rx) + " N.",
          ],
        };
      },
    },
  ],
};

/* -------------------------------------------------------------------
   TEMA 4: MRUA
   ------------------------------------------------------------------- */
const temaMRUA = {
  id: "mrua",
  titulo: "MRUA",
  subtitulo: "Aceleración constante",
  c: "#b87a34",
  c2: "#d0974f",
  icono: '<svg viewBox="0 0 64 64"><path d="M10 10V54H58" opacity=".7"/><path d="M12 52C30 50 44 40 54 12"/><polygon class="relleno" points="55,8 49,18 58,16"/></svg>',
  formulas: [
    ["Aceleración", "a = (v − v₀) / t", "m/s²"],
    ["Velocidad final", "v = v₀ + a · t", "m/s"],
    ["Distancia", "d = v₀ · t + ½ · a · t²", "m"],
    ["Sin tiempo", "v² = v₀² + 2 · a · d", "m²/s²"],
    ["Con velocidad media", "d = (v₀ + v) / 2 · t", "m"],
  ],
  paginas: [
    {
      titulo: "¿Qué es el MRUA?",
      parrafos: [
        "En el <b>movimiento rectilíneo uniformemente acelerado (MRUA)</b> el cuerpo va en <b>línea recta</b> y su velocidad cambia <b>lo mismo en cada segundo</b>.",
        "Ejemplo: una moto parte del semáforo y cada segundo gana 3 m/s. Su velocidad es 0, 3, 6, 9, 12 m/s… La velocidad cambia, pero la <b>aceleración es constante</b>: 3 m/s².",
      ],
      tabla: {
        encabezados: ["Tiempo (s)", "0", "1", "2", "3", "4"],
        filas: [["Velocidad (m/s)", "0", "3", "6", "9", "12"]],
      },
    },
    {
      titulo: "La aceleración",
      parrafos: [
        "La " + glosa("aceleración (a)", "Aceleración") + " dice cuánto cambia la velocidad en cada segundo. Su unidad es el <b>m/s²</b> (metros por segundo, cada segundo).",
      ],
      formula: "a = (v − v₀) / t",
      lista: [
        "<b>v₀</b>: velocidad inicial. <b>v</b>: velocidad final. <b>t</b>: tiempo.",
        "<b>Movimiento acelerado:</b> la velocidad aumenta; a tiene el mismo sentido que v.",
        "<b>Movimiento desacelerado (frenado):</b> la velocidad disminuye; a es <b>negativa</b> (opuesta a v).",
        "«Parte del reposo» quiere decir <b>v₀ = 0</b>. «Se detiene» quiere decir <b>v = 0</b>.",
      ],
    },
    {
      titulo: "Fórmulas del MRUA",
      parrafos: ["Elige la fórmula que <b>no tenga</b> el dato que no te dan:"],
      tabla: {
        encabezados: ["Fórmula", "No usa"],
        filas: [
          ["v = v₀ + a · t", "la distancia d"],
          ["d = v₀ · t + ½ · a · t²", "la velocidad final v"],
          ["v² = v₀² + 2 · a · d", "el tiempo t"],
          ["d = (v₀ + v) / 2 · t", "la aceleración a"],
        ],
      },
      lista: [
        "Usa siempre unidades del SI: metros, segundos, m/s y m/s².",
        "Si el cuerpo frena, reemplaza a con signo negativo.",
      ],
    },
    {
      titulo: "Gráficas del MRUA",
      figura: {
        src: "img/mrua-graficas.svg",
        alt: "Gráfica velocidad-tiempo recta inclinada y gráfica posición-tiempo curva",
        pie: "Izquierda: velocidad–tiempo. Derecha: posición–tiempo.",
      },
      lista: [
        "<b>Velocidad–tiempo (v–t):</b> es una recta inclinada. Su <b>pendiente</b> es la aceleración.",
        "<b>Posición–tiempo (x–t):</b> es una curva (parábola), porque cada segundo recorre más que el anterior.",
        "El <b>área bajo la recta v–t</b> es la distancia recorrida.",
      ],
    },
    {
      titulo: "Ejemplo: un auto que acelera",
      ejemplo: {
        enunciado: "Un auto parte del reposo y acelera a 2 m/s² durante 5 s. ¿Qué velocidad alcanza y qué distancia recorre?",
        pasos: [
          "<b>Datos:</b> v₀ = 0; a = 2 m/s²; t = 5 s.",
          "<b>Velocidad:</b> v = v₀ + a · t = 0 + 2 · 5 = <b>10 m/s</b>.",
          "<b>Distancia:</b> d = v₀ · t + ½ · a · t² = 0 + ½ · 2 · 5² = <b>25 m</b>.",
          "<b>Comprobación:</b> d = (v₀ + v) / 2 · t = (0 + 10) / 2 · 5 = 25 m. ✔",
        ],
      },
    },
    {
      titulo: "Ejemplo: un auto que frena",
      ejemplo: {
        enunciado: "Un auto va a 20 m/s y frena con una aceleración de −4 m/s² hasta detenerse. ¿Cuánto tarda y qué distancia recorre?",
        pasos: [
          "<b>Datos:</b> v₀ = 20 m/s; v = 0 (se detiene); a = −4 m/s².",
          "<b>Tiempo:</b> 0 = 20 + (−4) · t → t = 20 / 4 = <b>5 s</b>.",
          "<b>Distancia:</b> 0² = 20² + 2 · (−4) · d → 8 · d = 400 → <b>d = 50 m</b>.",
        ],
      },
      parrafos: [
        "Por eso se pide mantener distancia con el auto de adelante: a más velocidad, la distancia de frenado crece <b>mucho más</b> (depende de v²).",
      ],
    },
    {
      titulo: "Errores comunes",
      lista: [
        "<b>Olvidar el signo al frenar:</b> si la velocidad disminuye, a es negativa.",
        "<b>Elevar mal al cuadrado:</b> en ½ · a · t², solo el tiempo va al cuadrado.",
        "<b>Usar fórmulas de MRU:</b> d = v · t solo sirve si la velocidad no cambia.",
        "<b>No leer las pistas:</b> «parte del reposo» → v₀ = 0; «se detiene» → v = 0.",
        "<b>Mezclar unidades:</b> pasa km/h a m/s antes de usar a en m/s².",
      ],
    },
  ],
  preguntas: [
    {
      texto: "En el MRUA, la aceleración…",
      opciones: ["Es cero", "Cambia cada segundo", "Es constante", "Siempre es 9,81 m/s²"],
      correcta: 2,
      explicacion: "En el MRUA la velocidad cambia, pero siempre lo mismo cada segundo: la aceleración es constante.",
    },
    {
      texto: "Un auto pasa de 0 a 20 m/s en 4 s. Su aceleración es…",
      opciones: ["5 m/s²", "80 m/s²", "0,2 m/s²", "24 m/s²"],
      correcta: 0,
      explicacion: "a = (v − v₀) / t = (20 − 0) / 4 = 5 m/s².",
    },
    {
      texto: "Si un problema dice que el móvil «parte del reposo», significa que…",
      opciones: ["a = 0", "v = 0 al final", "d = 0", "v₀ = 0"],
      correcta: 3,
      explicacion: "Parte del reposo: su velocidad inicial es cero.",
    },
    {
      texto: "La gráfica velocidad–tiempo de un MRUA es…",
      opciones: ["Una recta horizontal", "Una recta inclinada", "Una parábola", "Un punto"],
      correcta: 1,
      explicacion: "La velocidad cambia lo mismo cada segundo: es una recta inclinada cuya pendiente es la aceleración.",
    },
    {
      texto: "Cuando un auto frena, su aceleración…",
      opciones: ["Tiene sentido opuesto a la velocidad (es negativa)", "Es cero", "Tiene el mismo sentido que la velocidad", "Aumenta la velocidad"],
      correcta: 0,
      explicacion: "Al frenar la velocidad disminuye, así que la aceleración apunta al revés del movimiento.",
    },
  ],
  problemas: [
    {
      titulo: "Velocidad final",
      crear: () => {
        const v0 = azar(0, 10);
        const a = azar(1, 5);
        const t = azar(2, 10);
        const v = v0 + a * t;
        return {
          enunciado: "Una moto va a " + v0 + " m/s y acelera a " + a + " m/s² durante " + t + " s. ¿Qué velocidad alcanza?",
          respuesta: v,
          unidad: "m/s",
          pasos: ["Fórmula: v = v₀ + a · t.", "v = " + v0 + " + " + a + " · " + t + " = " + v0 + " + " + a * t + ".", "v = " + v + " m/s."],
        };
      },
    },
    {
      titulo: "Distancia recorrida",
      crear: () => {
        const v0 = azar(0, 10);
        const a = elegir([2, 4, 6]);
        const t = azar(2, 8);
        const d = v0 * t + (a * t * t) / 2;
        return {
          enunciado: "Un ciclista va a " + v0 + " m/s y acelera a " + a + " m/s² durante " + t + " s. ¿Qué distancia recorre en ese tiempo?",
          respuesta: d,
          unidad: "m",
          pasos: [
            "Fórmula: d = v₀ · t + ½ · a · t².",
            "d = " + v0 + " · " + t + " + ½ · " + a + " · " + t + "² = " + v0 * t + " + " + (a * t * t) / 2 + ".",
            "d = " + d + " m.",
          ],
        };
      },
    },
    {
      titulo: "Distancia de frenado",
      crear: () => {
        const a = elegir([2, 4, 5]);
        const k = azar(2, 6);
        const v0 = a * k;
        const d = (v0 * v0) / (2 * a);
        return {
          enunciado: "Un auto va a " + v0 + " m/s y frena con una aceleración de −" + a + " m/s² hasta detenerse. ¿Qué distancia recorre mientras frena?",
          respuesta: d,
          unidad: "m",
          pasos: [
            "Se detiene → v = 0. Fórmula sin tiempo: v² = v₀² + 2 · a · d.",
            "0 = " + v0 + "² + 2 · (−" + a + ") · d → " + 2 * a + " · d = " + v0 * v0 + ".",
            "d = " + v0 * v0 + " / " + 2 * a + " = " + formato(d) + " m.",
          ],
        };
      },
    },
  ],
};

/* -------------------------------------------------------------------
   TEMA 5: CAÍDA LIBRE
   ------------------------------------------------------------------- */
const temaCaida = {
  id: "caida",
  titulo: "Caída libre",
  subtitulo: "La gravedad en acción",
  c: "#2b8290",
  c2: "#42a0ad",
  icono: '<svg viewBox="0 0 64 64"><circle cx="32" cy="15" r="7"/><path d="M32 28V50"/><polygon class="relleno" points="32,56 26,46 38,46"/><path d="M14 58H50" opacity=".7"/></svg>',
  formulas: [
    ["Velocidad (desde el reposo)", "v = g · t", "m/s"],
    ["Altura recorrida", "h = ½ · g · t²", "m"],
    ["Sin tiempo", "v² = 2 · g · h", "m²/s²"],
    ["Tiempo de subida", "t = v₀ / g", "s"],
    ["Altura máxima", "h = v₀² / (2 · g)", "m"],
    ["Gravedad", "g = 9,81 m/s² (≈ 10)", "m/s²"],
  ],
  paginas: [
    {
      titulo: "¿Qué es la caída libre?",
      parrafos: [
        "Un cuerpo está en " + glosa("caída libre", "Caída libre") + " cuando se mueve <b>solo por la gravedad</b>, sin que el aire lo frene de forma importante: una piedra que se suelta, una pelota lanzada hacia arriba.",
        "Es un <b>MRUA vertical</b>: la aceleración es constante y se llama " + glosa("aceleración de la gravedad (g)", "Gravedad (g)") + ". Siempre apunta <b>hacia abajo</b>, hacia el centro de la Tierra.",
        "Sin aire, <b>todos los cuerpos caen igual</b>, sin importar su masa. Galileo lo propuso hace 400 años, y en 1971 el astronauta David Scott lo comprobó en la Luna soltando un martillo y una pluma: llegaron juntos al suelo.",
      ],
    },
    {
      titulo: "La aceleración de la gravedad",
      formula: "g = 9,81 m/s²",
      parrafos: [
        "Al caer, la velocidad aumenta unos <b>9,8 m/s cada segundo</b>. En los problemas se suele redondear a <b>g = 10 m/s²</b> (el enunciado lo indica).",
      ],
      figura: {
        src: "img/caida-libre.svg",
        alt: "Una pelota soltada: cada segundo recorre más distancia que el anterior",
        pie: "Con g = 10 m/s²: v sube de 10 en 10; la distancia crece cada vez más.",
      },
    },
    {
      titulo: "Fórmulas (cuerpo que se suelta)",
      parrafos: ["Si el cuerpo <b>se suelta</b> (v₀ = 0), las fórmulas del MRUA se hacen más cortas. Usamos h para la altura que cae:"],
      tabla: {
        encabezados: ["Quiero hallar", "Fórmula", "No usa"],
        filas: [
          ["Velocidad", "v = g · t", "la altura h"],
          ["Altura que cae", "h = ½ · g · t²", "la velocidad v"],
          ["Velocidad o altura", "v² = 2 · g · h", "el tiempo t"],
        ],
      },
      lista: [
        "Con g = 10 m/s²: <b>h = 5 · t²</b>. En 1 s cae 5 m; en 2 s, 20 m; en 3 s, 45 m.",
        "Si se <b>lanza hacia abajo</b> con v₀, se usan las fórmulas completas del MRUA con a = g.",
      ],
    },
    {
      titulo: "Lanzamiento hacia arriba",
      parrafos: [
        "Si lanzas una pelota hacia arriba con velocidad v₀, la gravedad la va <b>frenando</b>: pierde unos 10 m/s cada segundo hasta que se detiene en la <b>altura máxima</b> y empieza a bajar.",
      ],
      formula: "t subida = v₀ / g &emsp;&emsp; h máx = v₀² / (2 · g)",
      lista: [
        "En la altura máxima la velocidad es <b>0</b>, pero la aceleración <b>sigue siendo g</b>.",
        "Sin aire, tarda <b>lo mismo en subir que en bajar</b>: tiempo total = 2 · v₀ / g.",
        "Vuelve a la mano con la <b>misma rapidez</b> con la que salió, pero hacia abajo.",
      ],
    },
    {
      titulo: "Ejemplo: una piedra desde un puente",
      ejemplo: {
        enunciado: "Desde un puente se suelta una piedra que tarda 3 s en llegar al río. ¿Con qué velocidad llega y qué altura tiene el puente? (g = 10 m/s²)",
        pasos: [
          "<b>Datos:</b> se suelta → v₀ = 0; t = 3 s; g = 10 m/s².",
          "<b>Velocidad:</b> v = g · t = 10 · 3 = <b>30 m/s</b>.",
          "<b>Altura:</b> h = ½ · g · t² = ½ · 10 · 3² = 5 · 9 = <b>45 m</b>.",
          "<b>Comprobación:</b> v² = 2 · g · h → 30² = 900 = 2 · 10 · 45. ✔",
        ],
      },
    },
    {
      titulo: "Ejemplo: una pelota hacia arriba",
      ejemplo: {
        enunciado: "Lanzas una pelota hacia arriba a 20 m/s. ¿Cuánto tarda en subir, qué altura máxima alcanza y en cuánto tiempo vuelve a tu mano? (g = 10 m/s²)",
        pasos: [
          "<b>Tiempo de subida:</b> t = v₀ / g = 20 / 10 = <b>2 s</b>.",
          "<b>Altura máxima:</b> h = v₀² / (2 · g) = 400 / 20 = <b>20 m</b>.",
          "<b>Tiempo total:</b> sube 2 s y baja 2 s → <b>4 s</b>.",
        ],
      },
      parrafos: ["Ojo: el resultado no depende de la masa de la pelota."],
    },
    {
      titulo: "Errores comunes",
      lista: [
        "<b>Creer que lo pesado cae más rápido:</b> sin aire, todos caen con la misma aceleración g.",
        "<b>Decir que en la altura máxima a = 0:</b> lo que vale cero es la velocidad; g sigue actuando.",
        "<b>Olvidar que «se suelta» es v₀ = 0:</b> soltar no es lanzar.",
        "<b>Elevar mal:</b> en h = ½ · g · t², solo el tiempo va al cuadrado.",
        "<b>Usar g = 10 sin aviso:</b> si el problema no lo dice, usa 9,81 m/s².",
      ],
    },
  ],
  preguntas: [
    {
      texto: "Sin aire, se sueltan desde la misma altura una pelota de fútbol y una canica. ¿Qué pasa?",
      opciones: ["Cae primero la pelota", "Cae primero la canica", "Llegan al mismo tiempo", "Depende del color"],
      correcta: 2,
      explicacion: "Sin aire, todos los cuerpos caen con la misma aceleración g, sin importar su masa.",
    },
    {
      texto: "¿Cuánto vale la aceleración de la gravedad en la Tierra?",
      opciones: ["9,81 m/s²", "1,62 m/s²", "0 m/s²", "100 m/s²"],
      correcta: 0,
      explicacion: "g ≈ 9,81 m/s² (en problemas se redondea a 10 m/s²). 1,62 m/s² es la gravedad de la Luna.",
    },
    {
      texto: "En la altura máxima de una pelota lanzada hacia arriba, su velocidad es…",
      opciones: ["Máxima", "Igual a g", "Igual a v₀", "Cero"],
      correcta: 3,
      explicacion: "En el punto más alto la pelota se detiene un instante: v = 0. La aceleración sigue siendo g.",
    },
    {
      texto: "Se suelta una piedra. Después de 2 s, su velocidad es… (g = 10 m/s²)",
      opciones: ["10 m/s", "20 m/s", "40 m/s", "5 m/s"],
      correcta: 1,
      explicacion: "v = g · t = 10 · 2 = 20 m/s.",
    },
    {
      texto: "La caída libre es un caso de…",
      opciones: ["MRUA", "MRU", "Movimiento sin aceleración", "Reposo"],
      correcta: 0,
      explicacion: "Es un movimiento en línea recta (vertical) con aceleración constante g: un MRUA.",
    },
  ],
  problemas: [
    {
      titulo: "Velocidad al caer",
      crear: () => {
        const t = azar(1, 8);
        const v = 10 * t;
        return {
          enunciado: "Se suelta una maceta desde una azotea y cae durante " + t + " s. ¿Qué velocidad tiene al llegar al suelo? (g = 10 m/s²)",
          respuesta: v,
          unidad: "m/s",
          pasos: ["Se suelta → v₀ = 0. Fórmula: v = g · t.", "v = 10 · " + t + " = " + v + " m/s."],
        };
      },
    },
    {
      titulo: "Altura de un edificio",
      crear: () => {
        const t = azar(1, 6);
        const h = 5 * t * t;
        return {
          enunciado: "Una moneda se suelta desde lo alto de un edificio y tarda " + t + " s en llegar al piso. ¿Cuál es la altura del edificio? (g = 10 m/s²)",
          respuesta: h,
          unidad: "m",
          pasos: ["Fórmula: h = ½ · g · t².", "h = ½ · 10 · " + t + "² = 5 · " + t * t + ".", "h = " + h + " m."],
        };
      },
    },
    {
      titulo: "Altura máxima",
      crear: () => {
        const k = azar(1, 5);
        const v0 = 10 * k;
        const h = (v0 * v0) / 20;
        return {
          enunciado: "Un futbolista patea una pelota verticalmente hacia arriba a " + v0 + " m/s. ¿Qué altura máxima alcanza? (g = 10 m/s²)",
          respuesta: h,
          unidad: "m",
          pasos: [
            "En la altura máxima v = 0. Fórmula: h = v₀² / (2 · g).",
            "h = " + v0 + "² / (2 · 10) = " + v0 * v0 + " / 20.",
            "h = " + h + " m.",
          ],
        };
      },
    },
  ],
};

/* -------------------------------------------------------------------
   TEMA 6: LEYES DE NEWTON
   ------------------------------------------------------------------- */
const temaNewton = {
  id: "newton",
  titulo: "Leyes de Newton",
  subtitulo: "Fuerza y movimiento",
  c: "#ad4458",
  c2: "#c66473",
  icono: '<svg viewBox="0 0 64 64"><rect x="24" y="26" width="22" height="20" rx="2"/><path d="M4 36H20"/><polygon class="relleno" points="23,36 14,31 14,41"/><path d="M8 50H58" opacity=".7"/></svg>',
  formulas: [
    ["Segunda ley", "F = m · a", "N"],
    ["Aceleración", "a = F / m", "m/s²"],
    ["Peso", "P = m · g", "N"],
    ["Fuerza neta (opuestas)", "F neta = F₁ − F₂", "N"],
  ],
  paginas: [
    {
      titulo: "¿Qué es una fuerza?",
      parrafos: [
        "Una " + glosa("fuerza", "Fuerza") + " es un empuje o un jalón entre dos cuerpos. Puede <b>cambiar el movimiento</b> de un cuerpo (hacerlo arrancar, frenar o girar) o <b>deformarlo</b>.",
        "La fuerza es un <b>vector</b>: importa su valor, su dirección y su sentido. En el SI se mide en " + glosa("newtons (N)", "Newton (N)") + ". Para tener una idea: sostener una manzana pequeña cuesta cerca de 1 N.",
        "Cuando varias fuerzas actúan sobre un cuerpo, se reemplazan por una sola: la " + glosa("fuerza neta", "Fuerza neta") + " o resultante (se suman como vectores).",
      ],
    },
    {
      titulo: "Primera ley: inercia",
      formula: "Si F neta = 0 → reposo o MRU",
      parrafos: [
        "Un cuerpo <b>sigue como está</b> —quieto, o moviéndose en línea recta a velocidad constante— mientras la fuerza neta sobre él sea cero. Esa tendencia se llama " + glosa("inercia", "Inercia") + ", y es mayor cuanta más masa tiene el cuerpo.",
      ],
      lista: [
        "Cuando el bus frena de golpe, tu cuerpo «se va hacia adelante»: seguía moviéndose.",
        "El <b>cinturón de seguridad</b> te da la fuerza que te detiene junto con el auto.",
        "Un disco de hockey sobre hielo avanza mucho porque casi no hay fuerza que lo frene.",
      ],
    },
    {
      titulo: "Segunda ley: F = m · a",
      formula: "F = m · a",
      parrafos: [
        "La fuerza neta produce una aceleración en su mismo sentido. <b>Más fuerza → más aceleración</b>; <b>más masa → menos aceleración</b>.",
        "Por eso <b>1 N = 1 kg · m/s²</b>: la fuerza que hace acelerar 1 m/s² a una masa de 1 kg.",
      ],
      tabla: {
        encabezados: ["Fuerza neta", "Masa", "Aceleración"],
        filas: [
          ["10 N", "2 kg", "5 m/s²"],
          ["20 N", "2 kg", "10 m/s²"],
          ["20 N", "4 kg", "5 m/s²"],
        ],
      },
    },
    {
      titulo: "Tercera ley: acción y reacción",
      parrafos: [
        "Si un cuerpo A empuja a B, entonces B empuja a A con una fuerza <b>del mismo valor</b> y <b>sentido opuesto</b>. Las fuerzas siempre vienen <b>en parejas</b>.",
        "Acción y reacción <b>no se anulan</b>, porque actúan sobre <b>cuerpos distintos</b>.",
      ],
      lista: [
        "<b>Caminar:</b> tu pie empuja el piso hacia atrás y el piso te empuja hacia adelante.",
        "<b>Remar:</b> el remo empuja el agua hacia atrás y el agua empuja el bote hacia adelante.",
        "<b>Cohete:</b> expulsa gases hacia abajo y los gases lo empujan hacia arriba.",
      ],
    },
    {
      titulo: "Masa y peso",
      parrafos: [
        "La " + glosa("masa", "Masa") + " es la cantidad de materia (kg) y es la misma en cualquier lugar. El " + glosa("peso", "Peso") + " es la fuerza con que un planeta atrae al cuerpo (N) y depende de la gravedad del lugar.",
      ],
      formula: "P = m · g",
      tabla: {
        encabezados: ["Masa", "Peso en la Tierra", "Peso en la Luna"],
        filas: [
          ["1 kg", "9,81 N", "1,62 N"],
          ["50 kg", "490,5 N", "81 N"],
        ],
      },
      lista: [
        "En la Tierra g = 9,81 m/s²; en la Luna g = 1,62 m/s². La masa no cambia, el peso sí.",
        "Decir «peso 50 kilos» es hablar de la masa; el peso real se mide en newtons.",
      ],
    },
    {
      titulo: "Diagrama de cuerpo libre",
      parrafos: ["Para resolver problemas se dibuja el cuerpo solo, con <b>todas las fuerzas</b> que actúan sobre él:"],
      figura: {
        src: "img/newton-dcl.svg",
        alt: "Una caja en el piso con su peso, la normal, una fuerza aplicada y el rozamiento",
        pie: "Diagrama de cuerpo libre de una caja que es empujada sobre el piso.",
      },
      lista: [
        "<b>Peso (P):</b> siempre vertical y hacia abajo.",
        "" + glosa("Normal (N):", "Normal") + " la empuja la superficie, perpendicular a ella.",
        "" + glosa("Rozamiento (f):", "Rozamiento") + " se opone al deslizamiento. <b>Tensión (T):</b> la de una cuerda.",
      ],
    },
    {
      titulo: "Ejemplo resuelto",
      ejemplo: {
        enunciado: "Empujas una caja de 10 kg con 50 N y el rozamiento con el piso es de 20 N. ¿Qué aceleración tiene la caja?",
        pasos: [
          "<b>Fuerzas horizontales:</b> 50 N hacia adelante y 20 N hacia atrás.",
          "<b>Fuerza neta:</b> F = 50 − 20 = 30 N, hacia adelante.",
          "<b>Segunda ley:</b> a = F / m = 30 / 10 = <b>3 m/s²</b>.",
        ],
      },
      parrafos: [
        "En vertical, el peso (10 · 10 = 100 N, con g = 10) y la normal (100 N) se equilibran: la caja no se hunde ni salta.",
      ],
    },
    {
      titulo: "Errores comunes",
      lista: [
        "<b>Confundir masa con peso:</b> la masa va en kg; el peso es una fuerza y va en N.",
        "<b>Usar una sola fuerza en F = m · a:</b> la F es la fuerza <b>neta</b>, después de sumar o restar todas.",
        "<b>Creer que acción y reacción se anulan:</b> actúan sobre cuerpos distintos.",
        "<b>Pensar que sin fuerza no hay movimiento:</b> sin fuerza neta, un cuerpo puede seguir moviéndose en MRU.",
      ],
    },
  ],
  preguntas: [
    {
      texto: "¿Cuál es la unidad de fuerza en el SI?",
      opciones: ["Kilogramo (kg)", "Newton (N)", "Metro por segundo (m/s)", "Joule (J)"],
      correcta: 1,
      explicacion: "La fuerza se mide en newtons: 1 N = 1 kg · m/s².",
    },
    {
      texto: "Una caja de 2 kg recibe una fuerza neta de 10 N. Su aceleración es…",
      opciones: ["20 m/s²", "12 m/s²", "5 m/s²", "0,2 m/s²"],
      correcta: 2,
      explicacion: "a = F / m = 10 / 2 = 5 m/s².",
    },
    {
      texto: "Si viajas a la Luna, tu masa…",
      opciones: ["Es la misma que en la Tierra", "Disminuye a la sexta parte", "Se vuelve cero", "Aumenta"],
      correcta: 0,
      explicacion: "La masa no cambia; lo que disminuye es el peso, porque la gravedad de la Luna es menor.",
    },
    {
      texto: "Cuando el bus frena de golpe, los pasajeros se van hacia adelante. Esto se explica con…",
      opciones: ["La tercera ley", "La ley de la gravedad", "La segunda ley", "La primera ley (inercia)"],
      correcta: 3,
      explicacion: "Por inercia, el cuerpo tiende a seguir moviéndose como iba.",
    },
    {
      texto: "La acción y la reacción no se anulan porque…",
      opciones: ["Una es más grande que la otra", "Actúan sobre cuerpos distintos", "Tienen el mismo sentido", "Solo existen en el espacio"],
      correcta: 1,
      explicacion: "Son iguales y opuestas, pero cada una actúa sobre un cuerpo diferente.",
    },
  ],
  problemas: [
    {
      titulo: "Hallar la aceleración",
      crear: () => {
        const m = azar(2, 20);
        const a = azar(1, 10);
        const f = m * a;
        return {
          enunciado: "Sobre un carrito de " + m + " kg actúa una fuerza neta de " + f + " N. ¿Qué aceleración adquiere?",
          respuesta: a,
          unidad: "m/s²",
          pasos: ["Segunda ley: a = F / m.", "a = " + f + " / " + m + ".", "a = " + a + " m/s²."],
        };
      },
    },
    {
      titulo: "Calcular el peso",
      crear: () => {
        const m = azar(2, 15);
        const p = m * 10;
        return {
          enunciado: "Una mochila tiene una masa de " + m + " kg. ¿Cuánto pesa en la Tierra? (g = 10 m/s²)",
          respuesta: p,
          unidad: "N",
          pasos: ["Fórmula: P = m · g.", "P = " + m + " · 10.", "P = " + p + " N."],
        };
      },
    },
    {
      titulo: "Fuerza neta y aceleración",
      crear: () => {
        const m = azar(2, 10);
        const a = azar(1, 6);
        const f2 = azar(5, 30);
        const f1 = f2 + m * a;
        return {
          enunciado: "Una caja de " + m + " kg es empujada con " + f1 + " N hacia la derecha y el rozamiento es de " + f2 + " N hacia la izquierda. ¿Qué aceleración tiene la caja?",
          respuesta: a,
          unidad: "m/s²",
          pasos: [
            "Fuerzas opuestas: F neta = " + f1 + " − " + f2 + " = " + m * a + " N.",
            "Segunda ley: a = F / m = " + m * a + " / " + m + ".",
            "a = " + a + " m/s².",
          ],
        };
      },
    },
  ],
};

/* -------------------------------------------------------------------
   EL ESTANTE: el orden de este arreglo es el orden de los libros.
   Si un tema no tiene páginas, aparece como «Pronto».
   ------------------------------------------------------------------- */
const temas = [temaMagnitudes, temaVectores, temaMRU, temaMRUA, temaCaida, temaNewton];

/* -------------------------------------------------------------------
   LA FÍSICA EN TU DÍA A DÍA (se muestra en el inicio)
   [id del libro, pregunta, explicación, cuenta]
   ------------------------------------------------------------------- */
const diaADia = [
  [
    "newton",
    "¿Por qué te vas hacia adelante cuando la combi frena?",
    "Tu cuerpo viajaba a la misma velocidad que la combi. Cuando frena, nada te frena a ti: por inercia sigues avanzando. Por eso el cinturón de seguridad salva vidas.",
    "1.ª ley de Newton: sin fuerza, sigues como ibas",
  ],
  [
    "mru",
    "¿Cuánto tarda el Metropolitano entre dos estaciones?",
    "Si entre dos estaciones hay 600 m y el bus va a velocidad constante de 36 km/h (10 m/s), basta con dividir la distancia entre la velocidad.",
    "t = d / v = 600 / 10 = 60 s",
  ],
  [
    "caida",
    "¿Cuánto tardaría una gota en caer en la catarata de Gocta?",
    "Gocta, en Amazonas, tiene unos 771 m de caída. Sin aire, una gota tardaría unos 12,5 s; con aire tarda más y llega al fondo convertida en neblina.",
    "t = √(2 · h / g) = √(2 · 771 / 9,81) ≈ 12,5 s",
  ],
  [
    "vectores",
    "¿Por qué un avión llega tarde si hay viento en contra?",
    "La velocidad del avión y la del viento son vectores. Si van en sentidos opuestos, se restan: el avión avanza menos respecto al suelo.",
    "800 km/h − 60 km/h = 740 km/h",
  ],
  [
    "mrua",
    "¿Qué tan rápido acelera un auto al salir del semáforo?",
    "Si un auto pasa de 0 a 72 km/h (20 m/s) en 10 s, su velocidad aumenta lo mismo cada segundo: eso es la aceleración.",
    "a = (20 − 0) / 10 = 2 m/s²",
  ],
  [
    "magnitudes",
    "¿Qué significan 625 mL o 128 GB?",
    "Son prefijos del SI: «mili» es la milésima parte y «giga» son mil millones. Así una botella de 625 mL tiene 0,625 L.",
    "625 mL = 625 × 0,001 L = 0,625 L",
  ],
];

/* DATOS CURIOSOS: el inicio muestra uno al azar */
const datosCuriosos = [
  "En la Luna pesarías unas 6 veces menos, pero tu masa sería exactamente la misma.",
  "La luz del Sol tarda unos 8 minutos en llegar a la Tierra: ves al Sol como era hace 8 minutos.",
  "Sin aire, una pluma y un martillo caen al mismo tiempo. Un astronauta lo comprobó en la Luna en 1971.",
  "La Tierra gira sobre sí misma: en Lima te mueves a unos 1600 km/h sin darte cuenta, ¡por inercia!",
  "Un guepardo llega a 100 km/h, pero solo aguanta esa velocidad unos 20 segundos.",
  "El metro se define con la velocidad de la luz: es lo que la luz recorre en 1/299 792 458 de segundo.",
  "Un ascensor que acelera hacia arriba te hace sentir más pesado: la balanza marcaría más.",
  "Los cohetes avanzan por la 3.ª ley de Newton: empujan gases hacia abajo y los gases los empujan hacia arriba.",
  "La luz de un rayo viaja a 300 000 km/s y el sonido del trueno solo a unos 343 m/s: por eso primero ves el destello y luego oyes el trueno.",
  "Si sueltas una pelota y lanzas otra horizontal desde la misma altura, ¡las dos llegan al suelo a la vez!",
  "Una combi que frena de golpe te empuja hacia adelante: tu cuerpo quiere seguir con la misma velocidad (inercia).",
  "El sonido viaja unas 4 veces más rápido en el agua que en el aire, y aún más rápido en el acero.",
  "Un kilogramo de algodón y uno de hierro pesan lo mismo: ¡los dos tienen 1 kg de masa!",
  "La aceleración de la gravedad en la Tierra es de unos 9,8 m/s²: cada segundo de caída, vas 9,8 m/s más rápido.",
  "En Júpiter pesarías más del doble que en la Tierra, porque su gravedad es mucho mayor.",
  "Un paracaidista deja de acelerar a unos 200 km/h: el aire lo frena tanto como la gravedad lo jala.",
  "La Estación Espacial Internacional da una vuelta a la Tierra cada 90 minutos, a unos 28 000 km/h.",
  "Cuando caminas, empujas el suelo hacia atrás y el suelo te empuja hacia adelante (3.ª ley de Newton).",
  "Un nanómetro es la milmillonésima parte de un metro: una uña crece más o menos 1 nm por segundo.",
  "El récord de Usain Bolt en 100 m (9,58 s) equivale a una rapidez media de unos 37,6 km/h.",
  "La Tierra viaja alrededor del Sol a unos 107 000 km/h, ¡y no sentimos nada!",
  "Si no hubiera rozamiento, al patear una pelota en el suelo, rodaría para siempre en línea recta.",
  "Un avión comercial vuela a unos 900 km/h: cruzaría de Lima a Cusco en aproximadamente una hora.",
  "Las fuerzas son vectores: dos personas jalando una caja en direcciones opuestas pueden no moverla nada.",
  "Un rayo puede calentar el aire a unos 30 000 °C, ¡cinco veces más que la superficie del Sol!",
];

/* ---------- MISIONES DIARIAS (inicio) ----------
   Cada día se eligen 3 de este banco. Tipos:
   - "deslizador": mover una barra hasta el valor correcto
   - "ordenar":    tocar las opciones en el orden correcto (vienen mezcladas)
   - "flechas":    elegir la flecha correcta (ángulo en grados; null = no se mueve)
   - "vf":         marcar verdadero o falso en 3 frases */
const misiones = [
  { tipo: "deslizador", tema: "magnitudes", titulo: "Convierte la velocidad",
    texto: "Una combi va a 72 km/h. Mueve la barra hasta su rapidez en m/s.",
    min: 0, max: 40, paso: 1, unidad: "m/s", respuesta: 20, pista: "Divide los km/h entre 3,6." },
  { tipo: "ordenar", tema: "magnitudes", titulo: "Prefijos en orden",
    texto: "Toca los prefijos del más pequeño al más grande.",
    opciones: ["mili (m)", "centi (c)", "kilo (k)", "mega (M)"], pista: "mili = 0,001 y mega = 1 000 000." },
  { tipo: "flechas", tema: "vectores", titulo: "Encuentra la resultante",
    texto: "Caminas 3 m al este y luego 4 m al norte. ¿Qué flecha va de donde saliste a donde llegaste?",
    opciones: [0, 53, 90, 135], respuesta: 53, pista: "Avanzaste hacia el este Y hacia el norte a la vez." },
  { tipo: "flechas", tema: "vectores", titulo: "Jalón de cuerda",
    texto: "Dos amigos jalan una caja con la misma fuerza: uno al este y otro al oeste. ¿Hacia dónde se mueve?",
    opciones: [0, 180, 90, null], respuesta: null, pista: "Fuerzas iguales y opuestas se anulan." },
  { tipo: "deslizador", tema: "vectores", titulo: "Fuerzas en ángulo recto",
    texto: "Dos fuerzas de 6 N y 8 N forman 90°. Mueve la barra hasta la resultante.",
    min: 0, max: 20, paso: 1, unidad: "N", respuesta: 10, pista: "R = √(A² + B²)." },
  { tipo: "deslizador", tema: "mru", titulo: "Viaje en bus",
    texto: "Un bus va a 10 m/s constantes. ¿Cuántos metros recorre en 30 s?",
    min: 0, max: 600, paso: 10, unidad: "m", respuesta: 300, pista: "d = v · t." },
  { tipo: "ordenar", tema: "mru", titulo: "¿Quién es más rápido?",
    texto: "Ordena del más lento al más rápido. ¡Ojo con las unidades!",
    opciones: ["Persona: 5 km/h", "Bicicleta: 3 m/s", "Auto: 90 km/h", "Guepardo: 30 m/s"], pista: "Pasa todo a m/s: km/h ÷ 3,6." },
  { tipo: "ordenar", tema: "mrua", titulo: "Ranking de aceleración",
    texto: "Todos parten del reposo. Ordena de menor a mayor aceleración.",
    opciones: ["Bus: 10 m/s en 10 s", "Bici: 6 m/s en 4 s", "Auto: 20 m/s en 5 s", "Moto: 18 m/s en 3 s"], pista: "a = v / t para cada uno." },
  { tipo: "deslizador", tema: "mrua", titulo: "Arranque en el semáforo",
    texto: "Un auto parte del reposo con a = 2 m/s². ¿Qué velocidad tiene a los 8 s?",
    min: 0, max: 30, paso: 1, unidad: "m/s", respuesta: 16, pista: "v = v₀ + a · t." },
  { tipo: "deslizador", tema: "caida", titulo: "Piedra al pozo",
    texto: "Sueltas una piedra (g = 10 m/s²). ¿Qué rapidez tiene después de 3 s?",
    min: 0, max: 60, paso: 5, unidad: "m/s", respuesta: 30, pista: "Cada segundo gana 10 m/s." },
  { tipo: "vf", tema: "caida", titulo: "¿Verdad o mito?",
    texto: "Marca si cada frase es verdadera o falsa.",
    frases: [["En el vacío, una pluma y un martillo caen a la vez.", true],
             ["Algo que cae va cada vez más rápido.", true],
             ["En el punto más alto de un lanzamiento, la velocidad es 10 m/s.", false]],
    pista: "Arriba del todo, el objeto se detiene un instante." },
  { tipo: "vf", tema: "newton", titulo: "Detective de Newton",
    texto: "Marca si cada frase es verdadera o falsa.",
    frases: [["Una pelota que ruedas en el espacio se detiene sola.", false],
             ["Si empujas una pared, la pared también te empuja.", true],
             ["Con la misma fuerza, algo más pesado acelera menos.", true]],
    pista: "Sin rozamiento nada frena al objeto (1.ª ley)." },
];
