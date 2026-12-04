const FUENTE_INICIO = 'Georgia, "Palatino Linotype", "Book Antiqua", "Times New Roman", serif';
const TOTAL_PISTAS_POR_PALABRA = 1;

let pistasUsadas = 0;
let avisoTipo = "info";
let avisoInicio = 0;

// ================== CANVAS Y CONTEXTO ==================
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const W = 1280;
const H = 720;

const FUENTE = '"Segoe UI", "Trebuchet MS", Roboto, "Helvetica Neue", Arial, sans-serif';

function ajustarCanvas() 
{
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Espacio disponible en la pantalla
    const espacioAncho = window.innerWidth * 0.98;
    const espacioAlto = window.innerHeight * 0.98;

    // Calcular el tamaño manteniendo la proporción original
    let anchoCss = espacioAncho;
    let altoCss = anchoCss * H / W;

    if (altoCss > espacioAlto) 
        {
        altoCss = espacioAlto;
        anchoCss = altoCss * W / H;
    }

    // Tamaño visual del canvas
    canvas.style.width = anchoCss + "px";
    canvas.style.height = altoCss + "px";

    // Resolución interna
    canvas.width = Math.round(anchoCss * dpr);
    canvas.height = Math.round(altoCss * dpr);

    // Adaptar las coordenadas originales del juego
    ctx.setTransform(
        canvas.width / W, 0,
        0, canvas.height / H,
        0, 0
    );
}
// Ajustar el juego al cargar la página
ajustarCanvas();

// Volver a ajustar cuando cambie el tamaño de la ventana
window.addEventListener("resize", ajustarCanvas);
document.body.style.margin = "0";
document.body.style.overflow = "hidden";
document.body.style.background = "#070B18";
document.body.style.display = "flex";
document.body.style.justifyContent = "center";
document.body.style.alignItems = "center";
document.body.style.minHeight = "100vh";

canvas.style.display = "block";
canvas.style.maxWidth = "none";
canvas.style.maxHeight = "none";

window.addEventListener("resize", ajustarCanvas);
ajustarCanvas();

// Control de pantallas: "inicio" | "niveles" | "juego" | "fin"
let pantalla = "inicio";

let categoriaSeleccionada = "";
let nivelSeleccionado = "Fácil";

let mouseX = -1;
let mouseY = -1;
let mouseAbajo = false;
let ahora = 0;
let mostrarPalabraPerdida = false;

// ================== CATEGORÍAS Y BANCO DE PALABRAS ==================
const categorias = [
    "Animales", "Colores", "Ciudades", "Naturaleza", "Frutas",
    "Ropa y accesorios", "Profesiones", "Alimentos", "Instrumentos", "Objetos"
];

const bancoPalabras = {
    "Animales": 
    {
        facil: [
            "gato", "perro", "pato", "vaca", "toro", "rata", "lobo",
            "zorro", "mono", "burro", "tigre", "cabra", "oveja", "gallo",
            "cisne", "pulpo", "foca", "koala", "panda", "puma"
        ],
        intermedio: [
            "jirafa", "caballo", "ardilla", "conejo", "tortuga", "ballena", "delfin",
            "camello", "canguro", "hamster", "iguana", "lagarto", "gacela", "gorila",
            "jaguar", "leopardo", "pantera", "nutria", "gaviota", "elefante"
        ],
        dificil: [
            "cocodrilo", "hipopotamo", "serpiente", "escarabajo", "murcielago", "armadillo", "tarantula",
            "carpincho", "mantarraya", "salamandra", "langostino", "camarones", "cucaracha", "calandria",
            "guacamayo", "tortolita", "cangrejos", "orangutan", "escorpion", "golondrina"
        ]
    },
    "Colores": 
    {
        facil: [
            "rojo", "azul", "rosa", "ocre", "lila", "gris", "cian",
            "jade", "caqui", "coral", "hueso", "verde", "negro", "beige",
            "ambar", "plata", "cobre", "sepia", "oliva", "malva"
        ],
        intermedio: [
            "violeta", "ladrillo", "amarillo", "purpura", "dorado", "granate", "turquesa",
            "magenta", "carmesi", "lavanda", "celeste", "mostaza", "plateado", "canela",
            "marron", "morado", "fucsia", "indigo", "cobalto", "salmon"
        ],
        dificil: [
            "aguamarina", "anaranjado", "azulmarino", "grisoscuro", "grisclaro", "verdemusgo", "rojooscuro",
            "verdeoliva", "rojoclaro", "verdejade", "azulacero", "terracota", "esmeralda", "bermellon",
            "cafeoscuro", "escarlata", "champagne", "grisperla", "verdeclaro", "azuloscuro"
        ]
    },
    "Ciudades": 
    {
        facil: [
            "roma", "lima", "cali", "puno", "leon", "oslo", "pisa",
            "niza", "sucre", "paris", "tokio", "miami", "milan", "quito",
            "seul", "sofia", "cusco", "dubai", "praga", "viena"
        ],
        intermedio: [
            "colima", "acapulco", "oaxaca", "morelia", "toluca", "merida", "pachuca",
            "tijuana", "celaya", "veracruz", "durango", "singapur", "budapest", "bruselas",
            "estambul", "berlin", "londres", "madrid", "cancun", "puebla"
        ],
        dificil: [
            "monterrey", "amsterdam", "cartagena", "barcelona", "florencia", "cochabamba", "cuernavaca",
            "hermosillo", "copenhague", "estocolmo", "chihuahua", "queretaro", "zacatecas", "guanajuato",
            "manchester", "liverpool", "casablanca", "washington", "montevideo", "valparaiso"
        ]
    },
    "Naturaleza": {
        facil: [
            "lago", "luna", "nube", "nieve", "rayo", "monte", "selva",
            "playa", "arena", "roca", "hielo", "brisa", "fuego", "cielo",
            "flor", "hoja", "rama", "agua", "valle", "isla"
        ],
        intermedio: [
            "volcan", "cascada", "desierto", "pradera", "arcoiris", "amanecer", "montana",
            "oceano", "pantano", "glaciar", "tornado", "eclipse", "cometa", "galaxia",
            "universo", "invierno", "bosque", "huracan", "tormenta", "estrella"
        ],
        dificil: [
            "relampago", "cordillera", "manantial", "tempestad", "terremoto", "atardecer", "meteorito",
            "primavera", "naturaleza", "vegetacion", "avalancha", "inundacion", "cataratas", "acantilado",
            "peninsula", "atmosfera", "hemisferio", "luciernaga", "estrellas", "huracanes"
        ]
    },
    "Frutas": 
    {
        facil: [
            "pera", "kiwi", "coco", "mora", "fresa", "melon", "limon",
            "mango", "pina", "nuez", "higo", "pasa", "uvas", "cacao",
            "datil", "guava", "tuna", "lichi", "mamey", "palta"
        ],
        intermedio: [
            "cereza", "papaya", "sandia", "naranja", "granada", "toronja", "maracuya",
            "arandano", "ciruela", "durazno", "manzana", "aguacate", "pitahaya", "zapote",
            "guayaba", "platano", "banana", "pomelo", "tejocote", "capulin"
        ],
        dificil: [
            "mandarina", "guanabana", "frambuesa", "chirimoya", "tamarindo", "membrillo", "nectarina",
            "carambola", "tamarillo", "pitahayas", "granadilla", "mamoncillo", "melocoton", "clementina",
            "zarzamora", "arandanos", "aguacates", "tamarindos", "frambuesas", "mandarinas"
        ]
    },
    "Ropa y accesorios": 
    {
        facil: [
            "saco", "gorra", "bota", "falda", "short", "traje", "capa",
            "lazo", "bolso", "tenis", "botas", "jeans", "bata", "chal",
            "arete", "blusa", "gafas", "boina", "gorro", "polo"
        ],
        intermedio: [
            "playera", "camisa", "vestido", "zapatos", "sandalia", "chamarra", "sombrero",
            "sueter", "abrigo", "bufanda", "guantes", "corbata", "cinturon", "collar",
            "pulsera", "anillo", "pijama", "chaleco", "camiseta", "pantalon"
        ],
        dificil: [
            "pantalones", "camisetas", "calcetines", "sombreros", "zapatillas", "chamarras", "cinturones",
            "pantuflas", "gabardina", "sudaderas", "paliacate", "pasadores", "pendientes", "brazaletes",
            "huaraches", "uniformes", "corbatines", "sandalias", "camisones", "vestiditos"
        ]
    },
    "Profesiones": 
    {
        facil: [
            "chef", "juez", "cura", "actor", "autor", "guia", "poeta",
            "papa", "monje", "mimo", "jefe", "mago", "buzo", "tutor",
            "lider", "sabio", "peon", "vigia", "mozo", "monja"
        ],
        intermedio: [
            "pintor", "doctor", "medico", "piloto", "cajero", "modelo", "obrero",
            "sastre", "taxista", "policia", "barbero", "maestro", "abogado", "dentista",
            "contador", "panadero", "mecanico", "bombero", "albanil", "musico"
        ],
        dificil: [
            "ingeniero", "arquitecto", "carpintero", "enfermera", "fotografo", "psicologo", "secretaria",
            "agricultor", "periodista", "cardiologo", "economista", "arqueologo", "astronauta", "futbolista",
            "presidente", "jardinero", "bailarina", "mensajero", "traductor", "vendedora"
        ]
    },
    "Alimentos": 
    {
        facil: [
            "arroz", "sopa", "taco", "queso", "pasta", "carne", "pollo",
            "huevo", "atun", "maiz", "leche", "elote", "crema", "mole",
            "flan", "pizza", "pure", "tamal", "miel", "jamon"
        ],
        intermedio: [
            "pozole", "tamales", "tortilla", "pescado", "mariscos", "gelatina", "ensalada",
            "cereal", "lentejas", "empanada", "lasagna", "frijoles", "tostada", "galleta",
            "helado", "pastel", "burrito", "sandwich", "nachos", "pancake"
        ],
        dificil: [
            "enchilada", "chocolate", "guacamole", "espagueti", "salchicha", "croquetas", "quesadilla",
            "albondigas", "mermelada", "palomitas", "chicharron", "zanahoria", "calabacita", "cacahuates",
            "empanadas", "cochinita", "chocolates", "ensaladas", "gelatinas", "tortillas"
        ]
    },
    "Instrumentos": 
    {
        facil: [
            "arpa", "lira", "piano", "bajo", "tuba", "gong", "oboe",
            "viola", "cello", "bombo", "fagot", "banjo", "laud", "sitar",
            "kazoo", "gaita", "conga", "bongo", "guiro", "cajon"
        ],
        intermedio: [
            "guitarra", "violin", "flauta", "trompeta", "saxofon", "tambor", "maracas",
            "armonica", "acordeon", "organo", "trombon", "timbales", "marimba", "mandolin",
            "ocarina", "pandero", "platillo", "xilofono", "charango", "vihuela"
        ],
        dificil: [
            "clarinete", "triangulo", "contrabajo", "charangos", "bandoneon", "trompetas", "guitarras",
            "saxofones", "acordeones", "tamborines", "clarinetes", "trombones", "tololoche", "guitarron",
            "armonicas", "xilofonos", "panderetas", "mandolinas", "cornamusa", "bajosexto"
        ]
    },
    "Objetos": 
    {
        facil: [
            "mesa", "silla", "vaso", "plato", "libro", "lapiz", "reloj",
            "llave", "cama", "foco", "radio", "cable", "taza", "banco",
            "bolsa", "caja", "pala", "tubo", "peine", "hilo"
        ],
        intermedio: [
            "ventana", "teclado", "pantalla", "cuaderno", "espejo", "botella", "telefono",
            "cuchara", "cuchillo", "tenedor", "almohada", "paraguas", "martillo", "lampara",
            "maleta", "tijeras", "cafetera", "colchon", "cobija", "cortina"
        ],
        dificil: [
            "microondas", "televisor", "ventilador", "licuadora", "aspiradora", "impresora", "proyector",
            "telescopio", "termometro", "sacapuntas", "destapador", "escritorio", "computador", "tostadora",
            "sombrilla", "bicicleta", "calendario", "pegamento", "audifonos", "candelabro"
        ]
    }
};

// ================== CONSTANTES DE PARTIDA ==================
const NIVELES = ["Fácil", "Intermedio", "Difícil"];
const CLAVES_NIVEL = ["facil", "intermedio", "dificil"];
const COLORES_NIVEL = ["#16A34A", "#D97706", "#DC2626"];
let PALABRAS_POR_RONDA = 5;
let PALABRAS_MODO_INDIVIDUAL = 20;
let PALABRAS_POR_NIVEL = 5;
const MAX_ERRORES = 5;
const DURACION_PATADA = 2.9;
const T_PATADA = 1.24;

const MEZCLA_NIVEL = [
    [0, 0, 0, 0, 0],
    [0, 0, 1, 1, 1],
    [1, 1, 2, 2, 2]
];

let modoJuego = "";
let mostrarDificultades = false;
let palabrasUsadas = [];
let historial = [];
let nivelInicial = 0;
let nivelActual = 0;
let colaNivel = [];
let metaPreparada = 0;

let palabraActual = "";
let letrasAdivinadas = [];
let letrasIncorrectas = [];
let letrasUsadas = [];
let errores = 0;
let estadoPartida = "jugando";
let tiempoPatada = 0;

let confeti = [];
let botones = [];

let tiempoRevelado = {};
let teclaPulsada = {};
let tiempoError = -10000;
let ambiente = 0;
let segadorP = 0;

// ================== SONIDO ==================
const ARCHIVOS_SONIDO = 
{
    musicaMenu: "sonidos/j1.mp3",
    musicaJuego: "sonidos/j1.mp3",
    clic: "sonidos/clic.mp3",
    acierto: "sonidos/acierto.mp3",
    error: "sonidos/error.mp3",
    palabra: "sonidos/palabras.mp3",
    nivel: "sonidos/nivels.mp3",
    victoria: "sonidos/victoria.mp3",
    inicio: "sonidos/inicio.mp3",
    patada: "sonidos/patada.mp3",
    derrota: "sonidos/derrota.mp3"
};

const VOLUMEN_ARCHIVOS = 
{
    efectos: 0.6,
    musicaMenu: 0.25,
    musicaJuego: 0.15
};

let musicaActiva = true;
let efectosActivos = true;
let audioDesbloqueado = false;
const audiosCargados = {};
let musicaArchivo = null;
let musicaArchivoNombre = "";

const CLAVE_PARTIDA = "partida_pendiente";





function eliminarPartidaPendiente() {
    localStorage.removeItem(CLAVE_PARTIDA);
}

function cargarAjustesSonido() {
    try {
        const g = JSON.parse(localStorage.getItem("ahorcado_sonido"));
        if (g) {
            musicaActiva = g.musica !== false;
            efectosActivos = g.efectos !== false;
        }
    } catch (e) { }
}

function guardarAjustesSonido() {
    try {
        localStorage.setItem("ahorcado_sonido", JSON.stringify({ musica: musicaActiva, efectos: efectosActivos }));
    } catch (e) { }
}

function obtenerAudio(nombre) 
{
    const ruta = ARCHIVOS_SONIDO[nombre];
    if (!ruta) return null;
    if (!audiosCargados[nombre]) 
    {
        const a = new Audio(ruta);
        a.preload = "auto";
        a.addEventListener("error", function () 
        {
            console.warn("No se pudo cargar el sonido '" + ruta + "'.");
        });
        audiosCargados[nombre] = a;
    }
    return audiosCargados[nombre];
}

function precargarArchivos() 
{
    Object.keys(ARCHIVOS_SONIDO).forEach(obtenerAudio);
}

function iniciarAudio() 
{
    if (!audioDesbloqueado) 
    {
        audioDesbloqueado = true;
        precargarArchivos();
    }
    ajustarMusica();
}

function reproducirArchivo(nombre, retraso) 
{
    if (!efectosActivos || !ARCHIVOS_SONIDO[nombre]) return;
    const rep = function () 
    {
        const copia = obtenerAudio(nombre).cloneNode();
        copia.volume = VOLUMEN_ARCHIVOS.efectos;
        copia.play().catch(function () { });
    };
    if (retraso) setTimeout(rep, retraso * 1000); else rep();
}

function sonidoClic()
{
    reproducirArchivo("clic");
}

function sonidoAcierto()
{
    reproducirArchivo("acierto");
}

function sonidoError()
{
    reproducirArchivo("error");
}

function sonidoPalabra()
{
    reproducirArchivo("palabra");
}

function sonidoNivel()
{
    reproducirArchivo("nivel");
}

function sonidoVictoria()
{
    reproducirArchivo("victoria");
}

function sonidoInicio()
{
    reproducirArchivo("inicio");
}

function sonidoPatadaCompleta() 
{
    reproducirArchivo("patada", T_PATADA);
    reproducirArchivo("derrota", 2.85);
}

function cancionDePantalla() 
{
    const menu = ARCHIVOS_SONIDO.musicaMenu !== "";
    const juego = ARCHIVOS_SONIDO.musicaJuego !== "";
    if (pantalla === "juego") return juego ? "musicaJuego" : (menu ? "musicaMenu" : "");
    return menu ? "musicaMenu" : (juego ? "musicaJuego" : "");
}

function ajustarMusica() 
{
    if (!audioDesbloqueado) return;
    const nombre = musicaActiva ? cancionDePantalla() : "";
    if (nombre !== musicaArchivoNombre) 
    {
        if (musicaArchivo) musicaArchivo.pause();
        musicaArchivoNombre = nombre;
        musicaArchivo = nombre ? obtenerAudio(nombre) : null;
        if (musicaArchivo) 
        {
            musicaArchivo.loop = true;
            musicaArchivo.play().catch(function () { });
        }
    }
    if (musicaArchivo) 
    {
        musicaArchivo.volume = pantalla === "juego" ? VOLUMEN_ARCHIVOS.musicaJuego : VOLUMEN_ARCHIVOS.musicaMenu;
    }
}

function alternarMusica() 
{
    musicaActiva = !musicaActiva;
    guardarAjustesSonido();
    ajustarMusica();
    dibujar();
}

function alternarEfectos() 
{
    efectosActivos = !efectosActivos;
    guardarAjustesSonido();
    dibujar();
}

cargarAjustesSonido();

document.addEventListener("visibilitychange", function () 
{
    if (!musicaArchivo) return;
    if (document.hidden) musicaArchivo.pause();
    else if (musicaActiva) musicaArchivo.play().catch(function () { });
});

// ================== LÓGICA ==================
function metaActual() 
{
     return metaPreparada; 
}

function nivelDePalabra(palabra) 
{
    for (let i = 0; i < CLAVES_NIVEL.length; i++) 
    {
        if (bancoPalabras[categoriaSeleccionada][CLAVES_NIVEL[i]].includes(palabra)) return i;
    }
    return 0;
}

function mezclar(lista)
{
    for (let i = lista.length - 1; i > 0; i--) 
    {
        const j = Math.floor(Math.random() * (i + 1));
        [lista[i], lista[j]] = [lista[j], lista[i]];
    }
    return lista;
}

function siguientePalabra()
{
    const palabra = obtenerPalabraAleatoria();
    if (palabra === null)
    {
        metaPreparada = Math.max(historial.length, metaPreparada - 1);
        if (colaNivel.length > 0)
        {
            siguientePalabra();
            return;
        }
        estadoPartida = "ganada";
        pantalla = "juego";
        dibujar();
        return;
    }
    palabraActual = palabra;
    letrasAdivinadas = [];
    letrasIncorrectas = [];
    letrasUsadas = [];
    errores = 0;
    tiempoRevelado = {};
    teclaPulsada = {};
    tiempoError = -10000;
    estadoPartida = "jugando";
    pantalla = "juego";
    console.log("Palabra:", palabraActual, "| Categoría:", categoriaSeleccionada, "| Nivel:", NIVELES[nivelActual]);
    dibujar();
}

function seleccionarLetra(letra)
{
    if (estadoPartida !== "jugando" || letrasUsadas.includes(letra)) return;
    letrasUsadas.push(letra);
    teclaPulsada[letra] = performance.now();
    const letraMinuscula = letra.toLowerCase();

    if (palabraActual.includes(letraMinuscula))
    {
        letrasAdivinadas.push(letraMinuscula);
        tiempoRevelado[letraMinuscula] = performance.now();
        const completa = palabraActual.split("").every(c => letrasAdivinadas.includes(c));
        if (completa)
        {
            estadoPartida = "ganada";
            historial.push({ palabra: palabraActual, nivel: nivelActual });
            if (historial.length >= metaActual()) sonidoNivel();
            else sonidoPalabra();
        }
        else
        {
            sonidoAcierto();
        }
    }
    else
    {
        letrasIncorrectas.push(letra);
        errores++;
        segadorP = Math.min(errores, 4) / 4;
        tiempoError = performance.now();
        sonidoError();
        if (errores >= MAX_ERRORES)
        {
            estadoPartida = "pateando";
            tiempoPatada = performance.now();
            sonidoPatadaCompleta();
        }
    }
    dibujar();
}

function irAlMenu() 
{
    eliminarPartidaPendiente();
    categoriaSeleccionada = "";
    modoJuego = "";
    mostrarDificultades = false;
    nivelSeleccionado = "Fácil";
    pantalla = "niveles";
    dibujar();
}

function terminarJuego() 
{
    pantalla = "fin";
    crearConfeti();
    sonidoVictoria();
    dibujar();
}

// ================== AYUDAS DE DIBUJO ==================
function limitar(v, min, max)
{
    return Math.max(min, Math.min(max, v));
}

function hexARgb(hex)
{
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mezclarColor(c1, c2, t)
{
    const a = hexARgb(c1), b = hexARgb(c2);
    const r = Math.round(a[0] + (b[0] - a[0]) * t);
    const g = Math.round(a[1] + (b[1] - a[1]) * t);
    const bl = Math.round(a[2] + (b[2] - a[2]) * t);
    return "rgb(" + r + "," + g + "," + bl + ")";
}

function rr(x, y, ancho, alto, radio)
{
    ctx.beginPath();
    ctx.roundRect(x, y, ancho, alto, radio);
}

function dentro(px, py, x, y, ancho, alto)
{
    return px >= x && px <= x + ancho && py >= y && py <= y + alto;
}

function espaciado(px)
{
    if ("letterSpacing" in ctx) ctx.letterSpacing = px + "px";
}

function texto(contenido, x, y, tamano, color, negrita = false, alineacion = "center")
{
    ctx.fillStyle = color;
    ctx.font = (negrita ? "bold " : "") + tamano + "px " + FUENTE;
    ctx.textAlign = alineacion;
    ctx.textBaseline = "alphabetic";
    ctx.fillText(contenido, x, y);
}

function textoMedio(contenido, x, y, tamano, color, negrita = false, alineacion = "center")
{
    ctx.fillStyle = color;
    ctx.font = (negrita ? "bold " : "") + tamano + "px " + FUENTE;
    ctx.textAlign = alineacion;
    ctx.textBaseline = "middle";
    ctx.fillText(contenido, x, y);
    ctx.textBaseline = "alphabetic";
}

function etiqueta(contenido, x, y, tamano, color, alineacion = "left")
{
    espaciado(2);
    texto(contenido, x, y, tamano, color, true, alineacion);
    espaciado(0);
}

function textoDegradado(contenido, x, y, tamano, colores, ancho, resplandor)
{
    const g = ctx.createLinearGradient(x - ancho / 2, 0, x + ancho / 2, 0);
    colores.forEach((c, i) => g.addColorStop(i / (colores.length - 1), c));
    ctx.save();
    ctx.shadowColor = resplandor || "rgba(99,102,241,0.55)";
    ctx.shadowBlur = 28;
    texto(contenido, x, y, tamano, g, true);
    ctx.restore();
}

function panel(x, y, ancho, alto, radio, intensidad)
{
    const k = intensidad || 1;
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 14;
    const g = ctx.createLinearGradient(0, y, 0, y + alto);
    g.addColorStop(0, "rgba(255,255,255," + (0.13 * k) + ")");
    g.addColorStop(1, "rgba(255,255,255," + (0.05 * k) + ")");
    ctx.fillStyle = g;
    rr(x, y, ancho, alto, radio);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = "rgba(255,255,255,0.16)";
    ctx.lineWidth = 1.5;
    rr(x + 0.75, y + 0.75, ancho - 1.5, alto - 1.5, radio);
    ctx.stroke();
}

// ---------- Botones ----------
const ESQUEMAS = {
    azul: ["#818CF8", "#4F46E5", "rgba(99,102,241,0.75)"],
    verde: ["#4ADE80", "#16A34A", "rgba(34,197,94,0.75)"],
    gris: ["#94A3B8", "#475569", "rgba(148,163,184,0.55)"],
    rojo: ["#FB7185", "#DC2626", "rgba(244,63,94,0.75)"]
};

function dibujarBoton(contenido, x, y, ancho, alto, esquema, accion, tam)
{
    const c = ESQUEMAS[esquema] || ESQUEMAS.azul;
    const hover = dentro(mouseX, mouseY, x, y, ancho, alto);
    const presionado = hover && mouseAbajo;
    const dy = presionado ? 2 : (hover ? -2 : 0);
    const radio = Math.min(18, alto / 2.4);

    ctx.save();
    ctx.shadowColor = hover ? c[2] : "rgba(0,0,0,0.4)";
    ctx.shadowBlur = hover ? 28 : 16;
    ctx.shadowOffsetY = presionado ? 3 : 8;
    const g = ctx.createLinearGradient(0, y + dy, 0, y + dy + alto);
    g.addColorStop(0, c[0]);
    g.addColorStop(1, c[1]);
    ctx.fillStyle = g;
    rr(x, y + dy, ancho, alto, radio);
    ctx.fill();
    ctx.restore();

    ctx.save();
    rr(x, y + dy, ancho, alto, radio);
    ctx.clip();
    const brillo = ctx.createLinearGradient(0, y + dy, 0, y + dy + alto * 0.55);
    brillo.addColorStop(0, "rgba(255,255,255," + (hover ? 0.38 : 0.26) + ")");
    brillo.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = brillo;
    ctx.fillRect(x, y + dy, ancho, alto * 0.55);
    ctx.restore();

    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.lineWidth = 1.5;
    rr(x + 0.75, y + dy + 0.75, ancho - 1.5, alto - 1.5, radio);
    ctx.stroke();

    const t = tam || 20;
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.35)";
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 1;
    textoMedio(contenido, x + ancho / 2, y + dy + alto / 2 + 1, t, "#FFFFFF", true);
    ctx.restore();

    botones.push({ x, y, ancho, alto, accion });
}

// ---------- Iconos de categorías ----------
const COLORES_CATEGORIA = {
    "Animales": ["#FB923C", "#EA580C"],
    "Colores": ["#F472B6", "#DB2777"],
    "Ciudades": ["#60A5FA", "#2563EB"],
    "Naturaleza": ["#4ADE80", "#16A34A"],
    "Frutas": ["#F87171", "#DC2626"],
    "Ropa y accesorios": ["#A78BFA", "#7C3AED"],
    "Profesiones": ["#FBBF24", "#D97706"],
    "Alimentos": ["#FACC15", "#CA8A04"],
    "Instrumentos": ["#2DD4BF", "#0D9488"],
    "Objetos": ["#94A3B8", "#475569"]
};

function dibujarIconoCategoria(nombre, cx, cy, diametro)
{
    const par = COLORES_CATEGORIA[nombre] || ["#94A3B8", "#475569"];
    ctx.save();
    ctx.shadowColor = par[1];
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 4;
    const g = ctx.createLinearGradient(cx, cy - diametro / 2, cx, cy + diametro / 2);
    g.addColorStop(0, par[0]);
    g.addColorStop(1, par[1]);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, diametro / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = "rgba(255,255,255,0.45)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, diametro / 2 - 1, 0, Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.translate(cx, cy);
    const u = diametro / 64;
    ctx.scale(u, u);
    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    function elipse(x, y, rx, ry, giro)
    {
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, giro || 0, 0, Math.PI * 2);
        ctx.fill();
    }

    function poligono(puntos, relleno)
    {
        ctx.fillStyle = relleno || "#FFFFFF";
        ctx.beginPath();
        puntos.forEach((p, i) => i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]));
        ctx.closePath();
        ctx.fill();
    }

    if (nombre === "Animales")
    {
        elipse(0, 8, 13, 10); elipse(-15, -5, 5, 7, -0.35);
        elipse(-5, -14, 5, 7, -0.1); elipse(5, -14, 5, 7, 0.1); elipse(15, -5, 5, 7, 0.35);
    }
    else if (nombre === "Colores")
    {
        [["#FB7185", -8, -6], ["#FDE047", 8, -6], ["#38BDF8", 0, 9]].forEach(c =>
        {
            ctx.fillStyle = c[0];
            ctx.beginPath();
            ctx.arc(c[1], c[2], 11, 0, Math.PI * 2);
            ctx.fill();
            ctx.lineWidth = 2;
            ctx.strokeStyle = "#FFFFFF";
            ctx.stroke();
        });
    }
    else if (nombre === "Ciudades")
    {
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(-20, -4, 12, 24); ctx.fillRect(-6, -19, 14, 39); ctx.fillRect(10, 3, 11, 17);
        ctx.fillStyle = "rgba(0,0,0,0.28)";
        [[-17, 1], [-17, 9], [-3, -14], [-3, -6], [-3, 2], [-3, 10], [13, 8], [13, 14]].forEach(v => ctx.fillRect(v[0], v[1], 5, 4));
    }
    else if (nombre === "Naturaleza")
    {
        ctx.beginPath();
        ctx.moveTo(-16, 17);
        ctx.bezierCurveTo(-22, -10, 4, -22, 19, -18);
        ctx.bezierCurveTo(21, 2, 5, 21, -16, 17);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "rgba(0,0,0,0.3)"; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(-15, 15); ctx.lineTo(10, -10); ctx.stroke();
    }
    else if (nombre === "Frutas")
    {
        ctx.beginPath();
        ctx.arc(-7, 5, 13, 0, Math.PI * 2);
        ctx.arc(7, 5, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath(); ctx.moveTo(0, -7); ctx.quadraticCurveTo(1, -13, 4, -17); ctx.stroke();
        elipse(10, -12, 8, 4, -0.5);
    }
    else if (nombre === "Ropa y accesorios")
    {
        poligono([[-19, -9], [-8, -19], [-4, -14], [4, -14], [8, -19], [19, -9], [13, -1], [9, -5], [9, 19], [-9, 19], [-9, -5], [-13, -1]]);
    }
    else if (nombre === "Profesiones")
    {
        ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.roundRect(-7, -17, 14, 10, 3); ctx.stroke();
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath(); ctx.roundRect(-20, -9, 40, 29, 6); ctx.fill();
        ctx.strokeStyle = "rgba(0,0,0,0.28)"; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(-20, 3); ctx.lineTo(20, 3); ctx.stroke();
        ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.fillRect(-3, 0, 6, 7);
    }
    else if (nombre === "Alimentos")
    {
        ctx.beginPath(); ctx.arc(0, -2, 19, Math.PI, 0); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "rgba(0,0,0,0.38)";
        ctx.beginPath(); ctx.roundRect(-21, 1, 42, 7, 3.5); ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath(); ctx.roundRect(-19, 10, 38, 9, 4.5); ctx.fill();
    }
    else if (nombre === "Instrumentos")
    {
        elipse(-9, 13, 7, 5, -0.4); elipse(12, 9, 7, 5, -0.4);
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(-3.5, 12); ctx.lineTo(-3.5, -14);
        ctx.moveTo(17.5, 8); ctx.lineTo(17.5, -18);
        ctx.stroke();
        poligono([[-4, -14], [18, -19], [18, -11], [-4, -6]]);
    }
    else if (nombre === "Objetos")
    {
        poligono([[0, -21], [19, -10], [0, 1], [-19, -10]]);
        poligono([[-19, -10], [0, 1], [0, 22], [-19, 11]], "rgba(255,255,255,0.72)");
        poligono([[19, -10], [0, 1], [0, 22], [19, 11]], "rgba(255,255,255,0.48)");
    }
    ctx.restore();
}

function corazon(cx, cy, tam, color, borde)
{
    const s = tam / 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy + s * 0.95);
    ctx.bezierCurveTo(cx - s * 1.7, cy - s * 0.1, cx - s * 0.95, cy - s * 1.45, cx, cy - s * 0.45);
    ctx.bezierCurveTo(cx + s * 0.95, cy - s * 1.45, cx + s * 1.7, cy - s * 0.1, cx, cy + s * 0.95);
    ctx.closePath();
    ctx.fillStyle = color; ctx.fill();
    if (borde)
    {
        ctx.strokeStyle = borde; ctx.lineWidth = 2; ctx.stroke();
    }
}

// ================== FONDO ==================
const estrellasFondo = [];
for (let i = 0; i < 120; i++)
{
    estrellasFondo.push({
        x: Math.random() * W, y: Math.random() * H,
        r: 0.6 + Math.random() * 1.5,
        fase: Math.random() * Math.PI * 2,
        vel: 0.6 + Math.random() * 1.6
    });
}

const orbes = [
    { x: 220, y: 160, r: 480, color: "99,102,241", vx: 0.23, vy: 0.17, alfa: 0.28 },
    { x: 1060, y: 580, r: 520, color: "236,72,153", vx: 0.19, vy: 0.27, alfa: 0.17 },
    { x: 700, y: 60, r: 420, color: "34,211,238", vx: 0.31, vy: 0.21, alfa: 0.13 }
];

const RUTA_FONDO = "imagenes/fondoA1.jpg";
const OSCURECER_FONDO = 0.35;

const imagenFondo = new Image();
let fondoListo = false;

imagenFondo.onload = function ()
{
    fondoListo = true;
};

imagenFondo.onerror = function ()
{
    console.warn("No se pudo cargar la imagen de fondo: " + RUTA_FONDO);
};

imagenFondo.src = RUTA_FONDO;

function dibujarFondoAnimado()
{
    if (fondoListo)
    {
        const escala = Math.max(W / imagenFondo.width, H / imagenFondo.height);
        const ancho = imagenFondo.width * escala;
        const alto = imagenFondo.height * escala;
        ctx.drawImage(imagenFondo, (W - ancho) / 2, (H - alto) / 2, ancho, alto);
        ctx.fillStyle = "rgba(7, 11, 24," + OSCURECER_FONDO + ")";
        ctx.fillRect(0, 0, W, H);
        return;
    }
    const t = ahora / 1000;
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#0A0F24");
    g.addColorStop(0.55, "#131A3D");
    g.addColorStop(1, "#1C1650");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    orbes.forEach(o =>
    {
        const ox = o.x + Math.sin(t * o.vx) * 90;
        const oy = o.y + Math.cos(t * o.vy) * 60;
        const rg = ctx.createRadialGradient(ox, oy, 0, ox, oy, o.r);
        rg.addColorStop(0, "rgba(" + o.color + "," + o.alfa + ")");
        rg.addColorStop(1, "rgba(" + o.color + ",0)");
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, W, H);
    });
    estrellasFondo.forEach(e =>
    {
        const b = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * e.vel + e.fase));
        ctx.fillStyle = "rgba(255,255,255," + (b * 0.7) + ")";
        ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2); ctx.fill();
    });
    const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 1.05);
    v.addColorStop(0, "rgba(0,0,0,0)");
    v.addColorStop(1, "rgba(0,0,0,0.5)");
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, H);
}

// ================== ESCENARIO (CIELO, COLINAS, HORCA Y MUÑECO) ==================

// El cielo cambia de día a atardecer tormentoso según los errores (ambiente: 0 a 1)
function dibujarNube(cx, cy, escala, alfa)
{
    ctx.fillStyle = "rgba(" + Math.round(255 - 120 * ambiente) + "," +
        Math.round(255 - 140 * ambiente) + "," + Math.round(255 - 70 * ambiente) + "," + alfa + ")";
    ctx.beginPath();
    ctx.arc(cx - 22 * escala, cy + 4 * escala, 14 * escala, 0, Math.PI * 2);
    ctx.arc(cx, cy - 6 * escala, 19 * escala, 0, Math.PI * 2);
    ctx.arc(cx + 24 * escala, cy + 2 * escala, 15 * escala, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(cx - 38 * escala, cy + 2 * escala, 76 * escala, 16 * escala, 8 * escala);
    ctx.fill();
}

function dibujarCielo(x, y, ancho, alto)
{
    const t = ahora / 1000;
    const a = ambiente;

    const g = ctx.createLinearGradient(0, y, 0, y + alto);
    g.addColorStop(0, mezclarColor("#38BDF8", "#1E1B4B", a));
    g.addColorStop(0.6, mezclarColor("#7DD3FC", "#7C3AED", a));
    g.addColorStop(1, mezclarColor("#E0F2FE", "#FB923C", a));
    ctx.fillStyle = g;
    ctx.fillRect(x, y, ancho, alto);

    // Estrellas (solo cuando oscurece)
    if (a > 0.35)
    {
        ctx.fillStyle = "rgba(255,255,255," + ((a - 0.35) * 1.2) + ")";
        for (let i = 0; i < 28; i++)
        {
            const sx = x + ((i * 97) % ancho);
            const sy = y + 12 + ((i * 53) % 120);
            ctx.beginPath();
            ctx.arc(sx, sy, 1.2 + (i % 3) * 0.4, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // Sol (se va escondiendo con cada error)
    const sx = x + ancho * 0.8;
    const sy = y + 78 + a * 250;
    const halo = ctx.createRadialGradient(sx, sy, 6, sx, sy, 80);
    halo.addColorStop(0, "rgba(253,230,138,0.85)");
    halo.addColorStop(1, "rgba(253,230,138,0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(sx, sy, 80, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = mezclarColor("#FDE047", "#F97316", a);
    ctx.beginPath();
    ctx.arc(sx, sy, 28, 0, Math.PI * 2);
    ctx.fill();

    // Nubes que se mueven despacio
    [[0.15, 70, 1.0, 9], [0.55, 120, 0.8, 14], [0.9, 52, 0.65, 11]].forEach(function (n)
    {
        const recorrido = ancho + 200;
        const nx = x + ((n[0] * recorrido + t * n[3]) % recorrido) - 100;
        dibujarNube(nx, y + n[1], n[2], 0.92);
    });

    // Colinas
    const baseSuelo = y + alto - 46;

    ctx.fillStyle = mezclarColor("#6EE7B7", "#2E1F55", a);
    ctx.beginPath();
    ctx.moveTo(x, y + alto);
    for (let i = 0; i <= ancho; i += 8)
    {
        ctx.lineTo(x + i, baseSuelo - 46 - 24 * Math.sin(i / 85 + 1.2));
    }
    ctx.lineTo(x + ancho, y + alto);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = mezclarColor("#34D399", "#251A47", a);
    ctx.beginPath();
    ctx.moveTo(x, y + alto);
    for (let i = 0; i <= ancho; i += 8)
    {
        ctx.lineTo(x + i, baseSuelo - 14 - 16 * Math.sin(i / 60 + 3.4));
    }
    ctx.lineTo(x + ancho, y + alto);
    ctx.closePath();
    ctx.fill();

    // Pasto
    const pasto = ctx.createLinearGradient(0, baseSuelo, 0, y + alto);
    pasto.addColorStop(0, mezclarColor("#4ADE80", "#2F2A55", a));
    pasto.addColorStop(1, mezclarColor("#16A34A", "#1A1238", a));
    ctx.fillStyle = pasto;
    ctx.fillRect(x, baseSuelo, ancho, y + alto - baseSuelo);

    // Penumbra al final (se siente más tenso)
    if (a > 0)
    {
        ctx.fillStyle = "rgba(10, 6, 30," + (a * 0.28) + ")";
        ctx.fillRect(x, y, ancho, alto);
    }
}

// Banco de madera
function dibujarBanco(cx, yTop)
{
    // Patas
    [-50, 50].forEach(function (dx)
    {
        const g = ctx.createLinearGradient(cx + dx - 5, 0, cx + dx + 5, 0);
        g.addColorStop(0, "#7A4B24");
        g.addColorStop(0.5, "#B87D45");
        g.addColorStop(1, "#7A4B24");
        ctx.fillStyle = g;
        ctx.strokeStyle = "#4A2C14";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(cx + dx - 5, yTop + 8, 10, 31, 2);
        ctx.fill();
        ctx.stroke();
    });

    // Asiento
    const g = ctx.createLinearGradient(0, yTop, 0, yTop + 13);
    g.addColorStop(0, "#E2AE74");
    g.addColorStop(1, "#A9743F");
    ctx.fillStyle = g;
    ctx.strokeStyle = "#4A2C14";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cx - 66, yTop, 132, 13, 4);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "rgba(74,44,20,0.35)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - 60, yTop + 6.5);
    ctx.lineTo(cx + 60, yTop + 6.5);
    ctx.stroke();
}

// Dibuja brazos o piernas gruesos y redondeados con borde.
// segmentos: [[x1, y1, x2, y2], ...]
function extremidades(segmentos, grosor, color, borde)
{
    ctx.lineCap = "round";

    // Primero el borde de todos y luego el relleno (así no se cruzan los bordes)
    [[borde, grosor + 5], [color, grosor]].forEach(function (capa)
    {
        ctx.strokeStyle = capa[0];
        ctx.lineWidth = capa[1];
        ctx.beginPath();
        segmentos.forEach(function (sg)
        {
            ctx.moveTo(sg[0], sg[1]);
            ctx.lineTo(sg[2], sg[3]);
        });
        ctx.stroke();
    });
}

function suavizar(u)
{
    return u * u * (3 - 2 * u);
}

// Niebla baja que se va espesando con los errores (nivel de 0 a 1)
function dibujarNiebla(nivel)
{
    if (nivel <= 0) return;

    const t = ahora / 1000;

    for (let i = 0; i < 6; i++)
    {
        const nx = 30 + ((i * 70 + t * (8 + i * 2)) % 430);
        ctx.fillStyle = "rgba(215, 220, 240," + (0.05 + 0.1 * nivel) + ")";
        ctx.beginPath();
        ctx.ellipse(nx, 434 + (i % 3) * 6, 70 + i * 6, 9 + (i % 2) * 4, 0, 0, Math.PI * 2);
        ctx.fill();
    }
}

// Forma del ataúd visto desde arriba (k = tamaño)
function formaAtaud(x, y, k)
{
    ctx.beginPath();
    ctx.moveTo(x - 100 * k, y - 14 * k);
    ctx.lineTo(x - 50 * k, y - 30 * k);
    ctx.lineTo(x + 100 * k, y - 20 * k);
    ctx.lineTo(x + 100 * k, y + 20 * k);
    ctx.lineTo(x - 50 * k, y + 30 * k);
    ctx.lineTo(x - 100 * k, y + 14 * k);
    ctx.closePath();
}

// Ataúd abierto (se ve el forro rojo por dentro)
function dibujarAtaud(x, y)
{
    ctx.fillStyle = "rgba(0, 0, 0, 0.38)";
    ctx.beginPath();
    ctx.ellipse(x + 4, y + 30, 112, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.lineJoin = "round";

    const madera = ctx.createLinearGradient(0, y - 28, 0, y + 28);
    madera.addColorStop(0, "#5A3520");
    madera.addColorStop(1, "#24130A");
    ctx.fillStyle = madera;
    ctx.strokeStyle = "#0E0703";
    ctx.lineWidth = 3;
    formaAtaud(x, y, 1);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "rgba(201, 164, 92, 0.75)";
    ctx.lineWidth = 1.5;
    formaAtaud(x, y, 0.93);
    ctx.stroke();

    const forro = ctx.createLinearGradient(0, y - 22, 0, y + 22);
    forro.addColorStop(0, "#8B1A1A");
    forro.addColorStop(1, "#2B0707");
    ctx.fillStyle = forro;
    ctx.strokeStyle = "rgba(0, 0, 0, 0.55)";
    ctx.lineWidth = 2;
    formaAtaud(x, y, 0.82);
    ctx.fill();
    ctx.stroke();

    // Brillo del satín
    ctx.strokeStyle = "rgba(255, 150, 150, 0.18)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 80, y - 8);
    ctx.lineTo(x + 84, y - 6);
    ctx.stroke();
}

// Tapa del ataúd con cruz dorada (dy = qué tan arriba está)
function dibujarTapaAtaud(x, y, dy)
{
    ctx.save();
    ctx.translate(0, dy);
    ctx.lineJoin = "round";

    const madera = ctx.createLinearGradient(0, y - 28, 0, y + 28);
    madera.addColorStop(0, "#6B4226");
    madera.addColorStop(1, "#33200F");

    ctx.fillStyle = madera;
    ctx.strokeStyle = "#0E0703";
    ctx.lineWidth = 3;
    formaAtaud(x, y, 1.02);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "rgba(201, 164, 92, 0.7)";
    ctx.lineWidth = 1.5;
    formaAtaud(x, y, 0.92);
    ctx.stroke();

    // Cruz dorada
    ctx.fillStyle = "#C9A45C";
    ctx.fillRect(x - 28, y - 17, 7, 34);
    ctx.fillRect(x - 40, y - 8, 31, 7);

    // Manijas
    ctx.fillStyle = "#B08D57";
    [-45, 20, 70].forEach(function (dx)
    {
        ctx.fillRect(x + dx, y - 29, 14, 4);
        ctx.fillRect(x + dx, y + 25, 14, 4);
    });

    ctx.restore();
}

function dibujarSegador(nErr, s)
{
    if (nErr < 1) return;

    const t = ahora / 1000;
    const patada = nErr >= MAX_ERRORES;
    const objetivo = Math.min(nErr, 4) / 4;

    let p = segadorP;
    if (patada)
    {
        p = p + (1 - p) * limitar(s / 0.4, 0, 1);
    }

    let x = -50 + 200 * p;
    let escala = 0.65 + 0.35 * p;
    let alfa = limitar(p * 6, 0, 1) * (0.6 + 0.4 * p);
    let suelo = 430 - 22 * (1 - p);
    let elevar = 0;
    let angulo = -0.25;                                 // ángulo de la guadaña (0 = vertical)
    let inclinacion = patada ? 0 : limitar((objetivo - p) * 0.7, 0, 0.25);

    if (patada)
    {
        escala = 1;
        alfa = 1;
        suelo = 430;
        x = 150;

        if (s < 0.5)                                    // echa la guadaña hacia atrás
        {
            const u = suavizar(s / 0.5);
            angulo = -0.25 + (-2.4 + 0.25) * u;
            inclinacion = -0.12 * u;
        }
        else if (s < 0.72)                              // barrido bajo: golpea el banco
        {
            const u = suavizar((s - 0.5) / 0.22);
            angulo = -2.4 - 1.3 * u;
            inclinacion = -0.12 + 0.37 * u;
        }
        else if (s < 1.3)                               // se queda con la guadaña abajo
        {
            angulo = -3.7;
            inclinacion = 0.25 * (1 - (s - 0.72) / 0.58);
        }
        else if (s < 1.9)                               // levita y sube la guadaña por detrás
        {
            const u = suavizar((s - 1.3) / 0.6);
            angulo = -3.7 + 3.6 * u;
            elevar = 48 * u;
        }
        else if (s < 2.25)                              // corte
        {
            const u = (s - 1.9) / 0.35;
            angulo = -0.1 + 1.05 * Math.pow(u, 0.8);
            elevar = 48;
        }
        else                                            // baja otra vez
        {
            const u = suavizar(limitar((s - 2.25) / 0.5, 0, 1));
            angulo = 0.95 - 1.2 * u;
            elevar = 48 * (1 - u);
        }
    }

    const flota = Math.sin(t * 2.2) * 4;

    // Sombra y resplandor rojizo en el suelo
    ctx.save();
    ctx.globalAlpha = alfa;
    ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
    ctx.beginPath();
    ctx.ellipse(x, suelo + 4, 38 * escala, 6 * escala, 0, 0, Math.PI * 2);
    ctx.fill();
    const aura = ctx.createRadialGradient(x, suelo - 70 * escala, 5, x, suelo - 70 * escala, 120 * escala);
    aura.addColorStop(0, "rgba(220, 38, 38," + (0.1 + 0.2 * p) + ")");
    aura.addColorStop(1, "rgba(220, 38, 38, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(x, suelo - 70 * escala, 120 * escala, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = alfa;
    ctx.translate(x, suelo - elevar + flota);
    ctx.rotate(inclinacion);
    ctx.scale(escala, escala);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    const HUESO = "#E7E5E4";
    const PX = 22;      // donde sujeta la guadaña
    const PY = -82;

    // ----- Túnica -----
    const tunica = ctx.createLinearGradient(-40, 0, 40, 0);
    tunica.addColorStop(0, "#07070D");
    tunica.addColorStop(0.7, "#14141F");
    tunica.addColorStop(1, "#262638");
    ctx.fillStyle = tunica;
    ctx.strokeStyle = "#020205";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-20, -112);
    ctx.bezierCurveTo(-36, -80, -42, -40, -40, -4);
    for (let i = 0; i <= 8; i++)
    {
        const hx = -40 + i * 10;
        const hy = (i % 2 === 0 ? 2 : -10) + Math.sin(t * 3 + i) * 2.5;
        ctx.lineTo(hx, hy);
    }
    ctx.bezierCurveTo(42, -40, 36, -80, 20, -112);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Pliegues
    ctx.strokeStyle = "rgba(255, 255, 255, 0.07)";
    ctx.lineWidth = 2;
    [-18, -4, 12, 26].forEach(function (fx)
    {
        ctx.beginPath();
        ctx.moveTo(fx * 0.5, -96);
        ctx.quadraticCurveTo(fx * 1.1, -50, fx * 1.2, -8);
        ctx.stroke();
    });

    // ----- Brazo de atrás con la mano -----
    const dir = 
    { 
        x: Math.sin(angulo), 
        y: -Math.cos(angulo) 
    };
    const mano2 = 
    { 
        x: PX - dir.x * 26, 
        y: PY - dir.y * 26 
    };

    ctx.strokeStyle = "#020205";
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.moveTo(-4, -102);
    ctx.lineTo(mano2.x, mano2.y);
    ctx.stroke();
    ctx.strokeStyle = "#111119";
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(-4, -102);
    ctx.lineTo(mano2.x, mano2.y);
    ctx.stroke();

    // ----- Guadaña -----
    // Palo
    ctx.strokeStyle = "#2B1A0C";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(PX - dir.x * 36, PY - dir.y * 36);
    ctx.lineTo(PX + dir.x * 125, PY + dir.y * 125);
    ctx.stroke();
    ctx.strokeStyle = "#8A5A33";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(PX - dir.x * 36, PY - dir.y * 36);
    ctx.lineTo(PX + dir.x * 125, PY + dir.y * 125);
    ctx.stroke();

    // Hoja curva
    ctx.save();
    ctx.translate(PX + dir.x * 125, PY + dir.y * 125);
    ctx.rotate(angulo);
    ctx.shadowColor = "rgba(147, 197, 253, 0.75)";
    ctx.shadowBlur = 14;
    const hoja = ctx.createLinearGradient(0, -10, 0, 40);
    hoja.addColorStop(0, "#F8FAFC");
    hoja.addColorStop(1, "#7C8CA3");
    ctx.fillStyle = hoja;
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-4, -5);
    ctx.bezierCurveTo(34, -16, 68, 2, 80, 36);
    ctx.bezierCurveTo(60, 14, 32, 6, -4, 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // ----- Brazo de adelante con la mano -----
    ctx.strokeStyle = "#020205";
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.moveTo(10, -102);
    ctx.lineTo(PX, PY);
    ctx.stroke();
    ctx.strokeStyle = "#1A1A28";
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(10, -102);
    ctx.lineTo(PX, PY);
    ctx.stroke();

    // Manos de hueso
    ctx.fillStyle = HUESO;
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 2;
    [[PX, PY], [mano2.x, mano2.y]].forEach(function (m)
    {
        ctx.beginPath();
        ctx.arc(m[0], m[1], 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
    });

    // ----- Capucha y calavera -----
    ctx.fillStyle = tunica;
    ctx.strokeStyle = "#020205";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-26, -106);
    ctx.bezierCurveTo(-38, -142, -14, -172, 10, -170);
    ctx.bezierCurveTo(36, -164, 40, -130, 28, -104);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Interior oscuro de la capucha
    ctx.fillStyle = "#020206";
    ctx.beginPath();
    ctx.ellipse(10, -128, 19, 24, 0.05, 0, Math.PI * 2);
    ctx.fill();

    // Calavera
    const craneo = ctx.createLinearGradient(0, -145, 0, -108);
    craneo.addColorStop(0, "#BDB8B2");
    craneo.addColorStop(1, HUESO);
    ctx.fillStyle = craneo;
    ctx.beginPath();
    ctx.ellipse(11, -128, 13, 16, 0.05, 0, Math.PI * 2);
    ctx.fill();

    // Sombra de la capucha sobre la frente
    const sombraFrente = ctx.createLinearGradient(0, -146, 0, -120);
    sombraFrente.addColorStop(0, "rgba(2, 2, 6, 0.95)");
    sombraFrente.addColorStop(1, "rgba(2, 2, 6, 0)");
    ctx.fillStyle = sombraFrente;
    ctx.beginPath();
    ctx.ellipse(11, -128, 13, 16, 0.05, 0, Math.PI * 2);
    ctx.fill();

    // Cuencas y ojos rojos que brillan
    ctx.fillStyle = "#000000";
    [[6, -131], [17, -131]].forEach(function (o)
    {
        ctx.beginPath();
        ctx.ellipse(o[0], o[1], 3.8, 5, 0, 0, Math.PI * 2);
        ctx.fill();
    });

    const brillo = 0.7 + 0.3 * Math.sin(t * 5);
    ctx.save();
    ctx.shadowColor = "#FF2B2B";
    ctx.shadowBlur = 14 + (patada ? 10 : 0);
    ctx.fillStyle = "rgba(255, 50, 50," + brillo + ")";
    [[6.5, -131], [17.5, -131]].forEach(function (o)
    {
        ctx.beginPath();
        ctx.arc(o[0], o[1], 2.1, 0, Math.PI * 2);
        ctx.fill();
    });
    ctx.restore();

    // Nariz y dientes
    ctx.fillStyle = "#000000";
    ctx.beginPath();
    ctx.moveTo(11.5, -126);
    ctx.lineTo(9, -120);
    ctx.lineTo(14, -120);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(4, -113);
    ctx.lineTo(19, -113);
    for (let i = 0; i < 5; i++)
    {
        ctx.moveTo(5.5 + i * 3.4, -115);
        ctx.lineTo(5.5 + i * 3.4, -110);
    }
    ctx.stroke();

    ctx.restore();

    // Humo frío alrededor (más cuando ya está cerca)
    ctx.save();
    ctx.globalAlpha = alfa * 0.5;
    for (let i = 0; i < 4; i++)
    {
        ctx.fillStyle = "rgba(190, 200, 230, 0.12)";
        ctx.beginPath();
        ctx.ellipse(
            x - 18 + i * 14 + Math.sin(t * 1.6 + i) * 6,
            suelo - 8 - elevar * 0.4,
            26 * escala, 8 * escala, 0, 0, Math.PI * 2
        );
        ctx.fill();
    }
    ctx.restore();
}

// Brillo que se apaga rápido a partir de un momento (para los destellos)
function destello(s, momento)
{
    const d = s - momento;
    return d >= 0 && d < 0.2 ? 1 - d / 0.2 : 0;
}

function dibujarEscena(nErr, s)
{
    const cx = 240;
    const yTop = 392;
    const patada = nErr >= MAX_ERRORES;

    // Sombra bajo el banco
    ctx.fillStyle = "rgba(15, 23, 42, 0.28)";
    ctx.beginPath();
    ctx.ellipse(cx, 434, 82, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Banco (si lo patean sale volando y cae de cabeza)
    ctx.save();
    if (patada)
    {
        const p = Math.max(0, Math.min(1, (s - T_PATADA) / 0.9));
        const e = 1 - Math.pow(1 - p, 2);
        ctx.translate(cx + 85 * e, yTop + 19 - 45 * Math.sin(Math.PI * p));
        ctx.rotate(Math.PI * e);
        ctx.translate(-cx, -(yTop + 19));
    }
    dibujarBanco(cx, yTop);
    ctx.restore();

    // ---- Horca de madera: ya está dibujada desde el inicio ----
    ctx.lineJoin = "round";

    // Base
    ctx.fillStyle = "#6B4423";
    ctx.strokeStyle = "#3E2410";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(68, 428, 56, 10, 3);
    ctx.fill();
    ctx.stroke();

    // Refuerzo diagonal
    extremidades([[96, 176, 142, 130]], 9, "#B7773F", "#4A2C14");

    // Poste
    let gp = ctx.createLinearGradient(87, 0, 103, 0);
    gp.addColorStop(0, "#7A4B24");
    gp.addColorStop(0.5, "#CD925A");
    gp.addColorStop(1, "#7A4B24");
    ctx.fillStyle = gp;
    ctx.strokeStyle = "#4A2C14";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(87, 118, 16, 316, 4);
    ctx.fill();
    ctx.stroke();

    // Viga
    let gv = ctx.createLinearGradient(0, 117, 0, 135);
    gv.addColorStop(0, "#D49B63");
    gv.addColorStop(1, "#8A5A2E");
    ctx.fillStyle = gv;
    ctx.beginPath();
    ctx.roundRect(87, 117, cx - 87 + 14, 17, 4);
    ctx.fill();
    ctx.stroke();

    // Gancho de la soga
    ctx.fillStyle = "#475569";
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, 134, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Balanceo del muñeco después de la patada
    // Balanceo y caída del muñeco
    let caida = 0;
    let giro = 0;
    let entradaAtaud = 0;

    if (patada)
    {
        const t = Math.max(0, s - T_PATADA - 0.15);

        caida = 20 * Math.min(1, t / 0.2);
        giro = 0.25 * Math.exp(-1.1 * t) * Math.sin(7 * t);

        // El personaje cae dentro del ataúd
        if (s >= 2.25)
        {
            const progreso = Math.max(0, Math.min(1, (s - 2.25) / 0.65));

            entradaAtaud = suavizar(progreso);
            caida += 140 * entradaAtaud;
        }
    }

    ctx.save();
    ctx.translate(cx, 130);
    ctx.rotate(giro);
    ctx.translate(-cx, -130);

    // Soga (aparece junto con la cabeza): café con hebras claras
    if (nErr >= 4 && !(patada && s >= 2.25))
    {
        ctx.lineCap = "round";
        ctx.strokeStyle = "#8B5E1A";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(cx, 130);
        ctx.lineTo(cx, 272 + caida);
        ctx.stroke();

        ctx.strokeStyle = "#D6A94F";
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(cx, 130);
        ctx.lineTo(cx, 272 + caida);
        ctx.stroke();
        ctx.setLineDash([]);
    }

    ctx.translate(0, caida);
    // El personaje se hace más pequeño y desaparece dentro del ataúd
    if (entradaAtaud > 0)
    {
        const escala = 1 - (0.25 * entradaAtaud);

        ctx.translate(cx, 300);
        ctx.scale(escala, escala);
        ctx.translate(-cx, -300);

        ctx.globalAlpha = 1 - entradaAtaud;
    }
    // Colores del muñeco
    const CONTORNO = "#1E293B";
    const PIEL = "#F8C99B";
    const CAMISA = "#FBBF24";
    const PANTALON = "#2563EB";
    const PANTALON_BORDE = "#1E3A8A";
    const ZAPATOS = "#78350F";
    const PELO = "#4B2E1A";

    ctx.lineJoin = "round";

    // 1. Las patas (pantalón y zapatos)
    if (nErr >= 1)
    {
        extremidades(
            [[cx - 8, 336, cx - 14, 380], [cx + 8, 336, cx + 14, 380]],
            13, PANTALON, PANTALON_BORDE
        );

        ctx.fillStyle = ZAPATOS;
        ctx.strokeStyle = CONTORNO;
        ctx.lineWidth = 2.5;
        [-1, 1].forEach(function (lado)
        {
            ctx.beginPath();
            ctx.ellipse(cx + lado * 17, 386, 12, 6, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        });
    }

    // 2. El cuerpo (camisa con cinturón)
    if (nErr >= 2)
    {
        ctx.fillStyle = CAMISA;
        ctx.strokeStyle = CONTORNO;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(cx - 21, 287, 42, 56, 14);
        ctx.fill();
        ctx.stroke();

        // Cinturón
        ctx.fillStyle = CONTORNO;
        ctx.beginPath();
        ctx.roundRect(cx - 21, 334, 42, 8, 3);
        ctx.fill();

        // Botones
        ctx.fillStyle = "#B45309";
        [302, 316].forEach(function (y)
        {
            ctx.beginPath();
            ctx.arc(cx, y, 2, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    // 3. Brazos y cuello
    if (nErr >= 3)
    {
        // Cuello
        ctx.fillStyle = PIEL;
        ctx.strokeStyle = CONTORNO;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(cx - 5, 268, 10, 24, 4);
        ctx.fill();
        ctx.stroke();

        // Brazos con manga
        extremidades(
            [[cx - 19, 298, cx - 34, 332], [cx + 19, 298, cx + 34, 332]],
            11, CAMISA, CONTORNO
        );

        // Manos
        ctx.fillStyle = PIEL;
        ctx.strokeStyle = CONTORNO;
        ctx.lineWidth = 2.5;
        [-1, 1].forEach(function (lado)
        {
            ctx.beginPath();
            ctx.arc(cx + lado * 35, 337, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        });
    }

    // 4. La cabeza (con el nudo de la soga en el cuello)
    if (nErr >= 4)
    {
        // Nudo de la soga
        ctx.strokeStyle = "#8B5E1A";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.ellipse(cx, 279, 10, 4.5, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Orejas
        ctx.fillStyle = PIEL;
        ctx.strokeStyle = CONTORNO;
        ctx.lineWidth = 2.5;
        [-1, 1].forEach(function (lado)
        {
            ctx.beginPath();
            ctx.arc(cx + lado * 21, 251, 4.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        });

        // Cara
        ctx.beginPath();
        ctx.arc(cx, 249, 21, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Pelo con fleco
        ctx.fillStyle = PELO;
        ctx.beginPath();
        ctx.arc(cx, 249, 21, Math.PI, Math.PI * 2);
        ctx.quadraticCurveTo(cx + 8, 237, cx, 241);
        ctx.quadraticCurveTo(cx - 10, 235, cx - 21, 249);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Mejillas
        ctx.fillStyle = "rgba(244, 114, 182, 0.45)";
        [-1, 1].forEach(function (lado)
        {
            ctx.beginPath();
            ctx.arc(cx + lado * 12, 257, 3.5, 0, Math.PI * 2);
            ctx.fill();
        });

        ctx.strokeStyle = CONTORNO;
        ctx.fillStyle = CONTORNO;
        ctx.lineWidth = 2.2;

        if (patada && s > T_PATADA + 0.15)
        {
            // Ojos de X
            ctx.beginPath();
            [-1, 1].forEach(function (lado)
            {
                const ox = cx + lado * 7;
                ctx.moveTo(ox - 3.5, 246.5); ctx.lineTo(ox + 3.5, 253.5);
                ctx.moveTo(ox + 3.5, 246.5); ctx.lineTo(ox - 3.5, 253.5);
            });
            ctx.stroke();

            // Boca abierta
            ctx.beginPath();
            ctx.ellipse(cx, 261, 3.5, 4.5, 0, 0, Math.PI * 2);
            ctx.fill();
        }
        else
        {
            // Ojos preocupados
            [-1, 1].forEach(function (lado)
            {
                ctx.beginPath();
                ctx.arc(cx + lado * 7, 250, 2.6, 0, Math.PI * 2);
                ctx.fill();
            });

            // Cejas
            ctx.beginPath();
            ctx.moveTo(cx - 11, 244.5); ctx.lineTo(cx - 4, 243);
            ctx.moveTo(cx + 11, 244.5); ctx.lineTo(cx + 4, 243);
            ctx.stroke();

            // Boca (preocupada)
            ctx.beginPath();
            ctx.arc(cx, 266, 5, Math.PI * 1.15, Math.PI * 1.85);
            ctx.stroke();
        }
    }

    ctx.restore();
    // Ataúd: aparece después de que La Muerte corta la cuerda
    if (patada && s >= 2.25)
    {
        const xAtaud = cx;
        const yAtaud = 414;

        // Dibujar el ataúd abierto
        dibujarAtaud(xAtaud, yAtaud);

        // Animación de cierre de la tapa
        const progreso = Math.max(0, Math.min(1, (s - 2.25) / 0.65));
        const cierre = suavizar(progreso);

        // La tapa comienza elevada y baja poco a poco
        const dy = -65 * (1 - cierre);

        dibujarTapaAtaud(xAtaud, yAtaud, dy);
    }

    // Alguien entra, patea el banco y se va
    // Niebla que aumenta con los errores
    dibujarNiebla(nErr / MAX_ERRORES);

    // La Muerte aparece y realiza la animación
    dibujarSegador(nErr, s);
}

// Marco con el cielo y la escena dentro
function dibujarEscenario(x, y, ancho, alto, nErr, s)
{

    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.5)";
    ctx.shadowBlur = 36;
    ctx.shadowOffsetY = 16;
    ctx.fillStyle = "#0F172A";
    rr(x, y, ancho, alto, 26);
    ctx.fill();
    ctx.restore();

    ctx.save();
    rr(x, y, ancho, alto, 26);
    ctx.clip();

    dibujarCielo(x, y, ancho, alto);

    ctx.save();
    ctx.translate(x + 95, y + 2);
    ctx.scale(1.2, 1.2);
    ctx.translate(-60, -110);
    dibujarEscena(nErr, s);
    ctx.restore();

    ctx.restore();

    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 2;
    rr(x + 1, y + 1, ancho - 2, alto - 2, 25);
    ctx.stroke();
}

// ================== CONTROLES DE SONIDO ==================

// Botones para silenciar la música y los efectos (esquina superior derecha)
function dibujarControlesSonido() 
{
    const controles = [
        { x: 1160, tipo: "musica", activo: musicaActiva, accion: alternarMusica },
        { x: 1212, tipo: "efectos", activo: efectosActivos, accion: alternarEfectos }
    ];

    controles.forEach(function (c) {

        const y = 24;
        const r = 22;
        const cx = c.x + r;
        const cy = y + r;
        const hover = dentro(mouseX, mouseY, c.x, y, r * 2, r * 2);

        ctx.save();
        ctx.shadowColor = "rgba(0,0,0,0.4)";
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = 5;
        ctx.fillStyle = hover ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.12)";
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.strokeStyle = "rgba(255,255,255,0.3)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, r - 0.75, 0, Math.PI * 2);
        ctx.stroke();

        const color = c.activo ? "#F1F5F9" : "rgba(241,245,249,0.45)";
        ctx.fillStyle = color;
        ctx.strokeStyle = color;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        if (c.tipo === "musica") {
            // Nota musical
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.ellipse(cx - 4, cy + 7, 5.5, 4, -0.4, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(cx + 0.8, cy + 6);
            ctx.lineTo(cx + 0.8, cy - 9);
            ctx.quadraticCurveTo(cx + 7, cy - 6, cx + 8, cy);
            ctx.stroke();
        } else {
            // Altavoz con ondas
            ctx.beginPath();
            ctx.moveTo(cx - 11, cy - 4);
            ctx.lineTo(cx - 6, cy - 4);
            ctx.lineTo(cx, cy - 10);
            ctx.lineTo(cx, cy + 10);
            ctx.lineTo(cx - 6, cy + 4);
            ctx.lineTo(cx - 11, cy + 4);
            ctx.closePath();
            ctx.fill();
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.arc(cx + 1, cy, 6, -0.9, 0.9);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(cx + 1, cy, 10.5, -0.9, 0.9);
            ctx.stroke();
        }

        // Tachado rojo si está silenciado
        if (!c.activo) {
            ctx.strokeStyle = "#F87171";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(cx - 12, cy + 12);
            ctx.lineTo(cx + 12, cy - 12);
            ctx.stroke();
        }

        botones.push({ x: c.x, y: y, ancho: r * 2, alto: r * 2, accion: c.accion });
    });
}
// ================== AVISOS (reemplazan a alert) ==================
let avisoTexto = "";
let avisoHasta = 0;

// ================== PIEZAS DE LA PANTALLA DE JUEGO ==================

// Etiqueta redondeada (categoría o nivel). Devuelve su ancho.
function chip(x, y, contenido, tipo, dato)
{
    ctx.font = "bold 18px " + FUENTE;
    const anchoTexto = ctx.measureText(contenido).width;
    const anchoIcono = 34;
    const ancho = anchoTexto + 44 + anchoIcono * (tipo === "icono" ? 1 : 0.55);
    const alto = 46;

    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.35)";
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 5;
    ctx.fillStyle = "rgba(255,255,255,0.10)";
    rr(x, y, ancho, alto, 23);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = tipo === "punto" ? dato : "rgba(255,255,255,0.22)";
    ctx.lineWidth = tipo === "punto" ? 2 : 1.5;
    rr(x + 0.75, y + 0.75, ancho - 1.5, alto - 1.5, 22);
    ctx.stroke();

    let tx = x + 20;

    if (tipo === "icono")
    {
        dibujarIconoCategoria(dato, x + 27, y + alto / 2, 34);
        tx = x + 52;
    }
    else if (tipo === "punto")
    {
        ctx.fillStyle = dato;
        ctx.beginPath();
        ctx.arc(x + 24, y + alto / 2, 7, 0, Math.PI * 2);
        ctx.fill();
        tx = x + 40;
    }

    textoMedio(contenido, tx, y + alto / 2 + 1, 18, "#F1F5F9", true, "left");

    return ancho;
}

// Barra de progreso: un segmento por palabra de la meta
function dibujarProgreso(x, y, ancho)
{
    const meta = metaActual();
    const gap = 8;
    const anchoSeg = (ancho - gap * (meta - 1)) / meta;

    etiqueta("PALABRAS", x, y - 10, 13, "#94A3B8");
    texto(historial.length + " / " + meta, x + ancho, y - 8, 17, "#F8FAFC", true, "right");

    for (let i = 0; i < meta; i++)
    {
        const sx = x + i * (anchoSeg + gap);
        const lleno = i < historial.length;

        if (lleno)
        {
            const color = COLORES_NIVEL[historial[i].nivel];
            ctx.save();
            ctx.shadowColor = color;
            ctx.shadowBlur = 10;
            ctx.fillStyle = color;
            rr(sx, y, anchoSeg, 12, 6);
            ctx.fill();
            ctx.restore();
        }
        else
        {
            ctx.fillStyle = "rgba(255,255,255,0.14)";
            rr(sx, y, anchoSeg, 12, 6);
            ctx.fill();
        }
    }
}

// Historial: 5 palabras por columna
function dibujarHistorial(x, y, ancho, alto, tam, filasPorColumna)
{
    panel(x, y, ancho, alto, 22);

    etiqueta("HISTORIAL", x + 24, y + 34, 14, "#94A3B8");

    texto(
        historial.length + " / " + metaActual(),
        x + ancho - 24,
        y + 30,
        17,
        "#F8FAFC",
        true,
        "right"
    );

    const filas = filasPorColumna || 5;
    const total = metaActual();

    // Calcular automáticamente las columnas necesarias
    const columnas = Math.ceil(total / filas);

    const margen = 24;
    const gapX = 10;
    const anchoCol = (ancho - margen * 2 - gapX * (columnas - 1)) / columnas;
    const altoFila = tam + 8;

    for (let i = 0; i < total; i++)
    {
        const col = Math.floor(i / filas);
        const fila = i % filas;

        const px = x + margen + col * (anchoCol + gapX);
        const py = y + 52 + fila * (altoFila + 5);

        const registro = historial[i];

        ctx.fillStyle = registro
            ? "rgba(255,255,255,0.09)"
            : "rgba(255,255,255,0.03)";

        rr(px, py, anchoCol, altoFila, altoFila / 2);
        ctx.fill();

        if (registro)
        {
            const centroY = py + altoFila / 2;

            // Indicador del nivel
            ctx.fillStyle = COLORES_NIVEL[registro.nivel];
            ctx.beginPath();
            ctx.arc(px + 15, centroY, 5, 0, Math.PI * 2);
            ctx.fill();

            const inicioTexto = px + 27;
            const anchoTexto = anchoCol - 35;

            ctx.save();

            // Limitar texto al recuadro
            ctx.beginPath();
            ctx.rect(inicioTexto, py, anchoTexto, altoFila);
            ctx.clip();

            let tamTexto = Math.max(8, Math.min(tam, anchoTexto * 0.65));

            ctx.textAlign = "left";
            ctx.textBaseline = "middle";

            do
            {
                ctx.font = `500 ${tamTexto}px Arial`;

                if (ctx.measureText(registro.palabra).width <= anchoTexto)
                {
                    break;
                }

                tamTexto--;
            } while (tamTexto > 8);

            textoMedio(
                registro.palabra,
                inicioTexto,
                centroY + 1,
                tamTexto,
                "#F1F5F9",
                false,
                "left"
            );

            ctx.restore();
        }
        else
        {
            textoMedio(
                String(i + 1),
                px + anchoCol / 2,
                py + altoFila / 2 + 1,
                tam - 2,
                "rgba(255,255,255,0.25)",
                true
            );
        }
    }
}

// La palabra en casillas
function dibujarPalabra(cx, yTop, anchoDisponible)
{
    const n = palabraActual.length;
    const gap = 10;
    const ancho = Math.min(74, (anchoDisponible - gap * (n - 1)) / n);
    const alto = Math.min(96, ancho * 1.3);
    const inicioX = cx - (n * ancho + (n - 1) * gap) / 2;

    for (let i = 0; i < n; i++)
    {
        const letra = palabraActual[i];
        const x = inicioX + i * (ancho + gap);
        const adivinada = letrasAdivinadas.includes(letra);
        const mostrarPerdida = estadoPartida === "perdida" && !adivinada;

        ctx.save();

        // Efecto "pop" al descubrir la letra
        if (adivinada && tiempoRevelado[letra])
        {
            const u = limitar((ahora - tiempoRevelado[letra]) / 380, 0, 1);
            const escala = 1 + 0.28 * Math.sin(Math.PI * u) * (1 - u * 0.4);
            ctx.translate(x + ancho / 2, yTop + alto / 2);
            ctx.scale(escala, escala);
            ctx.translate(-(x + ancho / 2), -(yTop + alto / 2));
        }

        if (adivinada || mostrarPerdida)
        {
            const verde = adivinada;
            ctx.shadowColor = verde ? "rgba(52,211,153,0.6)" : "rgba(248,113,113,0.5)";
            ctx.shadowBlur = 16;
            const g = ctx.createLinearGradient(0, yTop, 0, yTop + alto);
            g.addColorStop(0, verde ? "#34D399" : "#F87171");
            g.addColorStop(1, verde ? "#059669" : "#DC2626");
            ctx.fillStyle = g;
            rr(x, yTop, ancho, alto, 14);
            ctx.fill();
            ctx.shadowBlur = 0;

            ctx.strokeStyle = "rgba(255,255,255,0.45)";
            ctx.lineWidth = 1.5;
            rr(x + 0.75, yTop + 0.75, ancho - 1.5, alto - 1.5, 13);
            ctx.stroke();

            ctx.save();
            ctx.shadowColor = "rgba(0,0,0,0.35)";
            ctx.shadowBlur = 4;
            ctx.shadowOffsetY = 2;
            textoMedio(letra.toUpperCase(), x + ancho / 2, yTop + alto / 2 + 2, alto * 0.56, "#FFFFFF", true);
            ctx.restore();
        }
        else
        {
            ctx.fillStyle = "rgba(255,255,255,0.07)";
            rr(x, yTop, ancho, alto, 14);
            ctx.fill();
            ctx.strokeStyle = "rgba(255,255,255,0.22)";
            ctx.lineWidth = 1.5;
            rr(x + 0.75, yTop + 0.75, ancho - 1.5, alto - 1.5, 13);
            ctx.stroke();

            // Rayita inferior
            ctx.strokeStyle = "rgba(129,140,248,0.9)";
            ctx.lineWidth = 3;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(x + ancho * 0.25, yTop + alto - 14);
            ctx.lineTo(x + ancho * 0.75, yTop + alto - 14);
            ctx.stroke();
        }

        ctx.restore();
    }
}

// Corazones de vida
function dibujarVidas(xDerecha, y)
{
    etiqueta("VIDAS", xDerecha - 5 * 38 - 14, y + 4, 13, "#94A3B8", "right");

    for (let i = 0; i < MAX_ERRORES; i++)
    {
        const cx = xDerecha - 17 - (MAX_ERRORES - 1 - i) * 38;
        const perdida = i < errores;

        if (perdida)
        {
            // El último corazón perdido "late" al romperse
            const u = limitar((ahora - tiempoError) / 400, 0, 1);
            const ultimo = i === errores - 1;
            const escala = ultimo ? 1 + 0.35 * (1 - u) : 1;
            ctx.save();
            ctx.translate(cx, y);
            ctx.scale(escala, escala);
            corazon(0, 0, 24, "rgba(255,255,255,0.12)", "rgba(255,255,255,0.22)");
            ctx.restore();
        }
        else
        {
            ctx.save();
            ctx.shadowColor = "rgba(251,113,133,0.7)";
            ctx.shadowBlur = 12;
            corazon(cx, y, 24, "#FB7185", "#FFE4E6");
            ctx.restore();
        }
    }
}

// Teclado A-Z (plateado; verde si acierta, rojo si falla)
function dibujarTeclado()
{
    const letras = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const columnas = 13;
    const ancho = 80;
    const alto = 58;
    const gap = 10;

    const inicioX = (W - (columnas * ancho + (columnas - 1) * gap)) / 2;
    const inicioY = 536;

    for (let i = 0; i < letras.length; i++)
    {
        const letra = letras[i];
        const x = inicioX + (i % columnas) * (ancho + gap);
        const y = inicioY + Math.floor(i / columnas) * (alto + gap + 4);

        const usada = letrasUsadas.includes(letra);
        const acierto = usada && palabraActual.includes(letra.toLowerCase());
        const hover = !usada && dentro(mouseX, mouseY, x, y, ancho, alto);
        const presionada = hover && mouseAbajo;

        let arriba, abajo, borde, colorTexto, canto;

        if (usada)
        {
            arriba = acierto ? "#4ADE80" : "#FB7185";
            abajo = acierto ? "#16A34A" : "#DC2626";
            borde = acierto ? "#15803D" : "#B91C1C";
            canto = acierto ? "#14532D" : "#7F1D1D";
            colorTexto = "#FFFFFF";
        }
        else
        {
            arriba = hover ? "#FFFFFF" : "#F1F5F9";
            abajo = "#B6C2D3";
            borde = "#8896AB";
            canto = "#64748B";
            colorTexto = "#1E293B";
        }

        // Las teclas usadas se ven "hundidas"; al pasar el mouse "suben"
        const hundida = usada || presionada;
        const dy = usada ? 5 : (presionada ? 4 : (hover ? -3 : 0));
        const profundidad = hundida ? 1 : 6;

        // Canto (le da relieve 3D)
        ctx.fillStyle = canto;
        rr(x, y + dy + profundidad, ancho, alto, 13);
        ctx.fill();

        // Destello cuando se presiona
        const tPulso = teclaPulsada[letra] ? (ahora - teclaPulsada[letra]) / 450 : 1;
        ctx.save();
        if (tPulso < 1)
        {
            ctx.shadowColor = acierto ? "rgba(74,222,128,0.9)" : "rgba(251,113,133,0.9)";
            ctx.shadowBlur = 30 * (1 - tPulso);
        }
        else if (hover)
        {
            ctx.shadowColor = "rgba(129,140,248,0.7)";
            ctx.shadowBlur = 18;
        }

        const g = ctx.createLinearGradient(0, y + dy, 0, y + dy + alto);
        g.addColorStop(0, arriba);
        g.addColorStop(1, abajo);
        ctx.fillStyle = g;
        rr(x, y + dy, ancho, alto, 13);
        ctx.fill();
        ctx.restore();

        ctx.strokeStyle = borde;
        ctx.lineWidth = 1.5;
        rr(x + 0.75, y + dy + 0.75, ancho - 1.5, alto - 1.5, 12);
        ctx.stroke();

        textoMedio(letra, x + ancho / 2, y + dy + alto / 2 + 2, 26, colorTexto, true);

        if (!usada)
        {
            botones.push({
                x: x,
                y: y,
                ancho: ancho,
                alto: alto,
                sinClic: true,      // las letras tienen su propio sonido
                accion: function ()
                {
                    seleccionarLetra(letra);
                }
            });
        }
    }

    texto("Haz clic en las letras o escribe con tu teclado", W / 2, 700, 15, "rgba(255,255,255,0.4)");
}

function dibujarResultado()
{
    if (estadoPartida === "perdida")
    {
        // Oscurecer el fondo del juego
        ctx.save();
        ctx.fillStyle = "rgba(2, 6, 23, 0.78)";
        ctx.fillRect(0, 0, W, H);
        ctx.restore();

        // Ventana centrada
        const ancho = 600;
        const alto = 360;
        const x = (W - ancho) / 2;
        const y = (H - alto) / 2;

        panel(x, y, ancho, alto, 28, 1.5);

        // Título de derrota
        textoDegradado(
            "¡HAS PERDIDO!",
            W / 2,
            y + 60,
            38,
            ["#FB7185", "#F43F5E", "#FB923C"],
            350,
            "rgba(244,63,94,0.7)"
        );

        // Mensaje
        texto(
            "Esta vez no lograste adivinar la palabra",
            W / 2,
            y + 105,
            17,
            "#CBD5E1"
        );

        // Resultado de la partida
        textoDegradado(
            "RESULTADO: " + historial.length + " de " + metaActual() + " palabras",
            W / 2,
            y + 145,
            22,
            ["#FDE68A", "#FBBF24", "#F59E0B"],
            450,
            "rgba(251,191,36,0.4)"
        );

        // Mostrar la palabra solamente si presionó el botón
        if (mostrarPalabraPerdida)
        {
            etiqueta(
                "LA PALABRA ERA",
                W / 2,
                y + 190,
                13,
                "#94A3B8",
                "center"
            );

            textoDegradado(
                palabraActual.toUpperCase(),
                W / 2,
                y + 235,
                30,
                ["#FDE68A", "#FBBF24", "#F59E0B"],
                350,
                "rgba(251,191,36,0.5)"
            );
        }
        else
        {
            // Botón para descubrir la palabra
            dibujarBoton(
                "DESCUBRIR PALABRA",
                W / 2 - 160,
                y + 175,
                320,
                48,
                "azul",
                function ()
                {
                    mostrarPalabraPerdida = true;
                },
                17
            );
        }

        // Botones inferiores
        dibujarBoton(
            "JUGAR DE NUEVO",
            W / 2 - 260,
            y + 290,
            240,
            48,
            "verde",
            jugarDeNuevo,
            17
        );

        dibujarBoton(
            "MENÚ PRINCIPAL",
            W / 2 + 20,
            y + 290,
            240,
            48,
            "gris",
            salirAlMenuDeCategorias,
            17
        );

        return;
    }

    // Palabra adivinada
    // Palabra adivinada
    const completadas = historial.length;
    const meta = metaActual();

    let titulo = "¡CORRECTO!";
    let detalle = "Palabras completadas: " + completadas + " de " + meta;
    let textoBoton = "SIGUIENTE PALABRA";
    let mostrarMenu = false;
    let accion = siguientePalabra;

    // MODO INDIVIDUAL
    if (modoJuego === "individual")
    {
        if (completadas >= meta)
        {
            titulo = "¡COMPLETASTE TODAS LAS PALABRAS!";
            detalle = "Palabras completadas: " + completadas + " de " + meta;
            textoBoton = "VER RESULTADO FINAL";
            accion = terminarJuego;
        }
        else if (completadas % PALABRAS_POR_RONDA === 0)
        {
            mostrarMenu = true;

            const ronda = completadas / PALABRAS_POR_RONDA;

            titulo = "¡RONDA " + ronda + " COMPLETADA!";
            detalle = "Has completado " + completadas + " de " + meta + " palabras";
            textoBoton = "SIGUIENTE RONDA";

            // Continúa con la misma dificultad y las palabras restantes
            accion = siguientePalabra;
        }
    }
    else
    {
        // MODO COMPLETO
        if (completadas >= meta)
        {
            if (nivelActual < 2)
            {
                mostrarMenu = true;

                titulo = "¡NIVEL " + NIVELES[nivelActual].toUpperCase() + " COMPLETADO!";
                detalle = "Sigue el nivel " + NIVELES[nivelActual + 1] + " (" + completadas + " de " + meta + ")";
                textoBoton = "SIGUIENTE NIVEL";

                accion = function ()
                {
                    nivelActual++;
                    prepararNivel();
                    siguientePalabra();
                };
            }
            else
            {
                titulo = "¡COMPLETASTE TODOS LOS NIVELES!";
                detalle = "Palabras completadas: " + completadas + " de " + meta;
                textoBoton = "VER RESULTADO FINAL";
                accion = terminarJuego;
            }
        }
    }

    panel(40, 536, 1200, 156, 26, 1);

    textoDegradado(
        titulo,
        W / 2,
        584,
        40,
        ["#6EE7B7", "#34D399", "#22D3EE"],
        700,
        "rgba(52,211,153,0.45)"
    );

    texto(detalle, W / 2, 616, 19, "#CBD5E1");

    if (mostrarMenu)
    {
        // Botón para continuar
        dibujarBoton(
            textoBoton,
            W / 2 - 280,
            636,
            260,
            46,
            "azul",
            accion,
            17
        );

        // Botón para regresar al menú
        dibujarBoton(
            "MENÚ PRINCIPAL",
            W / 2 + 20,
            636,
            260,
            46,
            "gris",
            irAlMenu,
            17
        );
    }
    else
    {
        // Botón normal para continuar
        dibujarBoton(
            textoBoton,
            W / 2 - 150,
            636,
            300,
            46,
            "azul",
            accion,
            18
        );
    }
}

// ================== PANTALLAS ==================

// Juego
function dibujarJuego()
{
    dibujarBoton("‹ SALIR", 40, 26, 110, 46, "rojo", function ()
    {
        sonidoClic();
        // Si el jugador está a mitad de partida, le preguntamos para no perder el progreso por accidente
        if (estadoPartida === "jugando" && historial.length > 0)
        {
            mostrarAviso("Partida guardada. Puedes continuar luego.");
            guardarPartidaPendiente();
        }
        salirAlMenuDeCategorias(); // Esta función ya la tienes y te lleva de vuelta a la selección de niveles
    }, 16);

    // ----- Encabezado -----
    let x = 170; // Movido para dejar espacio al botón de SALIR
    x += chip(x, 26, categoriaSeleccionada, "icono", categoriaSeleccionada) + 12;
    chip(x, 26, NIVELES[nivelActual], "punto", COLORES_NIVEL[nivelActual]);

    dibujarProgreso(560, 52, 540);

    // ----- Escenario (se sacude un poco al fallar) -----
    let s = 0;
    if (estadoPartida === "pateando")
    {
        s = (ahora - tiempoPatada) / 1000;
    }
    else if (estadoPartida === "perdida")
    {
        s = DURACION_PATADA;
    }

    const dtError = (ahora - tiempoError) / 1000;
    const sacudida = dtError < 0.35 ? Math.sin(dtError * 70) * 7 * (1 - dtError / 0.35) : 0;

    ctx.save();
    ctx.translate(sacudida, 0);
    dibujarEscenario(40, 100, 520, 420, errores, s);
    ctx.restore();

    // ----- Panel de la palabra -----
    panel(590, 100, 650, 205, 26);
    etiqueta("ADIVINA LA PALABRA", 616, 134, 14, "#94A3B8");
    dibujarVidas(1214, 130);

    dibujarPalabra(915, 156, 590);

    // Letras incorrectas
    if (letrasIncorrectas.length > 0)
    {
        const total = letrasIncorrectas.length;
        const anchoPildora = 38;
        const gapP = 8;
        const inicio = 915 - (total * anchoPildora + (total - 1) * gapP) / 2;
        letrasIncorrectas.forEach(function (l, i)
        {
            const px = inicio + i * (anchoPildora + gapP);
            ctx.fillStyle = "rgba(248,113,113,0.2)";
            rr(px, 262, anchoPildora, 30, 15);
            ctx.fill();
            ctx.strokeStyle = "rgba(248,113,113,0.7)";
            ctx.lineWidth = 1.5;
            rr(px + 0.75, 262.75, anchoPildora - 1.5, 28.5, 14);
            ctx.stroke();
            textoMedio(l, px + anchoPildora / 2, 278, 16, "#FCA5A5", true);
        });
    }
    else
    {
        texto("Aún no has fallado ninguna letra", 915, 282, 15, "rgba(148,163,184,0.7)");
    }

    // ----- Historial -----
    dibujarHistorial(590, 320, 650, 200, 15, 5);

    // ----- Teclado o resultado -----
    if (estadoPartida === "jugando")
    {
        dibujarTeclado();
    }
    else if (estadoPartida === "ganada" || estadoPartida === "perdida")
    {
        dibujarResultado();
    }
    // Mientras patean el banco no se muestra nada abajo
}

// ================== CONFETI ==================
function crearConfeti()
{
    const colores = ["#F87171", "#FBBF24", "#34D399", "#60A5FA", "#A78BFA", "#F472B6", "#FDE047", "#22D3EE"];

    confeti = [];

    for (let i = 0; i < 220; i++)
    {
        confeti.push({
            x: Math.random() * W,
            y: -Math.random() * H,
            vx: (Math.random() - 0.5) * 2.2,
            vy: 2 + Math.random() * 3.4,
            ancho: 7 + Math.random() * 8,
            alto: 11 + Math.random() * 8,
            color: colores[Math.floor(Math.random() * colores.length)],
            giro: Math.random() * Math.PI * 2,
            vgiro: (Math.random() - 0.5) * 0.3,
            redondo: Math.random() < 0.25
        });
    }
}

function dibujarConfeti()
{
    confeti.forEach(function (c)
    {
        c.x += c.vx + Math.sin(c.y / 40) * 0.5;
        c.y += c.vy;
        c.giro += c.vgiro;

        // Al salir por abajo vuelve a caer desde arriba
        if (c.y > H + 20)
        {
            c.y = -20;
            c.x = Math.random() * W;
        }

        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.giro);
        ctx.fillStyle = c.color;
        if (c.redondo)
        {
            ctx.beginPath();
            ctx.arc(0, 0, c.ancho / 2, 0, Math.PI * 2);
            ctx.fill();
        }
        else
        {
            ctx.fillRect(-c.ancho / 2, -c.alto / 2, c.ancho, c.alto);
        }
        ctx.restore();
    });
}

// Trofeo dorado
function dibujarTrofeo(cx, cy, tam)
{
    const t = tam;
    const oro = ctx.createLinearGradient(cx - t * 0.5, 0, cx + t * 0.5, 0);
    oro.addColorStop(0, "#F59E0B");
    oro.addColorStop(0.45, "#FDE68A");
    oro.addColorStop(1, "#D97706");

    ctx.save();
    ctx.shadowColor = "rgba(251,191,36,0.6)";
    ctx.shadowBlur = 30;

    // Asas
    ctx.strokeStyle = "#F59E0B";
    ctx.lineWidth = t * 0.07;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(cx - t * 0.46, cy - t * 0.28, t * 0.17, Math.PI * 0.5, Math.PI * 1.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + t * 0.46, cy - t * 0.28, t * 0.17, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.stroke();

    // Copa
    ctx.fillStyle = oro;
    ctx.beginPath();
    ctx.moveTo(cx - t * 0.42, cy - t * 0.5);
    ctx.lineTo(cx + t * 0.42, cy - t * 0.5);
    ctx.bezierCurveTo(cx + t * 0.42, cy - t * 0.05, cx + t * 0.25, cy + t * 0.1, cx + t * 0.1, cy + t * 0.12);
    ctx.lineTo(cx - t * 0.1, cy + t * 0.12);
    ctx.bezierCurveTo(cx - t * 0.25, cy + t * 0.1, cx - t * 0.42, cy - t * 0.05, cx - t * 0.42, cy - t * 0.5);
    ctx.closePath();
    ctx.fill();

    // Pie y base
    ctx.fillRect(cx - t * 0.05, cy + t * 0.1, t * 0.1, t * 0.24);
    ctx.beginPath();
    ctx.roundRect(cx - t * 0.26, cy + t * 0.34, t * 0.52, t * 0.11, t * 0.03);
    ctx.fill();
    ctx.restore();

    // Estrella en la copa
    ctx.fillStyle = "rgba(180,83,9,0.55)";
    ctx.beginPath();
    for (let i = 0; i < 10; i++)
    {
        const radio = i % 2 === 0 ? t * 0.14 : t * 0.06;
        const ang = -Math.PI / 2 + i * Math.PI / 5;
        const px = cx + Math.cos(ang) * radio;
        const py = cy - t * 0.22 + Math.sin(ang) * radio;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
}

// Pantalla final (ganó los tres niveles)
function dibujarFin()
{
    panel(190, 70, 900, 600, 34, 1);

    const flotar = Math.sin(ahora / 400) * 5;
    dibujarTrofeo(640, 150 + flotar, 96);

    textoDegradado("¡FELICIDADES!", 640, 260, 54, ["#FDE68A", "#FBBF24", "#FB923C"], 520, "rgba(251,191,36,0.5)");
    texto("Completaste todos los niveles de " + categoriaSeleccionada, 640, 296, 20, "#CBD5E1");

    dibujarHistorial(250, 318, 780, 212, 17, 5);

    texto("¿Quieres jugar de nuevo?", 640, 566, 26, "#F8FAFC", true);

    dibujarBoton("SÍ, JUGAR DE NUEVO", 640 - 300, 590, 280, 54, "verde", jugarDeNuevo, 19);
    dibujarBoton("NO, MENÚ PRINCIPAL", 640 + 20, 590, 280, 54, "gris", irAlMenu, 19);
}

// ================== DIBUJAR / EVENTOS ==================
let ultimaPantalla = "";
let tCambioPantalla = 0;

function dibujar()
{
    ahora = performance.now();
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    botones = [];

    const objetivo = pantalla === "juego" ? errores / MAX_ERRORES : 0;
    ambiente += (objetivo - ambiente) * 0.07;

    if (pantalla !== ultimaPantalla)
    {
        ultimaPantalla = pantalla;
        tCambioPantalla = ahora;
    }

    dibujarFondoAnimado();

    if (pantalla === "inicio") dibujarInicio();
    else if (pantalla === "niveles") dibujarNiveles();
    else if (pantalla === "juego") dibujarJuego();
    else if (pantalla === "fin") 
    { 
        dibujarFin(); 
        dibujarConfeti(); 
    }

    dibujarControlesSonido();
    dibujarAviso();   

    const fundido = 1 - limitar((ahora - tCambioPantalla) / 380, 0, 1);
    if (fundido > 0)
    {
        ctx.fillStyle = "rgba(7, 11, 24," + (fundido * 0.9) + ")";
        ctx.fillRect(0, 0, W, H);
    }

    let sobreBoton = false;
    for (let i = 0; i < botones.length; i++)
    {
        const b = botones[i];
        if (dentro(mouseX, mouseY, b.x, b.y, b.ancho, b.alto)) { sobreBoton = true; break; }
    }
    canvas.style.cursor = sobreBoton ? "pointer" : "default";

    ajustarMusica();
}

function bucle()
{
    if (pantalla === "juego" && estadoPartida === "pateando")
    {
        if ((performance.now() - tiempoPatada) / 1000 >= DURACION_PATADA)
        {
            estadoPartida = "perdida";
        }
    }
    dibujar();
    requestAnimationFrame(bucle);
}

function posicionJuego(evento)
{
    const rect = canvas.getBoundingClientRect();
    return {
        x: (evento.clientX - rect.left) * (W / rect.width),
        y: (evento.clientY - rect.top) * (H / rect.height)
    };
}

canvas.addEventListener("mousemove", e =>
{
    const p = posicionJuego(e);
    mouseX = p.x; mouseY = p.y;
});
canvas.addEventListener("mouseleave", () => 
    { 
        mouseX = -1; 
        mouseY = -1; 
        mouseAbajo = false; 
    });
canvas.addEventListener("mousedown", () => 
    { 
        mouseAbajo = true;
    });
window.addEventListener("mouseup", () => 
    { 
        mouseAbajo = false; 
    });

canvas.addEventListener("click", e =>
{
    iniciarAudio();
    entrarPantallaCompleta();
    const p = posicionJuego(e);
    mouseX = p.x; mouseY = p.y;
    for (let b of botones)
    {
        if (dentro(p.x, p.y, b.x, b.y, b.ancho, b.alto))
        {
            if (!b.sinClic) sonidoClic();
            b.accion();
            break;
        }
    }
});

document.addEventListener("keydown", e =>
{
    iniciarAudio();
    entrarPantallaCompleta();
    if (pantalla !== "juego") return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^[a-zA-Z]$/.test(e.key)) seleccionarLetra(e.key.toUpperCase());
});

// ============================================================
//  MEJORAS (antes en mejoras.js)  ·  inicio nuevo, niveles, alertas y pista
// ============================================================

ESQUEMAS.ambar = ["#FCD34D", "#D97706", "rgba(251,191,36,0.7)"];

function totalPalabrasCategoria(cat)
{
    return CLAVES_NIVEL.reduce((n, k) => n + bancoPalabras[cat][k].length, 0);
}

function totalPalabrasJuego()
{
    return categorias.reduce((n, c) => n + totalPalabrasCategoria(c), 0);
}

// ---------- Alertas bonitas ----------
function mostrarAviso(mensaje, tipo)
{
    avisoTexto = mensaje;
    avisoTipo = tipo || "info";
    avisoInicio = performance.now();
    avisoHasta = avisoInicio + 3200;
}

function dibujarAviso()
{
    if (ahora > avisoHasta) return;
    const duracion = 3200;
    const entra = limitar((ahora - avisoInicio) / 280, 0, 1);
    const restante = avisoHasta - ahora;
    const sale = limitar(restante / 300, 0, 1);
    const alfa = Math.min(entra, sale);
    const suave = 1 - Math.pow(1 - entra, 3);
    const colores = { info: "#FBBF24", error: "#F87171", exito: "#34D399" };
    const color = colores[avisoTipo] || colores.info;

    ctx.font = "bold 18px " + FUENTE;
    const ancho = Math.min(780, ctx.measureText(avisoTexto).width + 116);
    const alto = 62;
    const x = (W - ancho) / 2;
    const y = 16 - (1 - suave) * 50 - (1 - sale) * 18;

    ctx.save();
    ctx.globalAlpha = alfa;
    ctx.shadowColor = "rgba(0,0,0,0.6)";
    ctx.shadowBlur = 30;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = "rgba(15, 23, 42, 0.96)";
    rr(x, y, ancho, alto, 18);
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = "rgba(255,255,255,0.16)";
    ctx.lineWidth = 1.5;
    rr(x + 0.75, y + 0.75, ancho - 1.5, alto - 1.5, 17);
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, 8, alto, [18, 0, 0, 18]);
    ctx.fill();

    const ix = x + 44;
    const iy = y + alto / 2;
    ctx.fillStyle = color + "26";
    ctx.beginPath();
    ctx.arc(ix, iy, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (avisoTipo === "exito")
    {
        ctx.beginPath();
        ctx.moveTo(ix - 7, iy + 1); ctx.lineTo(ix - 2, iy + 6); ctx.lineTo(ix + 8, iy - 6);
        ctx.stroke();
    }
    else if (avisoTipo === "error")
    {
        ctx.beginPath(); ctx.moveTo(ix, iy - 8); ctx.lineTo(ix, iy + 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(ix, iy + 8, 1.8, 0, Math.PI * 2); ctx.fill();
    }
    else
    {
        ctx.beginPath(); ctx.arc(ix, iy - 8, 1.8, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(ix, iy - 2); ctx.lineTo(ix, iy + 8); ctx.stroke();
    }

    textoMedio(avisoTexto, x + 76, iy + 1, 18, "#F8FAFC", true, "left");

    ctx.fillStyle = color;
    ctx.globalAlpha = alfa * 0.8;
    ctx.beginPath();
    ctx.roundRect(x + 22, y + alto - 7, (ancho - 44) * limitar(restante / duracion, 0, 1), 3, 1.5);
    ctx.fill();
    ctx.restore();
}

// ---------- Pantalla de inicio nueva ----------
function dibujarMurcielago(x, y, escala, aleteo)
{
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(escala, escala);
    ctx.fillStyle = "rgba(6, 8, 20, 0.92)";

    ctx.beginPath();
    ctx.ellipse(0, 0, 6, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-4, -7);
    ctx.lineTo(-3, -15);
    ctx.lineTo(0, -8);
    ctx.lineTo(3, -15);
    ctx.lineTo(4, -7);
    ctx.closePath();
    ctx.fill();

    [-1, 1].forEach(function (lado)
    {
        ctx.save();
        ctx.scale(lado, 1);
        ctx.beginPath();
        ctx.moveTo(4, -3);
        ctx.quadraticCurveTo(22, -16 - 12 * aleteo, 40, -4 - 14 * aleteo);
        ctx.quadraticCurveTo(34, 2, 29, 6);
        ctx.quadraticCurveTo(24, 1, 19, 8);
        ctx.quadraticCurveTo(13, 2, 5, 8);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    });

    ctx.restore();
}

function dibujarInicio()
{
    nombreConfirmado = false;
    const t = ahora / 1000;
    const cx = W / 2;

    if (typeof libroVela === "function")
    {
        libroVela(cx - 340, 560, 1);
        libroVela(cx + 340, 560, 1);
    }

    // 🦇 Murciélagos volando por la pantalla
    const aleteo1 = 0.5 + 0.5 * Math.sin(t * 8);          // aleteo rápido
    const aleteo2 = 0.5 + 0.5 * Math.sin(t * 7 + 1.2);
    const aleteo3 = 0.5 + 0.5 * Math.sin(t * 9 + 2.4);
    const aleteo4 = 0.5 + 0.5 * Math.sin(t * 6 + 3.1);

    // Trayectorias onduladas con Math.sin para que no vayan en línea recta
    dibujarMurcielago(
        180 + Math.sin(t * 0.7) * 40,
        120 + Math.cos(t * 0.9) * 25,
        1.1, aleteo1
    );
    dibujarMurcielago(
        1050 + Math.sin(t * 0.6 + 1) * 35,
        100 + Math.cos(t * 0.8 + 0.5) * 30,
        0.9, aleteo2
    );
    dibujarMurcielago(
        320 + Math.sin(t * 0.5 + 2) * 50,
        260 + Math.cos(t * 0.7 + 1.5) * 20,
        0.7, aleteo3
    );
    dibujarMurcielago(
        980 + Math.sin(t * 0.8 + 3) * 45,
        300 + Math.cos(t * 0.6 + 2) * 25,
        0.8, aleteo4
    );

    etiqueta("JUEGO DE PALABRAS DE TERROR", cx, 150, 15, "#FBBF24", "center");

    ctx.save();
    ctx.shadowColor = "rgba(251,191,36,0.35)";
    ctx.shadowBlur = 36;
    const g = ctx.createLinearGradient(cx - 300, 0, cx + 300, 0);
    g.addColorStop(0, "#F8F5EE");
    g.addColorStop(0.5, "#FDE68A");
    g.addColorStop(1, "#F8F5EE");
    ctx.fillStyle = g;
    ctx.font = "bold 112px " + FUENTE_INICIO;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillText("AHORCADO", cx, 290);
    ctx.restore();

    ctx.fillStyle = "#CBD5E1";
    ctx.font = "italic 22px " + FUENTE_INICIO;
    ctx.textAlign = "center";
    ctx.fillText("Adivina la palabra antes de que La Muerte llegue por ti", cx, 336);

    const pulso = 0.5 + 0.5 * Math.sin(t * 2.6);
    ctx.fillStyle = "rgba(251,191,36," + (0.08 + 0.12 * pulso) + ")";
    rr(cx - 190 - 8 - pulso * 8, 372 - 8 - pulso * 8, 380 + 16 + pulso * 16, 72 + 16 + pulso * 16, 30);
    ctx.fill();

    dibujarBoton("JUGAR", cx - 190, 372, 380, 72, "ambar", function ()
    {
        sonidoInicio();
        pantalla = "niveles";
    }, 30);

    dibujarBoton("🏆 RANKING Y HISTORIAL", W / 2 - 190, 500, 380, 46, "gris", abrirRanking, 17);
    texto("10 categorías  ·  3 niveles  ·  5 vidas", cx, 612, 15, "rgba(203,213,225,0.75)");
}

// ---------- Niveles nuevo ----------
function dibujarNiveles()
{
    if (!nombreConfirmado)
    {
        abrirPantallaNombre();
        return;
    }

    const disponibles = categorias;

    texto("CONFIGURAR PARTIDA", 40, 74, 38, "#F8FAFC", true, "left");
    texto("Elige una categoría y el nivel con el que quieres empezar", 40, 104, 18, "#94A3B8", false, "left");

    etiqueta("1 · CATEGORÍA", 40, 148, 14, "#A5B4FC");

    const anchoCarta = 224, altoCarta = 140, gap = 20;

    disponibles.forEach(function (categoria, i)
    {
        const col = i % 5, fila = Math.floor(i / 5);
        const x = 40 + col * (anchoCarta + gap);
        const y0 = 162 + fila * (altoCarta + 16);
        const seleccionada = categoria === categoriaSeleccionada;
        const hover = dentro(mouseX, mouseY, x, y0, anchoCarta, altoCarta);
        const y = y0 + (hover && !seleccionada ? -4 : 0);
        const par = COLORES_CATEGORIA[categoria];

        ctx.save();
        ctx.shadowColor = seleccionada ? par[0] : "rgba(0,0,0,0.4)";
        ctx.shadowBlur = seleccionada ? 30 : 18;
        ctx.shadowOffsetY = seleccionada ? 0 : 8;
        const g = ctx.createLinearGradient(0, y, 0, y + altoCarta);
        g.addColorStop(0, seleccionada ? "rgba(255,255,255,0.20)" : (hover ? "rgba(255,255,255,0.16)" : "rgba(255,255,255,0.10)"));
        g.addColorStop(1, seleccionada ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.04)");
        ctx.fillStyle = g;
        rr(x, y, anchoCarta, altoCarta, 22);
        ctx.fill();
        ctx.restore();

        ctx.strokeStyle = seleccionada ? par[0] : "rgba(255,255,255,0.16)";
        ctx.lineWidth = seleccionada ? 3 : 1.5;
        rr(x + 1, y + 1, anchoCarta - 2, altoCarta - 2, 21);
        ctx.stroke();

        dibujarIconoCategoria(categoria, x + anchoCarta / 2, y + 50, 62);
        texto(categoria, x + anchoCarta / 2, y + 108, 19, "#F8FAFC", true);

        if (seleccionada)
        {
            ctx.fillStyle = "#22C55E";
            ctx.beginPath();
            ctx.arc(x + anchoCarta - 22, y + 22, 13, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = "#FFFFFF";
            ctx.lineWidth = 3;
            ctx.lineCap = "round";
            ctx.lineJoin = "round";
            ctx.beginPath();
            ctx.moveTo(x + anchoCarta - 28, y + 22);
            ctx.lineTo(x + anchoCarta - 23, y + 27);
            ctx.lineTo(x + anchoCarta - 15, y + 17);
            ctx.stroke();
        }

        botones.push({ x, y: y0, ancho: anchoCarta, alto: altoCarta, accion: function () { categoriaSeleccionada = categoria; } });
    });

    if (modoJuego === "individual") etiqueta("2 · ELIGE UNA DIFICULTAD", 40, 500, 14, "#A5B4FC");
    else etiqueta("2 · MODO DE JUEGO", 40, 500, 14, "#A5B4FC");

    const anchoModo = 560, altoModo = 76;
    const modos = [
        { nombre: "Modo completo", valor: "completo", descripcion: "Juega los tres niveles en orden" },
        { nombre: "Modo individual", valor: "individual", descripcion: "Elige una sola dificultad" }
    ];

    if (modoJuego !== "individual")
    {
        modos.forEach(function (modo, i)
        {
            const x = 40 + i * (anchoModo + 40);
            const y = 514;
            const seleccionado = modoJuego === modo.valor;
            const hover = dentro(mouseX, mouseY, x, y, anchoModo, altoModo);
            const color = i === 0 ? "#16A34A" : "#3B82F6";

            ctx.save();
            ctx.shadowColor = seleccionado ? color : "rgba(0,0,0,0.35)";
            ctx.shadowBlur = seleccionado ? 26 : 14;
            ctx.shadowOffsetY = seleccionado ? 0 : 6;
            ctx.fillStyle = seleccionado ? "rgba(255,255,255,0.14)" : (hover ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.07)");
            rr(x, y, anchoModo, altoModo, 20);
            ctx.fill();
            ctx.restore();

            ctx.strokeStyle = seleccionado ? color : "rgba(255,255,255,0.16)";
            ctx.lineWidth = seleccionado ? 3 : 1.5;
            rr(x + 1, y + 1, anchoModo - 2, altoModo - 2, 19);
            ctx.stroke();

            texto(modo.nombre, x + 68, y + 34, 24, "#F8FAFC", true, "left");
            texto(modo.descripcion, x + 68, y + 58, 15, "#94A3B8", false, "left");

            botones.push({
                x, y, ancho: anchoModo, alto: altoModo, accion: function ()
                {
                    modoJuego = modo.valor;
                    if (modoJuego === "completo")
                    {
                        mostrarDificultades = false;
                        nivelSeleccionado = "Fácil";
                    }
                    else
                    {
                        mostrarDificultades = true;
                    }
                }
            });
        });
    }

    if (modoJuego === "individual" && mostrarDificultades)
    {
        const visibles = [0, 1, 2];
        if (visibles.length > 0 && visibles.indexOf(NIVELES.indexOf(nivelSeleccionado)) === -1)
        {
            nivelSeleccionado = NIVELES[visibles[0]];
        }
        const anchoNivel = 380, altoNivel = 76;
        const nombresPlural = ["fáciles", "intermedias", "difíciles"];

        visibles.forEach(function (d, pos)
        {
            const nombre = NIVELES[d];
            const x = 40 + pos * (anchoNivel + 30);
            const y = 514;
            const color = COLORES_NIVEL[d];
            const seleccionado = nivelSeleccionado === nombre;
            const hover = dentro(mouseX, mouseY, x, y, anchoNivel, altoNivel);

            const restantes = Math.min(bancoPalabras[categorias[0]][CLAVES_NIVEL[d]].length, PALABRAS_MODO_INDIVIDUAL);
            ctx.save();
            ctx.shadowColor = seleccionado ? color : "rgba(0,0,0,0.35)";
            ctx.shadowBlur = seleccionado ? 20 : 10;
            ctx.fillStyle = seleccionado ? "rgba(255,255,255,0.14)" : (hover ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.07)");
            rr(x, y, anchoNivel, altoNivel, 18);
            ctx.fill();
            ctx.restore();

            ctx.strokeStyle = seleccionado ? color : "rgba(255,255,255,0.16)";
            ctx.lineWidth = seleccionado ? 3 : 1.5;
            rr(x + 1, y + 1, anchoNivel - 2, altoNivel - 2, 17);
            ctx.stroke();

            texto(nombre, x + 25, y + 31, 21, "#F8FAFC", true, "left");
            texto(restantes + " palabras " + nombresPlural[d] + " por rescatar", x + 25, y + 54, 14, "#94A3B8", false, "left");

            botones.push({ x, y, ancho: anchoNivel, alto: altoNivel, accion: function () { nivelSeleccionado = nombre; } });
        });
    }

    dibujarBoton("REGRESAR", 40, 626, 240, 56, "gris", function ()
    {
        if (modoJuego !== "")
        {
            modoJuego = "";
            mostrarDificultades = false;
            nivelSeleccionado = "Fácil";
        }
        else
        {
            categoriaSeleccionada = "";
            pantalla = "inicio";
        }
    }, 20);
    const puedeIniciar = categoriaSeleccionada !== "" && modoJuego !== "" && (modoJuego === "completo" || nivelSeleccionado !== "");

    dibujarBoton("INICIAR PARTIDA", 1000, 626, 240, 56, puedeIniciar ? "azul" : "gris", function ()
    {
        if (categoriaSeleccionada === "") { mostrarAviso("Primero elige una categoría", "error"); return; }
        if (modoJuego === "") { mostrarAviso("Primero elige un modo de juego", "error"); return; }
        if (modoJuego === "individual" && nivelCompleto(categoriaSeleccionada, NIVELES.indexOf(nivelSeleccionado)))
        {
            mostrarAviso("Ya completaste todas las palabras de " + nivelSeleccionado, "info");
            return;
        }
        sonidoInicio();
        nuevoJuego();
    }, 20);

    let resumen = categoriaSeleccionada === "" ? "Ninguna categoría elegida" : categoriaSeleccionada;
    if (modoJuego === "completo") resumen += " · Modo completo";
    else if (modoJuego === "individual") resumen += " · Modo individual · Nivel " + nivelSeleccionado;
    else resumen += " · Selecciona un modo de juego";
    texto(resumen, W / 2, 700, 15, "#94A3B8");

    // Accesos del jugador y del ranking integrados en esta misma pantalla.
    dibujarBoton("🏆 RANKING", 700, 30, 180, 42, "gris", abrirRanking, 16);

    ctx.font = "bold 16px " + FUENTE;
    const textoJugador = "👤  " + jugadorNombre;
    const anchoJugador = ctx.measureText(textoJugador).width + 56;
    const xJugador = 1060 - anchoJugador;
    const yJugador = 30;
    const hoverJugador = dentro(mouseX, mouseY, xJugador, yJugador, anchoJugador, 40);

    ctx.save();
    ctx.shadowColor = "rgba(251,191,36,0.45)";
    ctx.shadowBlur = hoverJugador ? 18 : 8;
    ctx.fillStyle = hoverJugador ? "rgba(255,255,255,0.16)" : "rgba(255,255,255,0.08)";
    rr(xJugador, yJugador, anchoJugador, 40, 20);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = hoverJugador ? "#FBBF24" : "rgba(251,191,36,0.6)";
    ctx.lineWidth = 1.5;
    rr(xJugador + 0.75, yJugador + 0.75, anchoJugador - 1.5, 38.5, 19);
    ctx.stroke();

    textoMedio(textoJugador, xJugador + anchoJugador / 2, yJugador + 21, 16, "#FDE68A", true);
    botones.push({
        x: xJugador,
        y: yJugador,
        ancho: anchoJugador,
        alto: 40,
        accion: abrirPantallaNombre
    });
}

// ---------- Pista ----------
function pistaDisponible()
{
    return estadoPartida === "jugando" && nivelActual !== 2;
}

function usarPista()
{
    if (!pistaDisponible()) return;
    if (pistasUsadas >= TOTAL_PISTAS_POR_PALABRA)
    {
        mostrarAviso("Ya usaste la pista de esta palabra", "info");
        return;
    }
    const pendientes = [];
    palabraActual.split("").forEach(c =>
    {
        if (!letrasAdivinadas.includes(c) && !pendientes.includes(c)) pendientes.push(c);
    });
    if (pendientes.length < 2)
    {
        mostrarAviso("¡Ya casi la tienes! No necesitas pista", "info");
        return;
    }
    const letra = pendientes[Math.floor(Math.random() * pendientes.length)];
    pistasUsadas++;
    mostrarAviso("Pista: la palabra tiene la letra " + letra.toUpperCase(), "info");
    seleccionarLetra(letra.toUpperCase());
}

// ---------- Wrappers (sobrescriben funciones ya definidas) ----------
const _siguientePalabraMejoras = siguientePalabra;
siguientePalabra = function ()
{
    pistasUsadas = 0;
    _siguientePalabraMejoras();
};

const _dibujarJuegoMejoras = dibujarJuego;
dibujarJuego = function ()
{
    _dibujarJuegoMejoras();
    if (pistaDisponible())
    {
        const quedan = pistasUsadas < TOTAL_PISTAS_POR_PALABRA;
        dibujarBoton(quedan ? "PISTA" : "PISTA USADA", 616, 258, 160, 38, quedan ? "ambar" : "gris", usarPista, quedan ? 16 : 14);
    }
};

const _terminarJuegoMejoras = terminarJuego;
terminarJuego = function ()
{
    _terminarJuegoMejoras();
};

// ===== Pantalla completa y bloqueo de recarga =====
let pantallaCompletaPedida = false;

function entrarPantallaCompleta()
{
    if (document.fullscreenElement) return;

    const el = document.documentElement;

    if (el.requestFullscreen)
    {
        el.requestFullscreen().catch(function ()
        {
            pantallaCompletaPedida = false;
        });
    }
}
// Detectar cuando se entra o se sale de pantalla completa
document.addEventListener("fullscreenchange", function ()
{
    pantallaCompletaPedida = !!document.fullscreenElement;
});

// Bloquear F5 y Ctrl + R
document.addEventListener("keydown", function (event)
{
    const tecla = event.key.toLowerCase();
    if (event.key === "F5" || ((event.ctrlKey || event.metaKey) && tecla === "r"))
    {
        event.preventDefault();
    }
});

// Quitar el menú del clic derecho
document.addEventListener("contextmenu", function (event)
{
    event.preventDefault();
});

// Avisar antes de recargar o cerrar mientras se juega
window.addEventListener("beforeunload", function (event)
{
    if (pantalla === "juego")
    {
        event.preventDefault();
        event.returnValue = "";
    }
});

// ================== RANKING E HISTORIAL DE JUGADORES ==================
const CLAVE_HISTORIAL_PARTIDAS = "historial_partidas";
const CLAVE_ULTIMO_JUGADOR = "ultimo_jugador";
const MAX_NOMBRE = 14;
const MAX_PARTIDAS_GUARDADAS = 300;
const FILAS_POR_PAGINA = 5;

const ESTADOS_PARTIDA = {
    completo: { texto: "Completó", color: "#34D399" },
    perdio: { texto: "No completó", color: "#F87171" },
    abandono: { texto: "Abandonó", color: "#94A3B8" }
};

// Color de acento de cada pestaña del ranking
const COLORES_PESTANA = {
    "Completo": "#FBBF24",
    "Fácil": "#34D399",
    "Intermedio": "#60A5FA",
    "Difícil": "#F87171",
    "Historial": "#A78BFA"
};

function jugadoresCargarHistorial()
{
    try
    {
        const datos = JSON.parse(localStorage.getItem(CLAVE_HISTORIAL_PARTIDAS));
        return Array.isArray(datos) ? datos : [];
    }
    catch (e)
    {
        return [];
    }
}

function jugadoresUltimoNombre()
{
    try
    {
        return localStorage.getItem(CLAVE_ULTIMO_JUGADOR) || "";
    }
    catch (e)
    {
        return "";
    }
}

function jugadoresGuardar()
{
    try
    {
        localStorage.setItem(CLAVE_HISTORIAL_PARTIDAS, JSON.stringify(historialPartidas));
    }
    catch (e)
    {
    }
}

let historialPartidas = jugadoresCargarHistorial();
let jugadorNombre = jugadoresUltimoNombre();
let entradaNombre = jugadorNombre;
let nombreConfirmado = false;       // se pide el nombre cada vez que se entra desde el inicio
let partidaRegistrada = false;      // evita guardar dos veces la misma partida
let rankingPestana = "Completo";    // "Completo" | "Fácil" | "Intermedio" | "Difícil" | "Historial"
let paginaHistorial = 0;
let paginaRanking = 0;
const FILAS_RANKING = 5;
let pantallaAnteriorRanking = "inicio";           // puestos 4º en adelante por página (el podio son los 3 primeros)

// Datos de la partida en curso, para desempatar el ranking
let erroresPartida = 0;             // letras falladas en toda la partida
let pistasPartida = 0;              // pistas usadas en toda la partida
let tiempoActivo = 0;               // milisegundos realmente jugando (sin contar pantallas de espera)
let jugadoresUltimoTick = 0;

// ---------- Récords: el mejor resultado de cada jugador en cada modo ----------
// Se guardan aparte del historial, así que NO se borran cuando el historial se recorta.
const CLAVE_RECORDS = "records_jugadores";

// Criterio de puestos (negativo = "a" queda mejor que "b"):
//   1) más palabras acertadas
//   2) quien completó el modo
//   3) menos errores
//   4) menos pistas
//   5) menos tiempo
//   6) quien lo logró primero
// Las partidas viejas (sin esos datos) quedan detrás de las nuevas en los empates.
function jugadoresNum(v) { return typeof v === "number" ? v : 9999; }

function jugadoresComparar(a, b)
{
    return (b.palabras - a.palabras) ||
        ((b.estado === "completo" ? 1 : 0) - (a.estado === "completo" ? 1 : 0)) ||
        (jugadoresNum(a.errores) - jugadoresNum(b.errores)) ||
        (jugadoresNum(a.pistas) - jugadoresNum(b.pistas)) ||
        (jugadoresNum(a.segundos) - jugadoresNum(b.segundos)) ||
        (a.fecha - b.fecha);
}

function jugadoresActualizarRecord(registro, p)
{
    const clave = p.modo + "|" + p.nombre.trim().toLowerCase();
    if (!registro[clave] || jugadoresComparar(p, registro[clave]) < 0) registro[clave] = p;
}

function jugadoresCargarRecords()
{
    let datos = {};
    try
    {
        const d = JSON.parse(localStorage.getItem(CLAVE_RECORDS));
        if (d && typeof d === "object" && !Array.isArray(d)) datos = d;
    }
    catch (e)
    {
    }
    // Incluye las partidas que ya estaban en el historial
    historialPartidas.forEach(function (p) { jugadoresActualizarRecord(datos, p); });
    return datos;
}

function jugadoresGuardarRecords()
{
    try
    {
        localStorage.setItem(CLAVE_RECORDS, JSON.stringify(recordsJugadores));
    }
    catch (e)
    {
    }
}

let recordsJugadores = jugadoresCargarRecords();

// Cuenta solo el tiempo en que se está jugando una palabra
function jugadoresContarTiempo()
{
    const dt = ahora - jugadoresUltimoTick;
    jugadoresUltimoTick = ahora;
    if (pantalla === "juego" && estadoPartida === "jugando" && dt > 0 && dt < 1000) tiempoActivo += dt;
}

function jugadoresTiempo(segundos)
{
    const m = Math.floor(segundos / 60);
    const s = segundos % 60;
    return m + ":" + (s < 10 ? "0" : "") + s;
}

// Texto de desempate de un resultado (o su fecha si es una partida vieja)
function jugadoresDetalle(p)
{
    if (typeof p.errores !== "number") return jugadoresFecha(p.fecha);
    return p.errores + " err · " + p.pistas + (p.pistas === 1 ? " pista" : " pistas") + " · " + jugadoresTiempo(p.segundos || 0);
}

// Animaciones de interfaz
let jugadoresInicioAnim = 0;        // momento en que se abrió la pantalla / pestaña
let jugadoresSacudida = -99999;     // momento del último error (para sacudir el campo)

// ================== 0) UTILIDADES VISUALES ==================

function jugadoresReiniciarAnimacion()
{
    jugadoresInicioAnim = ahora;
}

// Progreso 0..1 con suavizado, para que los elementos "entren" uno por uno
function jugadoresEntrada(retardo, duracion)
{
    const d = duracion || 380;
    const t = Math.max(0, Math.min(1, (ahora - jugadoresInicioAnim - retardo) / d));
    return 1 - Math.pow(1 - t, 3);
}

// Chispas flotantes de fondo (partículas doradas que suben)
function jugadoresChispas(color)
{
    ctx.save();

    for (let i = 0; i < 26; i++)
    {
        const velocidad = 0.012 + (i % 5) * 0.006;
        const x = (i * 97 + Math.sin(ahora / 1800 + i) * 24 + 40) % W;
        const y = H - ((i * 151 + ahora * velocidad) % (H + 40)) + 20;
        const radio = 1.5 + (i % 4) * 0.9;
        const brillo = 0.18 + 0.22 * Math.abs(Math.sin(ahora / 700 + i * 1.7));

        ctx.globalAlpha = brillo;
        ctx.fillStyle = color || "#FBBF24";
        ctx.shadowColor = color || "#FBBF24";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(x, y, radio, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.restore();
}

// ================== 1) YA NO SE CONTINÚA UNA PARTIDA ANTERIOR ==================
// Cada partida empieza desde la primera palabra, con 0 aciertos.

function guardarPartidaPendiente() { }
function cargarPartidaPendiente() { return null; }

// Las palabras acertadas en partidas anteriores ya no se excluyen
// ni se ocultan categorías o niveles (el progreso global solo sirve al Libro de Almas)
function categoriaCompleta() { return false; }
function nivelCompleto() { return false; }

function prepararNivel()
{
    colaNivel = [];

    if (modoJuego === "individual")
    {
        const disponibles = bancoPalabras[categoriaSeleccionada][CLAVES_NIVEL[nivelActual]]
            .filter(function (p) { return !palabrasUsadas.includes(p); });

        colaNivel = Array(disponibles.length).fill(nivelActual);
    }
    else
    {
        const mezcla = MEZCLA_NIVEL[nivelActual];

        for (let d = 0; d < 3; d++)
        {
            const necesarias = mezcla.filter(function (n) { return n === d; }).length;
            const disponibles = bancoPalabras[categoriaSeleccionada][CLAVES_NIVEL[d]]
                .filter(function (p) { return !palabrasUsadas.includes(p); });

            for (let i = 0; i < Math.min(necesarias, disponibles.length); i++)
            {
                colaNivel.push(d);
            }
        }
    }

    mezclar(colaNivel);
    metaPreparada = historial.length + colaNivel.length;
}

function obtenerPalabraAleatoria()
{
    if (colaNivel.length === 0) return null;

    const dificultad = colaNivel.pop();

    const disponibles = bancoPalabras[categoriaSeleccionada][CLAVES_NIVEL[dificultad]]
        .filter(function (p) { return !palabrasUsadas.includes(p); });

    if (disponibles.length === 0) return null;

    const palabra = disponibles[Math.floor(Math.random() * disponibles.length)];
    palabrasUsadas.push(palabra);

    return palabra;
}

function nuevoJuego()
{
    palabrasUsadas = [];
    historial = [];
    confeti = [];
    partidaRegistrada = false;
    erroresPartida = 0;
    pistasPartida = 0;
    tiempoActivo = 0;

    if (modoJuego === "completo")
    {
        nivelInicial = 0;
        nivelActual = 0;
    }
    else
    {
        nivelInicial = NIVELES.indexOf(nivelSeleccionado);
        nivelActual = nivelInicial;
    }

    eliminarPartidaPendiente();
    prepararNivel();
    siguientePalabra();
}

// "Jugar de nuevo" = partida nueva desde la primera palabra
function jugarDeNuevo()
{
    nuevoJuego();
}

// Botón SALIR: si ya había aciertos, la partida se registra como "Abandonó"
function salirAlMenuDeCategorias()
{
    if ((estadoPartida === "jugando" || estadoPartida === "ganada") && historial.length > 0)
    {
        registrarPartida("abandono");
    }

    eliminarPartidaPendiente();
    pantalla = "niveles";
    dibujar();
}

// ================== 2) REGISTRO DE RESULTADOS ==================
function registrarPartida(estado)
{
    if (partidaRegistrada) return;

    const aciertos = historial.length;
    if (estado === "abandono" && aciertos === 0) return;

    partidaRegistrada = true;

    const totalModo = modoJuego === "completo" ? PALABRAS_POR_NIVEL * 3 : PALABRAS_MODO_INDIVIDUAL;
    if (aciertos >= totalModo) estado = "completo";

    const nombre = jugadorNombre || "Anónimo";

    const registro = {
        nombre: nombre,
        modo: modoJuego === "completo" ? "Completo" : nivelSeleccionado,
        nivel: NIVELES[nivelActual],
        palabras: aciertos,
        total: totalModo,
        estado: estado,
        categoria: categoriaSeleccionada,
        errores: erroresPartida,
        pistas: pistasPartida,
        segundos: Math.round(tiempoActivo / 1000),
        fecha: Date.now()
    };

    historialPartidas.push(registro);

    if (historialPartidas.length > MAX_PARTIDAS_GUARDADAS)
    {
        historialPartidas = historialPartidas.slice(-MAX_PARTIDAS_GUARDADAS);
    }

    jugadoresActualizarRecord(recordsJugadores, registro);

    jugadoresGuardar();
    jugadoresGuardarRecords();
    mostrarAviso("Resultado de " + nombre + " guardado: " + aciertos + " palabras", "exito");
}

// Ranking de un modo: el mejor resultado de cada jugador, ordenado por el criterio de puestos
function jugadoresMejores(modo)
{
    return Object.keys(recordsJugadores)
        .map(function (k) { return recordsJugadores[k]; })
        .filter(function (p) { return p.modo === modo; })
        .sort(jugadoresComparar);
}

// Registrar cuando se pierde (última vida) y cuando se completa el modo
const _seleccionarLetraJugadores = seleccionarLetra;
seleccionarLetra = function (letra)
{
    const antes = estadoPartida;
    const erroresAntes = errores;
    _seleccionarLetraJugadores(letra);

    if (errores > erroresAntes) erroresPartida++;

    if (antes === "jugando" && estadoPartida === "pateando")
    {
        registrarPartida("perdio");
    }
};

// Cuenta las pistas usadas en la partida
if (typeof usarPista === "function")
{
    const _usarPistaJugadores = usarPista;
    usarPista = function ()
    {
        const antes = pistasUsadas;
        _usarPistaJugadores();
        if (pistasUsadas > antes) pistasPartida++;
    };
}

const _terminarJuegoJugadores = terminarJuego;
terminarJuego = function ()
{
    _terminarJuegoJugadores();
    registrarPartida("completo");
};

// ================== 3) PANTALLA PARA ESCRIBIR EL NOMBRE ==================
function abrirPantallaNombre()
{
    entradaNombre = jugadorNombre;
    pantalla = "nombre";
    jugadoresReiniciarAnimacion();
}

function confirmarNombre()
{
    const nombre = entradaNombre.trim();

    if (nombre === "")
    {
        jugadoresSacudida = ahora;
        mostrarAviso("Escribe tu nombre para continuar", "error");
        return;
    }

    jugadorNombre = nombre;
    try
    {
        localStorage.setItem(CLAVE_ULTIMO_JUGADOR, nombre);
    }
    catch (e)
    {
    }

    nombreConfirmado = true;
    sonidoInicio();
    pantalla = "niveles";
}

function dibujarPantallaNombre()
{
    const w = 720;
    const h = 400;
    const x = (W - w) / 2;
    const e = jugadoresEntrada(0, 450);
    const y = 150 + (1 - e) * 40;

    jugadoresChispas("#FBBF24");

    ctx.save();
    ctx.globalAlpha = e;

    // Halo dorado detrás del panel
    const halo = ctx.createRadialGradient(W / 2, y + h / 2, 40, W / 2, y + h / 2, 480);
    halo.addColorStop(0, "rgba(251,191,36,0.16)");
    halo.addColorStop(1, "rgba(251,191,36,0)");
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, W, H);

    panel(x, y, w, h, 30, 1.2);

    // Línea de luz superior del panel
    const lineaLuz = ctx.createLinearGradient(x + 60, 0, x + w - 60, 0);
    lineaLuz.addColorStop(0, "rgba(251,191,36,0)");
    lineaLuz.addColorStop(0.5, "rgba(253,230,138,0.9)");
    lineaLuz.addColorStop(1, "rgba(251,191,36,0)");
    ctx.fillStyle = lineaLuz;
    ctx.fillRect(x + 60, y + 2, w - 120, 3);

    etiqueta("★  NUEVA PARTIDA  ★", W / 2, y + 52, 14, "#FBBF24", "center");
    textoDegradado("¿QUIÉN VA A JUGAR?", W / 2, y + 108, 42, ["#F8F5EE", "#FDE68A", "#F8F5EE"], 520, "rgba(251,191,36,0.45)");
    texto("Tu resultado se guardará en el historial y el ranking con este nombre", W / 2, y + 148, 16, "#94A3B8");

    // Campo de texto (se sacude si intentas continuar sin nombre)
    const sacudida = Math.max(0, 1 - (ahora - jugadoresSacudida) / 420);
    const temblor = Math.sin(ahora / 22) * 12 * sacudida;

    const cx = x + 80 + temblor;
    const cy = y + 180;
    const cw = w - 160;
    const ch = 76;
    const error = sacudida > 0;
    const colorBorde = error ? "#F87171" : "#FBBF24";
    const pulso = 14 + 12 * Math.sin(ahora / 380);

    ctx.save();
    ctx.shadowColor = error ? "rgba(248,113,113,0.6)" : "rgba(251,191,36,0.55)";
    ctx.shadowBlur = pulso;
    ctx.fillStyle = "rgba(15,23,42,0.55)";
    rr(cx, cy, cw, ch, 18);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = colorBorde;
    ctx.lineWidth = 2.5;
    rr(cx + 1, cy + 1, cw - 2, ch - 2, 17);
    ctx.stroke();

    if (entradaNombre === "")
    {
        texto("Escribe tu nombre", W / 2 + temblor, cy + 49, 28, "rgba(148,163,184,0.6)");
    }
    else
    {
        texto(entradaNombre, W / 2 + temblor, cy + 49, 34, "#F8FAFC", true);
    }

    // Cursor que parpadea
    if (Math.floor(ahora / 500) % 2 === 0)
    {
        ctx.font = "bold 34px " + FUENTE;
        const anchoTexto = entradaNombre === "" ? 0 : ctx.measureText(entradaNombre).width;
        ctx.fillStyle = colorBorde;
        ctx.fillRect(W / 2 + temblor + anchoTexto / 2 + 4, cy + 19, 3, 38);
    }

    texto(entradaNombre.length + " / " + MAX_NOMBRE, cx + cw, cy + ch + 26, 14, "#94A3B8", false, "right");

    // En pantallas táctiles se abre un cuadro para escribir
    botones.push({
        x: cx, y: cy, ancho: cw, alto: ch, sinClic: true,
        accion: function ()
        {
            if ("ontouchstart" in window)
            {
                const n = prompt("Escribe tu nombre", entradaNombre);
                if (n !== null) entradaNombre = n.slice(0, MAX_NOMBRE);
            }
        }
    });

    dibujarBoton("REGRESAR", x + 80, y + 318, 270, 56, "gris", function ()
    {
        pantalla = "inicio";
    }, 20);

    dibujarBoton(
        "CONTINUAR  ▶", x + w - 80 - 270, y + 318, 270, 56,
        entradaNombre.trim() === "" ? "gris" : "ambar",
        confirmarNombre, 20
    );

    ctx.restore();
}

document.addEventListener("keydown", function (evento)
{
    if (pantalla !== "nombre") return;
    if (evento.ctrlKey || evento.metaKey || evento.altKey) return;

    if (evento.key === "Enter")
    {
        confirmarNombre();
    }
    else if (evento.key === "Escape")
    {
        pantalla = "inicio";
    }
    else if (evento.key === "Backspace")
    {
        entradaNombre = entradaNombre.slice(0, -1);
        evento.preventDefault();
    }
    else if (evento.key.length === 1 && entradaNombre.length < MAX_NOMBRE && /[\p{L}\p{N} ._-]/u.test(evento.key))
    {
        entradaNombre += evento.key;
    }
});

// ================== 4) RANKING E HISTORIAL ==================
function abrirRanking()
{
    pantallaAnteriorRanking = pantalla;
    pantalla = "ranking";
    rankingPestana = "Historial";
    paginaHistorial = 0;
    paginaRanking = 0;
    jugadoresReiniciarAnimacion();
}

function jugadoresFecha(milisegundos)
{
    return new Date(milisegundos).toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric" });
}

function jugadoresLinea(y)
{
    const g = ctx.createLinearGradient(70, 0, 1210, 0);
    g.addColorStop(0, "rgba(255,255,255,0.02)");
    g.addColorStop(0.5, "rgba(255,255,255,0.22)");
    g.addColorStop(1, "rgba(255,255,255,0.02)");
    ctx.strokeStyle = g;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(70, y);
    ctx.lineTo(1210, y);
    ctx.stroke();
}

function jugadoresEsMio(nombre)
{
    return jugadorNombre !== "" && nombre.trim().toLowerCase() === jugadorNombre.trim().toLowerCase();
}

function jugadoresChipEstado(estado, x, cy)
{
    const e = ESTADOS_PARTIDA[estado] || ESTADOS_PARTIDA.perdio;

    ctx.fillStyle = e.color + "26";
    rr(x, cy - 14, 132, 28, 14);
    ctx.fill();
    ctx.strokeStyle = e.color + "99";
    ctx.lineWidth = 1.3;
    rr(x + 0.65, cy - 13.35, 130.7, 26.7, 13);
    ctx.stroke();

    // Puntito de color a la izquierda
    ctx.save();
    ctx.shadowColor = e.color;
    ctx.shadowBlur = 8;
    ctx.fillStyle = e.color;
    ctx.beginPath();
    ctx.arc(x + 16, cy, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    texto(e.texto, x + 74, cy + 5, 13.5, e.color, true);
}

function jugadoresBarra(x, cy, ancho, proporcion, color)
{
    const c = color || "#FBBF24";

    ctx.fillStyle = "rgba(255,255,255,0.10)";
    rr(x, cy - 6, ancho, 12, 6);
    ctx.fill();

    if (proporcion > 0)
    {
        const largo = Math.max(12, ancho * Math.min(1, proporcion));
        const g = ctx.createLinearGradient(x, 0, x + ancho, 0);
        g.addColorStop(0, "#C58B1E");
        g.addColorStop(1, c);

        ctx.save();
        ctx.shadowColor = c;
        ctx.shadowBlur = 10;
        ctx.fillStyle = g;
        rr(x, cy - 6, largo, 12, 6);
        ctx.fill();
        ctx.restore();

        // Destello que recorre la barra
        ctx.save();
        rr(x, cy - 6, largo, 12, 6);
        ctx.clip();
        const brillo = ((ahora / 1400) % 1.6) * (largo + 60) - 40;
        const gb = ctx.createLinearGradient(x + brillo - 24, 0, x + brillo + 24, 0);
        gb.addColorStop(0, "rgba(255,255,255,0)");
        gb.addColorStop(0.5, "rgba(255,255,255,0.55)");
        gb.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = gb;
        ctx.fillRect(x, cy - 6, largo, 12);
        ctx.restore();
    }
}

// Fondo de cada fila (con color de medalla para el podio, resaltado si es del jugador actual)
function jugadoresFondoFila(y, indice, esMio, colorPodio, hover)
{
    if (colorPodio)
    {
        const g = ctx.createLinearGradient(58, 0, 1222, 0);
        g.addColorStop(0, colorPodio + "30");
        g.addColorStop(1, colorPodio + "05");
        ctx.fillStyle = g;
        rr(58, y + 2, 1164, 40, 14);
        ctx.fill();
    }
    else if (hover)
    {
        ctx.fillStyle = "rgba(255,255,255,0.07)";
        rr(58, y + 2, 1164, 40, 14);
        ctx.fill();
    }
    else if (indice % 2 === 0)
    {
        ctx.fillStyle = "rgba(255,255,255,0.025)";
        rr(58, y + 2, 1164, 40, 14);
        ctx.fill();
    }

    if (esMio)
    {
        ctx.save();
        ctx.shadowColor = "rgba(251,191,36,0.55)";
        ctx.shadowBlur = 10;
        ctx.strokeStyle = "rgba(251,191,36,0.75)";
        ctx.lineWidth = 1.6;
        rr(58.65, y + 2.65, 1162.7, 38.7, 13);
        ctx.stroke();
        ctx.restore();
    }
}

// ---------- Ranking estilo videojuego: podio + lista ----------

function jugadoresTonoAvatar(nombre)
{
    let h = 0;
    for (let i = 0; i < nombre.length; i++) h = (h * 31 + nombre.charCodeAt(i)) % 360;
    return h;
}

// Avatar redondo con la inicial del jugador y un aro de color
function jugadoresAvatar(cx, cy, r, nombre, aro)
{
    const tono = nombre ? jugadoresTonoAvatar(nombre.trim().toLowerCase()) : 0;

    ctx.save();
    ctx.shadowColor = aro;
    ctx.shadowBlur = 16;

    const g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, 2, cx, cy, r);
    if (nombre)
    {
        g.addColorStop(0, "hsl(" + tono + ",85%,70%)");
        g.addColorStop(1, "hsl(" + tono + ",70%,38%)");
    }
    else
    {
        g.addColorStop(0, "#64748B");
        g.addColorStop(1, "#334155");
    }

    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = aro;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    // Reflejo
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.beginPath();
    ctx.ellipse(cx - r * 0.25, cy - r * 0.5, r * 0.5, r * 0.22, -0.4, 0, Math.PI * 2);
    ctx.fill();

    texto(nombre ? nombre.trim().charAt(0).toUpperCase() : "?", cx, cy + r * 0.34, r * 0.95, "#FFFFFF", true);
}

function jugadoresCorona(cx, cy, s)
{
    ctx.save();
    ctx.shadowColor = "#FBBF24";
    ctx.shadowBlur = 14;

    const g = ctx.createLinearGradient(0, cy - s, 0, cy + s * 0.6);
    g.addColorStop(0, "#FEF3C7");
    g.addColorStop(1, "#D97706");
    ctx.fillStyle = g;

    ctx.beginPath();
    ctx.moveTo(cx - s, cy + s * 0.6);
    ctx.lineTo(cx - s * 1.05, cy - s * 0.5);
    ctx.lineTo(cx - s * 0.5, cy);
    ctx.lineTo(cx, cy - s * 0.9);
    ctx.lineTo(cx + s * 0.5, cy);
    ctx.lineTo(cx + s * 1.05, cy - s * 0.5);
    ctx.lineTo(cx + s, cy + s * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = "#F87171";
    ctx.beginPath(); ctx.arc(cx - s * 0.55, cy + s * 0.3, s * 0.13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#60A5FA";
    ctx.beginPath(); ctx.arc(cx, cy + s * 0.3, s * 0.15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#34D399";
    ctx.beginPath(); ctx.arc(cx + s * 0.55, cy + s * 0.3, s * 0.13, 0, Math.PI * 2); ctx.fill();
}

// Confeti que cae y gira detrás del podio
function jugadoresConfeti(x0, y0, x1, y1)
{
    const colores = ["#FBBF24", "#F8FAFC", "#60A5FA", "#F472B6", "#34D399"];

    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, y0, x1 - x0, y1 - y0);
    ctx.clip();

    for (let i = 0; i < 34; i++)
    {
        const velocidad = 0.03 + (i % 5) * 0.012;
        const x = x0 + ((i * 67) % (x1 - x0)) + Math.sin(ahora / 900 + i) * 14;
        const y = y0 + ((i * 131 + ahora * velocidad) % (y1 - y0));

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(ahora / 400 + i);
        ctx.scale(1, Math.cos(ahora / 250 + i));
        ctx.globalAlpha = 0.75;
        ctx.fillStyle = colores[i % colores.length];
        ctx.fillRect(-5, -3, 10, 6);
        ctx.restore();
    }

    ctx.restore();
}

// Bloque brillante del podio (borde superior redondeado, cara superior clara)
function jugadoresBloquePodio(x, base, w, h, colores)
{
    if (h < 2) return;

    const top = base - h;

    ctx.save();
    ctx.beginPath();
    ctx.rect(x - 4, top - 4, w + 8, h + 4);
    ctx.clip();

    const g = ctx.createLinearGradient(0, top, 0, base);
    g.addColorStop(0, colores[0]);
    g.addColorStop(1, colores[1]);
    ctx.fillStyle = g;
    rr(x, top, w, h + 30, 16);
    ctx.fill();

    const lado = ctx.createLinearGradient(x, 0, x + w, 0);
    lado.addColorStop(0, "rgba(255,255,255,0.30)");
    lado.addColorStop(0.5, "rgba(255,255,255,0)");
    lado.addColorStop(1, "rgba(0,0,0,0.16)");
    ctx.fillStyle = lado;
    rr(x, top, w, h + 30, 16);
    ctx.fill();

    ctx.fillStyle = "rgba(255,255,255,0.40)";
    rr(x + 8, top + 7, w - 16, 12, 6);
    ctx.fill();

    ctx.strokeStyle = "rgba(255,255,255,0.6)";
    ctx.lineWidth = 2;
    rr(x + 1, top + 1, w - 2, h + 28, 15);
    ctx.stroke();

    ctx.restore();
}

function dibujarPodio(lista)
{
    const base = 590;

    // orden de dibujo: 3º, 2º y al final el 1º (queda al frente)
    const bloques = [
        { idx: 2, x: 400, w: 150, h: 120, c: ["#FED7AA", "#EA580C"], aro: "#FB923C", num: 40, retardo: 60 },
        { idx: 1, x: 70, w: 150, h: 155, c: ["#F8FAFC", "#94A3B8"], aro: "#E2E8F0", num: 44, retardo: 200 },
        { idx: 0, x: 226, w: 168, h: 210, c: ["#FDE68A", "#D97706"], aro: "#FBBF24", num: 54, retardo: 340 }
    ];

    // Brillo en el suelo
    ctx.save();
    ctx.translate(310, base + 4);
    ctx.scale(1, 0.14);
    const suelo = ctx.createRadialGradient(0, 0, 10, 0, 0, 270);
    suelo.addColorStop(0, "rgba(251,191,36,0.55)");
    suelo.addColorStop(1, "rgba(251,191,36,0)");
    ctx.fillStyle = suelo;
    ctx.beginPath();
    ctx.arc(0, 0, 270, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    bloques.forEach(function (b)
    {
        const p = lista[b.idx] || null;
        const e = jugadoresEntrada(b.retardo, 520);
        const top = base - b.h;
        const cx = b.x + b.w / 2;

        jugadoresBloquePodio(b.x, base, b.w, b.h * e, b.c);

        const eTexto = jugadoresEntrada(b.retardo + 380, 320);

        ctx.save();
        ctx.globalAlpha = eTexto;

        // Número grande con relieve
        const yNum = top + 20 + b.num * 0.85;
        texto(String(b.idx + 1), cx + 2, yNum + 2, b.num, "rgba(255,255,255,0.5)", true);
        texto(String(b.idx + 1), cx, yNum, b.num, "#1E293B", true);

        texto(p ? p.nombre : "— libre —", cx, yNum + 30, p ? 17 : 15, "#1E293B", true);
        if (p)
        {
            texto(p.palabras + " / " + p.total, cx, yNum + 52, 14, "rgba(30,41,59,0.85)", true);
        }

        // Avatar flotando sobre el bloque
        const radio = b.idx === 0 ? 46 : 38;
        const cy = top - radio - 10 + Math.sin(ahora / 600 + b.idx * 1.3) * 4 - (1 - eTexto) * 40;

        jugadoresAvatar(cx, cy, radio, p ? p.nombre : "", b.aro);

        if (p && b.idx === 0)
        {
            jugadoresCorona(cx, cy - radio - 14, 17);
        }

        if (p && jugadoresEsMio(p.nombre))
        {
            ctx.fillStyle = "#FBBF24";
            rr(cx + radio - 18, cy - radio - 4, 36, 20, 10);
            ctx.fill();
            texto("TÚ", cx + radio, cy - radio + 11, 12, "#1E293B", true);
        }

        ctx.restore();
    });
}

function dibujarListaRanking(lista, acento, pagina)
{
    etiqueta("#", 622, 228, 12, "#94A3B8", "center");
    etiqueta("JUGADOR", 718, 228, 12, "#94A3B8");
    etiqueta("ACIERTOS", 892, 228, 12, "#94A3B8");
    etiqueta("ESTADO", 1082, 228, 12, "#94A3B8");

    const linea = ctx.createLinearGradient(590, 0, 1220, 0);
    linea.addColorStop(0, "rgba(255,255,255,0.22)");
    linea.addColorStop(1, "rgba(255,255,255,0.02)");
    ctx.strokeStyle = linea;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(590, 240);
    ctx.lineTo(1220, 240);
    ctx.stroke();

    for (let i = 0; i < FILAS_RANKING; i++)
    {
        const idx = 3 + pagina * FILAS_RANKING + i;
        const p = lista[idx] || null;
        const e = jugadoresEntrada(500 + i * 80, 360);
        const y = 252 + i * 68;
        const cy = y + 31;

        ctx.save();
        ctx.globalAlpha = e;
        ctx.translate((1 - e) * 60, 0);

        if (!p)
        {
            // Puesto vacío
            ctx.fillStyle = "rgba(255,255,255,0.03)";
            rr(590, y, 630, 62, 16);
            ctx.fill();

            ctx.setLineDash([8, 6]);
            ctx.strokeStyle = "rgba(255,255,255,0.16)";
            ctx.lineWidth = 1.5;
            rr(590.75, y + 0.75, 628.5, 60.5, 15);
            ctx.stroke();
            ctx.setLineDash([]);

            texto((idx + 1) + "º", 622, cy + 9, 24, "#475569", true);
            texto("Puesto libre · ¡puede ser tuyo!", 718, cy + 6, 17, "#64748B", false, "left");
        }
        else
        {
            const esMio = jugadoresEsMio(p.nombre);
            const hover = dentro(mouseX, mouseY, 590, y, 630, 62);

            ctx.fillStyle = hover ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.07)";
            rr(590, y, 630, 62, 16);
            ctx.fill();

            ctx.fillStyle = acento;
            rr(590, y + 12, 5, 38, 3);
            ctx.fill();

            if (esMio)
            {
                ctx.save();
                ctx.shadowColor = "rgba(251,191,36,0.55)";
                ctx.shadowBlur = 10;
                ctx.strokeStyle = "rgba(251,191,36,0.8)";
                ctx.lineWidth = 1.8;
                rr(590.9, y + 0.9, 628.2, 60.2, 15);
                ctx.stroke();
                ctx.restore();
            }

            texto((idx + 1) + "º", 622, cy + 9, idx + 1 >= 100 ? 20 : 26, "#CBD5E1", true);
            jugadoresAvatar(680, cy, 22, p.nombre, acento);

            texto(p.nombre, 718, cy - 2, 19, "#F8FAFC", true, "left");
            texto(jugadoresDetalle(p), 718, cy + 17, 12, "#94A3B8", false, "left");

            jugadoresBarra(892, cy, 84, p.palabras / p.total, acento);
            texto(p.palabras + " / " + p.total, 986, cy + 6, 17, "#F8FAFC", true, "left");

            jugadoresChipEstado(p.estado, 1082, cy);
        }

        ctx.restore();
    }
}

function dibujarTablaRanking()
{
    const lista = jugadoresMejores(rankingPestana);
    const acento = COLORES_PESTANA[rankingPestana] || "#FBBF24";
    const paginas = Math.max(1, Math.ceil(Math.max(0, lista.length - 3) / FILAS_RANKING));
    paginaRanking = limitar(paginaRanking, 0, paginas - 1);

    etiqueta("★  SALÓN DE LA FAMA  ★", 310, 228, 13, "#FBBF24", "center");

    if (lista.length > 0) jugadoresConfeti(60, 244, 560, 598);

    dibujarPodio(lista);

    // Divisor vertical entre podio y lista
    const div = ctx.createLinearGradient(0, 214, 0, 600);
    div.addColorStop(0, "rgba(255,255,255,0)");
    div.addColorStop(0.5, "rgba(255,255,255,0.2)");
    div.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = div;
    ctx.fillRect(573, 214, 2, 386);

    dibujarListaRanking(lista, acento, paginaRanking);

    if (lista.length === 0)
    {
        texto("¡Juega una partida para ser el primero del ranking!", 905, 606, 15, "#FDE68A", true);
    }

    // Criterio de los puestos y paginación
    texto("Empates: más palabras › menos errores › menos pistas › menos tiempo", 310, 650, 13, "#94A3B8", false, "left");

    if (paginas > 1)
    {
        texto("Página " + (paginaRanking + 1) + " de " + paginas + "  ·  " + lista.length + " jugadores", 310, 673, 14, "#CBD5E1", false, "left");

        dibujarBoton("‹ ANTERIOR", 840, 626, 190, 56, paginaRanking > 0 ? "ambar" : "gris", function ()
        {
            if (paginaRanking > 0) { paginaRanking--; jugadoresReiniciarAnimacion(); }
        }, 17);

        dibujarBoton("SIGUIENTE ›", 1050, 626, 190, 56, paginaRanking < paginas - 1 ? "ambar" : "gris", function ()
        {
            if (paginaRanking < paginas - 1) { paginaRanking++; jugadoresReiniciarAnimacion(); }
        }, 17);
    }
}

// Ranking general (podio del Historial): suma del mejor resultado de cada jugador en cada modo
function jugadoresMejoresGlobal()
{
    const totalGlobal = PALABRAS_POR_NIVEL * 3 + PALABRAS_MODO_INDIVIDUAL * 3;
    const por = {};

    Object.keys(recordsJugadores).forEach(function (k)
    {
        const p = recordsJugadores[k];
        const n = p.nombre.trim().toLowerCase();

        if (!por[n])
        {
            por[n] = { nombre: p.nombre, palabras: 0, total: totalGlobal, modos: 0, errores: 0, fecha: 0, estado: "perdio" };
        }

        const g = por[n];
        g.palabras += p.palabras;
        if (p.estado === "completo") g.modos++;
        g.errores += (typeof p.errores === "number" ? p.errores : 0);
        if (p.fecha > g.fecha) { g.fecha = p.fecha; g.nombre = p.nombre; }
    });

    return Object.keys(por).map(function (k)
    {
        const g = por[k];
        g.estado = g.modos >= 4 ? "completo" : "perdio";
        return g;
    }).sort(function (a, b)
    {
        return (b.palabras - a.palabras) || (b.modos - a.modos) || (a.errores - b.errores) || (a.fecha - b.fecha);
    });
}

function dibujarTablaHistorial()
{
    const lista = historialPartidas.slice().reverse();      // las más recientes primero
    const paginas = Math.max(1, Math.ceil(lista.length / FILAS_POR_PAGINA));
    paginaHistorial = limitar(paginaHistorial, 0, paginas - 1);

    const top = jugadoresMejoresGlobal();

    // ----- Izquierda: podio con los 3 mejores de todos los modos -----
    etiqueta("★  SALÓN DE LA FAMA  ★", 310, 228, 13, "#FBBF24", "center");

    if (top.length > 0) jugadoresConfeti(60, 244, 560, 598);

    dibujarPodio(top);
    texto("Puntaje total: suma de su mejor resultado en cada modo", 310, 609, 12, "#94A3B8", false);

    const div = ctx.createLinearGradient(0, 214, 0, 600);
    div.addColorStop(0, "rgba(255,255,255,0)");
    div.addColorStop(0.5, "rgba(255,255,255,0.2)");
    div.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = div;
    ctx.fillRect(573, 214, 2, 386);

    // ----- Derecha: todas las partidas -----
    etiqueta("JUGADOR", 660, 228, 12, "#94A3B8");
    etiqueta("MODO", 818, 228, 12, "#94A3B8");
    etiqueta("ACIERTOS", 918, 228, 12, "#94A3B8");
    etiqueta("ESTADO", 1082, 228, 12, "#94A3B8");

    const linea = ctx.createLinearGradient(590, 0, 1220, 0);
    linea.addColorStop(0, "rgba(255,255,255,0.22)");
    linea.addColorStop(1, "rgba(255,255,255,0.02)");
    ctx.strokeStyle = linea;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(590, 240);
    ctx.lineTo(1220, 240);
    ctx.stroke();

    if (lista.length === 0)
    {
        const flota = Math.sin(ahora / 500) * 6;
        texto("📜", 905, 380 + flota, 54, "#A78BFA");
        texto("Aún no se ha jugado ninguna partida", 905, 440, 20, "#CBD5E1", true);
        texto("Aquí aparecerán todos los intentos de todos los jugadores", 905, 470, 15, "#94A3B8");
        return;
    }

    const pagina = lista.slice(paginaHistorial * FILAS_POR_PAGINA, (paginaHistorial + 1) * FILAS_POR_PAGINA);

    pagina.forEach(function (p, i)
    {
        const e = jugadoresEntrada(500 + i * 80, 360);
        const y = 252 + i * 68;
        const cy = y + 31;
        const esMio = jugadoresEsMio(p.nombre);
        const hover = dentro(mouseX, mouseY, 590, y, 630, 62);
        const colorModo = COLORES_PESTANA[p.modo] || "#A78BFA";
        const estado = ESTADOS_PARTIDA[p.estado] || ESTADOS_PARTIDA.perdio;

        ctx.save();
        ctx.globalAlpha = e;
        ctx.translate((1 - e) * 60, 0);

        ctx.fillStyle = hover ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.07)";
        rr(590, y, 630, 62, 16);
        ctx.fill();

        // Franja del color del estado
        ctx.fillStyle = estado.color;
        rr(590, y + 12, 5, 38, 3);
        ctx.fill();

        if (esMio)
        {
            ctx.save();
            ctx.shadowColor = "rgba(251,191,36,0.55)";
            ctx.shadowBlur = 10;
            ctx.strokeStyle = "rgba(251,191,36,0.8)";
            ctx.lineWidth = 1.8;
            rr(590.9, y + 0.9, 628.2, 60.2, 15);
            ctx.stroke();
            ctx.restore();
        }

        // Jugador, nivel donde se quedó y fecha
        jugadoresAvatar(626, cy, 22, p.nombre, colorModo);
        texto(p.nombre, 660, cy - 2, 18, "#F8FAFC", true, "left");
        texto(p.nivel + " · " + jugadoresFecha(p.fecha), 660, cy + 17, 12, "#94A3B8", false, "left");

        // Modo (color de su pestaña)
        ctx.fillStyle = colorModo + "26";
        rr(818, cy - 13, 88, 26, 13);
        ctx.fill();
        ctx.strokeStyle = colorModo + "AA";
        ctx.lineWidth = 1.3;
        rr(818.65, cy - 12.35, 86.7, 24.7, 12);
        ctx.stroke();
        texto(p.modo, 862, cy + 5, 12.5, colorModo, true);

        // Aciertos
        jugadoresBarra(918, cy - 5, 66, p.palabras / p.total, colorModo);
        texto(p.palabras + " / " + p.total, 998, cy + 1, 16, "#F8FAFC", true, "left");
        if (p.estado !== "completo")
        {
            texto("faltan " + (p.total - p.palabras), 998, cy + 19, 12, "#94A3B8", false, "left");
        }

        jugadoresChipEstado(p.estado, 1082, cy);

        ctx.restore();
    });

    // Resumen y paginación
    texto(lista.length + (lista.length === 1 ? " partida registrada" : " partidas registradas"), 320, 662, 15, "#94A3B8", false, "left");
    texto("Página " + (paginaHistorial + 1) + " de " + paginas, 640, 662, 16, "#CBD5E1");

    dibujarBoton("‹ ANTERIOR", 840, 626, 190, 56, paginaHistorial > 0 ? "ambar" : "gris", function ()
    {
        if (paginaHistorial > 0) { paginaHistorial--; jugadoresReiniciarAnimacion(); }
    }, 17);

    dibujarBoton("SIGUIENTE ›", 1050, 626, 190, 56, paginaHistorial < paginas - 1 ? "ambar" : "gris", function ()
    {
        if (paginaHistorial < paginas - 1) { paginaHistorial++; jugadoresReiniciarAnimacion(); }
    }, 17);
}

function dibujarRanking() 
{
    jugadoresChispas(COLORES_PESTANA[rankingPestana]);

    // Encabezado con brillo
    ctx.save();
    ctx.shadowColor = "rgba(251,191,36,0.55)";
    ctx.shadowBlur = 18;
    texto("🏆 RANKING Y HISTORIAL", 40, 74, 38, "#F8FAFC", true, "left");
    ctx.restore();

    const lineaTitulo = ctx.createLinearGradient(40, 0, 520, 0);
    lineaTitulo.addColorStop(0, "#FBBF24");
    lineaTitulo.addColorStop(1, "rgba(251,191,36,0)");
    ctx.fillStyle = lineaTitulo;
    ctx.fillRect(40, 86, 480, 3);

    texto("Los mejores resultados de cada modo y todas las partidas jugadas", 40, 112, 18, "#94A3B8", false, "left");

    // Pestañas con su color
    let px = 40;

    ["Historial", "Completo", "Fácil", "Intermedio", "Difícil"].forEach(function (nombre) {

        const ancho = nombre === "Historial" ? 190 : 180;
        const activa = rankingPestana === nombre;
        const color = COLORES_PESTANA[nombre];
        const hover = dentro(mouseX, mouseY, px, 126, ancho, 44);

        ctx.save();

        if (activa) 
        {
            ctx.shadowColor = color;
            ctx.shadowBlur = 16;
        }

        ctx.fillStyle = activa ? color + "33" : (hover ? "rgba(255,255,255,0.13)" : "rgba(255,255,255,0.07)");
        rr(px, 126, ancho, 44, 22);
        ctx.fill();
        ctx.restore();

        ctx.strokeStyle = activa ? color : (hover ? "rgba(255,255,255,0.35)" : "rgba(255,255,255,0.16)");
        ctx.lineWidth = activa ? 2.2 : 1.5;
        rr(px + 1, 127, ancho - 2, 42, 21);
        ctx.stroke();

        etiqueta(nombre.toUpperCase(), px + ancho / 2, 153, 14, activa ? "#FFFFFF" : (hover ? "#F1F5F9" : "#CBD5E1"), "center");

        botones.push({
            x: px, y: 126, ancho: ancho, alto: 44,
            accion: function () 
            {
                rankingPestana = nombre;
                paginaHistorial = 0;
                paginaRanking = 0;
                jugadoresReiniciarAnimacion();
            }
        });

        px += ancho + 12;
    });

    panel(40, 190, 1200, 426, 24);

    // Filo de color en el borde superior del panel, según la pestaña
    const acento = COLORES_PESTANA[rankingPestana] || "#FBBF24";
    const filo = ctx.createLinearGradient(80, 0, 1200, 0);
    filo.addColorStop(0, acento + "00");
    filo.addColorStop(0.5, acento);
    filo.addColorStop(1, acento + "00");
    ctx.fillStyle = filo;
    ctx.fillRect(80, 191, 1120, 3);

    if (rankingPestana === "Historial") 
    {
        dibujarTablaHistorial();
    } else {
        dibujarTablaRanking();
    }

    dibujarBoton("‹ REGRESAR", 40, 626, 240, 56, "gris", function () 
    {
        pantalla = pantallaAnteriorRanking;
    }, 20);
}

// ================== PANTALLAS DE JUGADOR INTEGRADAS ==================

// Las pantallas nuevas se dibujan justo antes de los botones de sonido
const _dibujarControlesSonidoJugadores = dibujarControlesSonido;
dibujarControlesSonido = function () 
{
    jugadoresContarTiempo();

    if (pantalla === "nombre") 
    {
        dibujarPantallaNombre();
    } else if (pantalla === "ranking")
     {
        dibujarRanking();
    }

    _dibujarControlesSonidoJugadores();
};

bucle();