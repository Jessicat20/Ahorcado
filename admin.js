const CLAVE_BANCO_ADMIN = "banco_palabras_admin";
const CLAVE_CONFIG_ADMIN = "config_juego_admin";
const CLAVE_PIN_ADMIN = "pin_admin";
const PIN_PREDETERMINADO = "1234";

const LARGO_MIN_PALABRA = 3;
const LARGO_MAX_PALABRA = 12;
const MINIMO_POR_NIVEL = 5;         // palabras mínimas que debe tener cada nivel
const FILAS_VISIBLES = 10;

// Copias de lo que trae el juego, para poder restaurarlo
const BANCO_ORIGINAL = JSON.parse(JSON.stringify(bancoPalabras));
const CONFIG_ORIGINAL = {
    porNivel: PALABRAS_POR_NIVEL,
    porRonda: PALABRAS_POR_RONDA,
    rondas: Math.max(1, Math.round(PALABRAS_MODO_INDIVIDUAL / PALABRAS_POR_RONDA))
};

let adminPin = adminLeerPin();
let adminAutenticado = false;
let adminPestana = "palabras";          // "palabras" | "config"
let adminCategoria = categorias[0];
let adminTexto = "";                    // palabra que se está escribiendo
let adminNivel = 0;                     // nivel elegido para la palabra
let adminNivelManual = false;           // true si el administrador eligió el nivel a mano
let adminEditando = null;               // { palabra, nivel } cuando se edita una palabra
let adminBorrar = null;                 // { palabra, nivel, hasta } confirmación de borrado
let adminDesplazamiento = 0;
let adminPinLogin = "";
let adminPinNuevo = "";
let adminRestaurarHasta = 0;            // confirmación para restaurar palabras originales
let adminConfigBloqueada = false;       // true si las constantes siguen siendo "const"
let adminConfig = Object.assign({}, CONFIG_ORIGINAL); // configuración general
let adminConfigPorCategoria = {};
let adminVistaConfig = "general"; // "general" | "categoria"
let adminCategoriaConfig = categorias[0];
let adminMenuCategorias = false;
let adminConfirmarRestauracion = false;
let adminConfigOriginalTemporal = null;
let adminConfirmarGuardarConfig = false;

// ================== GUARDADO Y CARGA ==================
function adminLeerPin()
{
    try
    {
        return localStorage.getItem(CLAVE_PIN_ADMIN) || PIN_PREDETERMINADO;
    }
    catch (e)
    {
        return PIN_PREDETERMINADO;
    }
}

function adminGuardarBanco()
{
    try
    {
        localStorage.setItem(CLAVE_BANCO_ADMIN, JSON.stringify(bancoPalabras));
    }
    catch (e)
    {
    }
}

function adminCargarBanco()
{
    try
    {
        const guardado = JSON.parse(localStorage.getItem(CLAVE_BANCO_ADMIN));
        if (!guardado) return;

        categorias.forEach(function (c)
        {
            if (!guardado[c]) return;
            CLAVES_NIVEL.forEach(function (k)
            {
                if (Array.isArray(guardado[c][k]) && guardado[c][k].length > 0)
                {
                    bancoPalabras[c][k].length = 0;
                    guardado[c][k].forEach(function (p)
                    {
                        bancoPalabras[c][k].push(p);
                    });
                }
            });
        });
    }
    catch (e)
    {
    }
}

function adminGuardarConfig()
{
    try
    {
        localStorage.setItem(CLAVE_CONFIG_ADMIN, JSON.stringify({
            general: adminConfig,
            porCategoria: adminConfigPorCategoria
        }));
    }
    catch (e)
    {
    }
}

function adminCargarConfig()
{
    try
    {
        const g = JSON.parse(localStorage.getItem(CLAVE_CONFIG_ADMIN));
        if (!g) return;

        // Compatibilidad con la versión anterior, que guardaba solo un objeto
        const general = g.general || g;
        ["porNivel", "porRonda", "rondas"].forEach(function (k)
        {
            if (Number.isInteger(general[k]) && general[k] > 0) adminConfig[k] = general[k];
        });

        if (g.porCategoria && typeof g.porCategoria === "object")
        {
            categorias.forEach(function (c)
            {
                const cfg = g.porCategoria[c];
                if (!cfg) return;
                adminConfigPorCategoria[c] = Object.assign({}, adminConfig, cfg);
            });
        }
    }
    catch (e)
    {
    }
}

function adminConfigActual()
{
    if (adminVistaConfig === "categoria")
    {
        return adminConfigPorCategoria[adminCategoriaConfig] || adminConfig;
    }
    return adminConfig;
}

function adminGuardarConfigActual()
{
    if (adminVistaConfig === "categoria")
    {
        adminConfigPorCategoria[adminCategoriaConfig] = Object.assign({}, adminConfigActual());
    }
    adminGuardarConfig();
}

// Crear una copia de seguridad de la configuración actual
function adminCopiarConfig()
{
    return JSON.parse(JSON.stringify({
        general: adminConfig,
        porCategoria: adminConfigPorCategoria
    }));
}

// Comprobar si existen cambios sin guardar
function adminHayCambiosConfig()
{
    if (!adminConfigOriginalTemporal) return false;

    return JSON.stringify({
        general: adminConfig,
        porCategoria: adminConfigPorCategoria
    }) !== JSON.stringify(adminConfigOriginalTemporal);
}

// Guardar definitivamente la configuración
function adminConfirmarGuardarConfiguracion()
{
    adminGuardarConfig();

    // Aplicar la configuración general al juego
    adminAplicarConfig();

    // Actualizar la copia de seguridad
    adminConfigOriginalTemporal = adminCopiarConfig();

    adminConfirmarGuardarConfig = false;

    mostrarAviso("Configuración guardada correctamente", "exito");
}

// Cancelar los cambios que todavía no se han guardado
function adminCancelarCambiosConfig()
{
    if (adminConfigOriginalTemporal)
    {
        adminConfig = Object.assign({}, adminConfigOriginalTemporal.general);

        adminConfigPorCategoria = JSON.parse(
            JSON.stringify(adminConfigOriginalTemporal.porCategoria)
        );
    }

    adminAplicarConfig();
    adminConfirmarGuardarConfig = false;

    mostrarAviso("Cambios cancelados", "info");
}

// ================== CONFIGURACIÓN DE RONDAS ==================

// Reparto automático de la cantidad entre los niveles:
//   Nivel 1 -> todas fáciles
//   Nivel 2 -> 40 % fáciles + 60 % intermedias
//   Nivel 3 -> 40 % intermedias + 60 % difíciles
function adminReparto(nivel, n)
{
    if (nivel === 0) return [n, 0, 0];
    const parte = Math.round(n * 0.4);
    return nivel === 1 ? [parte, n - parte, 0] : [0, parte, n - parte];
}

function adminConstruirMezcla(nivel, n)
{
    const mezcla = [];
    adminReparto(nivel, n).forEach(function (cantidad, dificultad)
    {
        for (let i = 0; i < cantidad; i++) mezcla.push(dificultad);
    });
    return mezcla;
}

// Máximo seguro: general toma el mínimo de todas las categorías;
// una configuración individual toma el mínimo de los niveles de esa categoría.
function adminMaxPermitido(categoria)
{
    let minimo = Infinity;
    const listaCategorias = categoria ? [categoria] : categorias;
    listaCategorias.forEach(function (c)
    {
        CLAVES_NIVEL.forEach(function (k)
        {
            minimo = Math.min(minimo, bancoPalabras[c][k].length);
        });
    });
    return minimo === Infinity ? 0 : minimo;
}

function adminNecesarias()
{
    const cfg = adminConfigActual();
    return Math.max(cfg.porNivel, cfg.rondas * cfg.porRonda);
}

function adminAjustarConfig(config, categoria)
{
    const cfg = config || adminConfig;
    const max = adminMaxPermitido(categoria);
    cfg.porNivel = Math.max(1, Math.min(cfg.porNivel, Math.max(1, max)));
    cfg.porRonda = Math.max(1, Math.min(cfg.porRonda, Math.max(1, max)));
    cfg.rondas = Math.max(1, Math.min(cfg.rondas, Math.max(1, Math.floor(max / cfg.porRonda))));
}

function adminAplicarConfig()
{
    try
    {
        PALABRAS_POR_NIVEL = adminConfig.porNivel;
        PALABRAS_POR_RONDA = adminConfig.porRonda;
        PALABRAS_MODO_INDIVIDUAL = adminConfig.rondas * adminConfig.porRonda;
        adminConfigBloqueada = false;
    }
    catch (e)
    {
        adminConfigBloqueada = true;
        return;
    }

    for (let nivel = 0; nivel < 3; nivel++)
    {
        MEZCLA_NIVEL[nivel] = adminConstruirMezcla(nivel, adminConfig.porNivel);
    }
}

function adminCambiarConfig(campo, valor)
{
    const cfg = adminConfigActual();

    cfg[campo] = valor;

    adminAjustarConfig(
        cfg,
        adminVistaConfig === "categoria" ? adminCategoriaConfig : null
    );

    if (adminVistaConfig === "categoria")
    {
        adminConfigPorCategoria[adminCategoriaConfig] =
            Object.assign({}, cfg);
    }
}

// En modo individual se juega como máximo la cantidad configurada
function prepararNivel()
{
    colaNivel = [];
    const cfg = adminConfigPorCategoria[categoriaSeleccionada] || adminConfig;

    // Aplicar la configuración correspondiente a la categoría que se está jugando.
    try
    {
        PALABRAS_POR_NIVEL = cfg.porNivel;
        PALABRAS_POR_RONDA = cfg.porRonda;
        PALABRAS_MODO_INDIVIDUAL = cfg.rondas * cfg.porRonda;
        for (let n = 0; n < 3; n++)
        {
            MEZCLA_NIVEL[n] = adminConstruirMezcla(n, cfg.porNivel);
        }
    }
    catch (e)
    {
    }

    if (modoJuego === "individual")
    {
        const disponibles = bancoPalabras[categoriaSeleccionada][CLAVES_NIVEL[nivelActual]]
            .filter(function (p) { return !palabrasUsadas.includes(p); });

        const totalConfigurado = cfg.rondas * cfg.porRonda;
        colaNivel = Array(Math.min(disponibles.length, totalConfigurado)).fill(nivelActual);
    }
    else
    {
        const mezcla = adminConstruirMezcla(nivelActual, cfg.porNivel);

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

// ================== PALABRAS ==================
function adminNormalizar(texto)
{
    return texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z]/g, "");
}

function adminNivelSugerido(palabra)
{
    return palabra.length <= 5 ? 0 : (palabra.length <= 8 ? 1 : 2);
}

function adminActualizarNivel()
{
    if (!adminNivelManual && adminTexto.length >= LARGO_MIN_PALABRA)
    {
        adminNivel = adminNivelSugerido(adminTexto);
    }
}

function adminMayuscula(palabra)
{
    return palabra.charAt(0).toUpperCase() + palabra.slice(1);
}

function adminLimpiarEntrada()
{
    adminTexto = "";
    adminEditando = null;
    adminNivelManual = false;
    adminNivel = 0;
}

function adminIniciarEdicion(palabra, nivel)
{
    adminEditando = { palabra: palabra, nivel: nivel };
    adminTexto = palabra;
    adminNivel = nivel;
    adminNivelManual = true;
}

function adminCancelarEdicion()
{
    adminLimpiarEntrada();
}

// Devuelve "" si se puede quitar una palabra de ese nivel, o el motivo si no
function adminPuedeEliminar(categoria, nivel)
{
    const resto = bancoPalabras[categoria][CLAVES_NIVEL[nivel]].length - 1;

    if (resto < MINIMO_POR_NIVEL)
    {
        return "Cada nivel necesita al menos " + MINIMO_POR_NIVEL + " palabras";
    }

    let otros = Infinity;
    categorias.forEach(function (c)
    {
        CLAVES_NIVEL.forEach(function (k, d)
        {
            if (!(c === categoria && d === nivel)) otros = Math.min(otros, bancoPalabras[c][k].length);
        });
    });

    if (Math.min(resto, otros) < adminNecesarias())
    {
        return "Reduce primero las palabras por partida en Configuración";
    }

    return "";
}

function adminGuardarPalabra()
{
    const palabra = adminTexto;

    if (palabra.length < LARGO_MIN_PALABRA)
    {
        mostrarAviso("La palabra debe tener al menos " + LARGO_MIN_PALABRA + " letras", "error");
        return;
    }

    const categoria = adminCategoria;

    // No repetir dentro de la categoría
    for (let d = 0; d < 3; d++)
    {
        const existe = bancoPalabras[categoria][CLAVES_NIVEL[d]].includes(palabra);
        const esLaMisma = adminEditando && adminEditando.palabra === palabra && adminEditando.nivel === d;
        if (existe && !esLaMisma)
        {
            mostrarAviso("«" + palabra + "» ya existe en el nivel " + NIVELES[d], "error");
            return;
        }
    }

    if (adminEditando)
    {
        if (adminEditando.nivel !== adminNivel)
        {
            const motivo = adminPuedeEliminar(categoria, adminEditando.nivel);
            if (motivo)
            {
                mostrarAviso(motivo, "error");
                return;
            }
        }

        const origen = bancoPalabras[categoria][CLAVES_NIVEL[adminEditando.nivel]];
        origen.splice(origen.indexOf(adminEditando.palabra), 1);
    }

    bancoPalabras[categoria][CLAVES_NIVEL[adminNivel]].push(palabra);
    adminGuardarBanco();

    mostrarAviso(
        "«" + adminMayuscula(palabra) + "» " + (adminEditando ? "guardada" : "agregada") +
        " en " + NIVELES[adminNivel] + " (" + categoria + ")",
        "exito"
    );

    adminLimpiarEntrada();
}

function adminPedirBorrado(palabra, nivel)
{
    const confirmando = adminBorrar && adminBorrar.palabra === palabra &&
        adminBorrar.nivel === nivel && ahora < adminBorrar.hasta;

    if (!confirmando)
    {
        adminBorrar = { palabra: palabra, nivel: nivel, hasta: performance.now() + 2500 };
        return;
    }

    const motivo = adminPuedeEliminar(adminCategoria, nivel);
    if (motivo)
    {
        mostrarAviso(motivo, "error");
        adminBorrar = null;
        return;
    }

    const lista = bancoPalabras[adminCategoria][CLAVES_NIVEL[nivel]];
    lista.splice(lista.indexOf(palabra), 1);
    adminGuardarBanco();
    adminBorrar = null;

    if (adminEditando && adminEditando.palabra === palabra) adminLimpiarEntrada();

    mostrarAviso("«" + adminMayuscula(palabra) + "» eliminada de " + NIVELES[nivel], "info");
}

function adminRestaurarPalabras()
{
    categorias.forEach(function (c)
    {
        CLAVES_NIVEL.forEach(function (k)
        {
            bancoPalabras[c][k].length = 0;
            BANCO_ORIGINAL[c][k].forEach(function (p)
            {
                bancoPalabras[c][k].push(p);
            });
        });
    });

    try
    {
        localStorage.removeItem(CLAVE_BANCO_ADMIN);
    }
    catch (e)
    {
    }

    adminLimpiarEntrada();
    adminAjustarConfig();
    adminAplicarConfig();
    adminGuardarConfig();
    mostrarAviso("Palabras originales restauradas", "exito");
}

function adminRestaurarConfig()
{
    if (adminVistaConfig === "categoria")
    {
        delete adminConfigPorCategoria[adminCategoriaConfig];

        mostrarAviso(
            "La categoría utilizará la configuración general al guardar",
            "info"
        );
    }
    else
    {
        adminConfig = Object.assign({}, CONFIG_ORIGINAL);

        adminAjustarConfig(adminConfig);

        adminConfigPorCategoria = {};

        mostrarAviso(
            "Valores predeterminados preparados. Presiona GUARDAR CONFIGURACIÓN",
            "info"
        );
    }
}

// ================== ACCESO ==================
function abrirAdminLogin()
{
    adminPinLogin = "";
    pantalla = "adminLogin";
}

function adminIntentarEntrar()
{
    if (adminPinLogin === adminPin)
    {
        adminAutenticado = true;
        adminPestana = "palabras";
        adminCategoria = categorias[0];
        adminLimpiarEntrada();
        adminDesplazamiento = 0;
        adminPinNuevo = "";
        pantalla = "admin";
        mostrarAviso("Bienvenido, administrador", "exito");
    }
    else
    {
        adminPinLogin = "";
        mostrarAviso("PIN incorrecto", "error");
    }
}

function adminGuardarPin()
{
    if (!/^\d{4,8}$/.test(adminPinNuevo))
    {
        mostrarAviso("El PIN debe tener de 4 a 8 números", "error");
        return;
    }

    adminPin = adminPinNuevo;
    try
    {
        localStorage.setItem(CLAVE_PIN_ADMIN, adminPin);
    }
    catch (e)
    {
    }
    adminPinNuevo = "";
    mostrarAviso("PIN actualizado", "exito");
}

function adminCerrarSesion()
{
    adminAutenticado = false;
    pantalla = "inicio";
}

// En pantallas táctiles se pide el texto con un cuadro
function adminPedir(titulo, actual)
{
    if ("ontouchstart" in window) return prompt(titulo, actual);
    return null;
}

// ================== PIEZAS DE DISEÑO ==================
function adminCampo(x, y, ancho, alto, valor, placeholder, enfocado, mascara, alClic)
{
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    rr(x, y, ancho, alto, 14);
    ctx.fill();

    ctx.strokeStyle = enfocado ? "#FBBF24" : "rgba(255,255,255,0.22)";
    ctx.lineWidth = enfocado ? 2.5 : 1.5;
    rr(x + 1, y + 1, ancho - 2, alto - 2, 13);
    ctx.stroke();

    const mostrar = mascara ? "•".repeat(valor.length) : valor;
    const tam = Math.min(30, alto * 0.5);

    if (valor === "")
    {
        textoMedio(placeholder, x + 18, y + alto / 2 + 1, tam * 0.8, "rgba(148,163,184,0.6)", false, "left");
    }
    else
    {
        textoMedio(mostrar, x + 18, y + alto / 2 + 1, tam, "#F8FAFC", true, "left");
    }

    if (enfocado && Math.floor(ahora / 500) % 2 === 0)
    {
        ctx.font = "bold " + tam + "px " + FUENTE;
        const w = valor === "" ? 0 : ctx.measureText(mostrar).width;
        ctx.fillStyle = "#FBBF24";
        ctx.fillRect(x + 20 + w, y + alto * 0.22, 2.5, alto * 0.56);
    }

    botones.push({ x: x, y: y, ancho: ancho, alto: alto, sinClic: true, accion: alClic });
}

function adminPildora(x, y, ancho, alto, activa, color, alClic)
{
    const hover = dentro(mouseX, mouseY, x, y, ancho, alto);

    ctx.fillStyle = activa ? color + "2E" : (hover ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.07)");
    rr(x, y, ancho, alto, alto / 2);
    ctx.fill();
    ctx.strokeStyle = activa ? color : "rgba(255,255,255,0.16)";
    ctx.lineWidth = activa ? 2 : 1.5;
    rr(x + 1, y + 1, ancho - 2, alto - 2, alto / 2 - 1);
    ctx.stroke();

    botones.push({ x: x, y: y, ancho: ancho, alto: alto, accion: alClic });
}

function adminStepper(x, y, valor, minimo, maximo, alCambiar)
{
    dibujarBoton("−", x, y, 46, 46, "gris", function ()
    {
        if (valor > minimo) alCambiar(valor - 1);
    }, 28);

    texto(String(valor), x + 90, y + 33, 28, "#FDE68A", true);

    dibujarBoton("+", x + 134, y, 46, 46, "gris", function ()
    {
        if (valor < maximo) alCambiar(valor + 1);
    }, 28);
}

// ================== PANTALLA: ACCESO ==================
function dibujarAdminLogin()
{
    const w = 640;
    const h = 360;
    const x = (W - w) / 2;
    const y = 170;

    panel(x, y, w, h, 30, 1.2);

    etiqueta("ACCESO RESTRINGIDO", W / 2, y + 52, 14, "#FBBF24", "center");
    textoDegradado("ADMINISTRADOR", W / 2, y + 108, 40, ["#F8F5EE", "#FDE68A", "#F8F5EE"], 420, "rgba(251,191,36,0.35)");
    texto("Escribe el PIN para continuar", W / 2, y + 148, 16, "#94A3B8");

    adminCampo(x + 110, y + 170, w - 220, 64, adminPinLogin, "PIN", true, true, function ()
    {
        const r = adminPedir("Escribe el PIN", "");
        if (r !== null) adminPinLogin = r.replace(/\D/g, "").slice(0, 8);
    });

    if (adminPin === PIN_PREDETERMINADO)
    {
        texto("Ingresa tu contraseña, por favor", W / 2, y + 262, 13, "#94A3B8");
    }

    dibujarBoton("CANCELAR", x + 70, y + 284, 230, 54, "gris", function ()
    {
        pantalla = "inicio";
    }, 19);

    dibujarBoton("ENTRAR", x + w - 70 - 230, y + 284, 230, 54, adminPinLogin === "" ? "gris" : "ambar", adminIntentarEntrar, 19);
}

// ================== PANTALLA: ADMINISTRADOR ==================
function adminDibujarPalabras()
{
    // ----- Categorías -----
    panel(40, 186, 290, 490, 24);

    categorias.forEach(function (c, i)
    {
        const x = 52;
        const y = 198 + i * 47;
        const w = 266;
        const h = 41;
        const activa = c === adminCategoria;
        const hover = dentro(mouseX, mouseY, x, y, w, h);

        ctx.fillStyle = activa ? "rgba(251,191,36,0.16)" : (hover ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.04)");
        rr(x, y, w, h, 12);
        ctx.fill();
        ctx.strokeStyle = activa ? "#FBBF24" : "rgba(255,255,255,0.10)";
        ctx.lineWidth = activa ? 2 : 1.2;
        rr(x + 0.8, y + 0.8, w - 1.6, h - 1.6, 11);
        ctx.stroke();

        dibujarIconoCategoria(c, x + 26, y + h / 2, 28);
        texto(c, x + 50, y + 26, 15, activa ? "#FDE68A" : "#F1F5F9", true, "left");
        texto(String(totalPalabrasCategoria(c)), x + w - 14, y + 26, 14, "#94A3B8", true, "right");

        botones.push({
            x: x, y: y, ancho: w, alto: h,
            accion: function ()
            {
                adminCategoria = c;
                adminDesplazamiento = 0;
                adminLimpiarEntrada();
            }
        });
    });

    // ----- Agregar / editar -----
    panel(350, 186, 890, 120, 22);

    const editando = adminEditando !== null;

    etiqueta(
        editando ? "EDITANDO «" + adminEditando.palabra.toUpperCase() + "»" : "AGREGAR PALABRA A " + adminCategoria.toUpperCase(),
        374, 214, 12, editando ? "#FBBF24" : "#94A3B8"
    );

    adminCampo(374, 228, 300, 52, adminTexto, "Escribe la palabra", true, false, function ()
    {
        const r = adminPedir("Escribe la palabra", adminTexto);
        if (r !== null)
        {
            adminTexto = adminNormalizar(r).slice(0, LARGO_MAX_PALABRA);
            adminActualizarNivel();
        }
    });

    NIVELES.forEach(function (nombre, d)
    {
        const x = 690 + d * 118;
        const activa = adminNivel === d;
        adminPildora(x, 228, 110, 52, activa, COLORES_NIVEL[d], function ()
        {
            adminNivel = d;
            adminNivelManual = true;
        });
        texto(nombre, x + 55, 260, 15, activa ? "#F8FAFC" : "#CBD5E1", true);
    });

    dibujarBoton(
        editando ? "GUARDAR" : "AGREGAR", 1050, 228, 170, 52,
        adminTexto.length >= LARGO_MIN_PALABRA ? (editando ? "verde" : "ambar") : "gris",
        adminGuardarPalabra, 18
    );

    if (editando)
    {
        texto("Editando una palabra · Esc para cancelar", 374, 298, 13, "#FBBF24", false, "left");
    }
    else if (adminTexto.length >= LARGO_MIN_PALABRA)
    {
        texto(
            "Nivel sugerido por su longitud: " + NIVELES[adminNivelSugerido(adminTexto)] +
            (adminNivelManual && adminNivel !== adminNivelSugerido(adminTexto) ? "  ·  elegiste " + NIVELES[adminNivel] : ""),
            374, 298, 13, "#94A3B8", false, "left"
        );
    }
    else
    {
        texto("Fácil: hasta 5 letras  ·  Intermedio: 6 a 8  ·  Difícil: 9 o más", 374, 298, 13, "#94A3B8", false, "left");
    }

    // ----- Listas por nivel -----
    panel(350, 318, 890, 358, 22);

    const listas = CLAVES_NIVEL.map(function (k)
    {
        return bancoPalabras[adminCategoria][k].slice().sort(function (a, b) { return a.localeCompare(b); });
    });

    const maxLen = Math.max.apply(null, listas.map(function (l) { return l.length; }));
    adminDesplazamiento = limitar(adminDesplazamiento, 0, Math.max(0, maxLen - FILAS_VISIBLES));

    const anchoCol = 270;

    listas.forEach(function (lista, d)
    {
        const x = 370 + d * (anchoCol + 20);

        ctx.fillStyle = COLORES_NIVEL[d];
        ctx.beginPath();
        ctx.arc(x + 8, 342, 6, 0, Math.PI * 2);
        ctx.fill();
        texto(NIVELES[d], x + 22, 350, 18, "#F8FAFC", true, "left");
        texto(lista.length + " palabras", x + anchoCol, 350, 14, "#94A3B8", false, "right");

        ctx.strokeStyle = "rgba(255,255,255,0.12)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x, 362);
        ctx.lineTo(x + anchoCol, 362);
        ctx.stroke();

        for (let r = 0; r < FILAS_VISIBLES; r++)
        {
            const indice = adminDesplazamiento + r;
            if (indice >= lista.length) break;

            const palabra = lista[indice];
            const y = 372 + r * 29;
            const hover = dentro(mouseX, mouseY, x, y, anchoCol, 27);
            const esEditada = adminEditando && adminEditando.palabra === palabra && adminEditando.nivel === d;
            const confirmando = adminBorrar && adminBorrar.palabra === palabra &&
                adminBorrar.nivel === d && ahora < adminBorrar.hasta;

            if (esEditada)
            {
                ctx.fillStyle = "rgba(251,191,36,0.18)";
            }
            else if (hover)
            {
                ctx.fillStyle = "rgba(255,255,255,0.10)";
            }
            else
            {
                ctx.fillStyle = r % 2 === 0 ? "rgba(255,255,255,0.03)" : "rgba(255,255,255,0)";
            }
            rr(x, y, anchoCol, 27, 8);
            ctx.fill();

            texto(adminMayuscula(palabra), x + 14, y + 19, 15, "#F1F5F9", false, "left");

            // Botón borrar (en dos pasos)
            const bx = confirmando ? x + anchoCol - 78 : x + anchoCol - 30;
            const bw = confirmando ? 74 : 26;

            if (confirmando)
            {
                ctx.fillStyle = "rgba(248,113,113,0.25)";
                rr(bx, y + 2, bw, 23, 11);
                ctx.fill();
                texto("¿Borrar?", bx + bw / 2, y + 18, 12.5, "#FCA5A5", true);
            }
            else
            {
                texto("✕", bx + bw / 2, y + 19, 14, hover ? "#FCA5A5" : "rgba(148,163,184,0.7)", true);
            }

            const dPalabra = palabra;
            botones.push({
                x: bx, y: y, ancho: bw, alto: 27, sinClic: true,
                accion: function () { adminPedirBorrado(dPalabra, d); }
            });

            botones.push({
                x: x, y: y, ancho: anchoCol - 80, alto: 27,
                accion: function () { adminIniciarEdicion(dPalabra, d); }
            });
        }
    });

    // Desplazamiento
    if (maxLen > FILAS_VISIBLES)
    {
        [["▲", -1, 1156], ["▼", 1, 1190]].forEach(function (b)
        {
            ctx.fillStyle = "rgba(255,255,255,0.10)";
            rr(b[2], 324, 30, 26, 8);
            ctx.fill();
            texto(b[0], b[2] + 15, 342, 13, "#E2E8F0", true);
            botones.push({
                x: b[2], y: 324, ancho: 30, alto: 26,
                accion: function () { adminDesplazamiento += b[1]; }
            });
        });
    }

    texto("Clic en una palabra para editarla  ·  ✕ para eliminarla  ·  rueda del mouse para desplazarte", 790, 700, 13, "rgba(148,163,184,0.8)");
}

function adminDibujarConfig()
{
    const cfg = adminConfigActual();
    const categoriaActiva = adminVistaConfig === "categoria" ? adminCategoriaConfig : null;
    const max = adminMaxPermitido(categoriaActiva);
    let oy = 0;

    if (adminConfigBloqueada)
    {
        ctx.fillStyle = "rgba(248,113,113,0.14)";
        rr(40, 186, 1200, 40, 14);
        ctx.fill();
        ctx.strokeStyle = "rgba(248,113,113,0.7)";
        ctx.lineWidth = 1.5;
        rr(40.75, 186.75, 1198.5, 38.5, 13);
        ctx.stroke();
        texto("Cambia en juego.js «const» por «let» en PALABRAS_POR_NIVEL, PALABRAS_POR_RONDA y PALABRAS_MODO_INDIVIDUAL para aplicar estos valores", W / 2, 211, 14, "#FCA5A5", true);
        oy = 52;
    }

    // Selector General / Por categoría
    const sy = 184 + oy;

    // Botón GENERAL
    adminPildora(40, sy, 190, 42, adminVistaConfig === "general", "#FBBF24", function ()
    {
        adminVistaConfig = "general";
        adminMenuCategorias = false;
    });

    etiqueta("GENERAL", 135, sy + 27, 14,
        adminVistaConfig === "general" ? "#FDE68A" : "#CBD5E1", "center");

    // Área del selector de categorías
    const cx = 244;
    const cy = sy;
    const cw = 390;
    const ch = 42;

    ctx.fillStyle = adminVistaConfig === "categoria"
        ? "rgba(251,191,36,0.18)"
        : "rgba(255,255,255,0.07)";
    rr(cx, cy, cw, ch, 21);
    ctx.fill();

    ctx.strokeStyle = adminVistaConfig === "categoria"
        ? "#FBBF24"
        : "rgba(255,255,255,0.16)";
    ctx.lineWidth = 1.5;
    rr(cx + 1, cy + 1, cw - 2, ch - 2, 20);
    ctx.stroke();

    // Flecha anterior
    adminPildora(cx + 10, cy + 5, 44, 32, false, "#FBBF24", function ()
    {
        adminVistaConfig = "categoria";
        adminMoverCategoriaConfig(-1);
    });
    etiqueta("‹", cx + 32, cy + 29, 27, "#FDE68A", "center");

    // Nombre de la categoría centrado
    etiqueta(
        adminVistaConfig === "categoria"
            ? adminCategoriaConfig.toUpperCase()
            : "POR CATEGORÍA",
        cx + 195,
        cy + 27,
        14,
        adminVistaConfig === "categoria" ? "#FDE68A" : "#CBD5E1",
        "center"
    );

    // Flecha siguiente
    adminPildora(cx + cw - 54, cy + 5, 44, 32, false, "#FBBF24", function ()
    {
        adminVistaConfig = "categoria";
        adminMoverCategoriaConfig(1);
    });
    etiqueta("›", cx + cw - 32, cy + 29, 27, "#FDE68A", "center");

    const y1 = 238 + oy;

    // Modo completo
    panel(40, y1, 590, 238, 24);
    etiqueta("MODO COMPLETO", 66, y1 + 36, 13, "#FBBF24");
    texto("Palabras que se juegan en cada nivel", 66, y1 + 62, 15, "#94A3B8", false, "left");
    texto("Palabras por nivel", 66, y1 + 114, 18, "#F8FAFC", true, "left");
    adminStepper(380, y1 + 82, cfg.porNivel, 1, Math.max(1, max), function (v) { adminCambiarConfig("porNivel", v); });

    const filas = ["Fácil", "Intermedio", "Difícil"];
    const nombresPlural = ["fáciles", "intermedias", "difíciles"];
    filas.forEach(function (nombre, nivel)
    {
        const partes = [];
        adminReparto(nivel, cfg.porNivel).forEach(function (cantidad, d)
        {
            if (cantidad > 0) partes.push(cantidad + " " + nombresPlural[d]);
        });
        texto("Nivel " + (nivel + 1) + " · " + nombre + ":", 66, y1 + 153 + nivel * 24, 14, COLORES_NIVEL[nivel], true, "left");
        texto(partes.join(" + "), 250, y1 + 153 + nivel * 24, 14, "#E2E8F0", false, "left");
    });
    texto("Total del modo: " + cfg.porNivel * 3 + " palabras", 66, y1 + 229, 15, "#FDE68A", true, "left");

    // Modo individual
    panel(650, y1, 590, 238, 24);
    etiqueta("MODO INDIVIDUAL", 676, y1 + 36, 13, "#FBBF24");
    texto("Rondas de una sola dificultad", 676, y1 + 62, 15, "#94A3B8", false, "left");
    texto("Palabras por ronda", 676, y1 + 108, 18, "#F8FAFC", true, "left");
    adminStepper(1010, y1 + 76, cfg.porRonda, 1, Math.max(1, max), function (v) { adminCambiarConfig("porRonda", v); });
    texto("Cantidad de rondas", 676, y1 + 166, 18, "#F8FAFC", true, "left");
    adminStepper(1010, y1 + 134, cfg.rondas, 1, Math.max(1, Math.floor(max / cfg.porRonda)), function (v) { adminCambiarConfig("rondas", v); });
    texto(cfg.rondas + (cfg.rondas === 1 ? " ronda" : " rondas") + " × " + cfg.porRonda + " = " + cfg.rondas * cfg.porRonda + " palabras", 676, y1 + 211, 15, "#FDE68A", true, "left");
    texto("Disponibles por nivel: " + max + " · Máximo individual: " + max, 676, y1 + 232, 12, "#94A3B8", false, "left");

    // Seguridad y restaurar
    const y2 = 492 + oy;
    const h2 = 184 - oy;
    panel(40, y2, 1200, h2, 24);
    etiqueta("CAMBIAR PIN DE ADMINISTRADOR", 66, y2 + 34, 13, "#FBBF24");
    adminCampo(66, y2 + 48, 250, 48, adminPinNuevo, "Nuevo PIN", true, true, function ()
    {
        const r = adminPedir("Nuevo PIN (4 a 8 números)", "");
        if (r !== null) adminPinNuevo = r.replace(/\D/g, "").slice(0, 8);
    });
    dibujarBoton("GUARDAR PIN", 330, y2 + 48, 190, 48, adminPinNuevo.length >= 4 ? "ambar" : "gris", adminGuardarPin, 16);
    texto("De 4 a 8 números", 66, y2 + 116, 13, "#94A3B8", false, "left");
    etiqueta("RESTAURAR", 650, y2 + 34, 13, "#FBBF24");
    dibujarBoton(adminVistaConfig === "categoria" ? "USAR CONFIG. GENERAL" : "RESTAURAR VALORES", 650, y2 + 48, 260, 48, "gris", adminRestaurarConfig, 14);
    const confirmando = ahora < adminRestaurarHasta;

    texto(
        adminVistaConfig === "categoria"
            ? "Aplica la configuración general."
            : "Restablece los valores de configuración predeterminados.",
        650, y2 + 116, 13, "#94A3B8", false, "left"
    );
}

function adminMoverCategoriaConfig(direccion)
{
    let indice = categorias.indexOf(adminCategoriaConfig);

    indice += direccion;

    // Si llega al final, vuelve al principio, y viceversa.
    if (indice < 0) indice = categorias.length - 1;
    if (indice >= categorias.length) indice = 0;

    adminCategoriaConfig = categorias[indice];

    if (!adminConfigPorCategoria[adminCategoriaConfig])
    {
        adminConfigPorCategoria[adminCategoriaConfig] =
            Object.assign({}, adminConfig);
    }

    adminAjustarConfig(
        adminConfigPorCategoria[adminCategoriaConfig],
        adminCategoriaConfig
    );
}

function adminDibujarConfirmacionRestaurar()
{
    // Oscurecer el fondo
    ctx.fillStyle = "rgba(2, 6, 23, 0.82)";
    ctx.fillRect(0, 0, 1280, 720);

    // Panel de confirmación
    ctx.fillStyle = "#151C2E";
    rr(340, 225, 600, 270, 18);
    ctx.fill();

    ctx.strokeStyle = "#F87171";
    ctx.lineWidth = 2;
    rr(340, 225, 600, 270, 18);
    ctx.stroke();

    // Icono de advertencia
    texto("⚠", 640, 280, 38, "#F87171", true, "center");

    // Título
    texto(
        "¿RESTAURAR BANCO DE PALABRAS?",
        640, 325, 21, "#F8FAFC", true, "center"
    );

    // Descripción
    texto(
        "Se eliminarán todas las palabras agregadas y editadas.",
        640, 365, 15, "#CBD5E1", false, "center"
    );

    texto(
        "Se recuperará el banco de palabras original.",
        640, 390, 15, "#CBD5E1", false, "center"
    );

    texto(
        "Esta acción no se puede deshacer.",
        640, 415, 14, "#FCA5A5", true, "center"
    );

    // Botón confirmar
    dibujarBoton(
        "SÍ, RESTAURAR",
        420, 440, 200, 42, "rojo",
        function ()
        {
            adminConfirmarRestauracion = false;
            adminRestaurarPalabras();

            mostrarAviso(
                "El banco de palabras original ha sido restaurado.",
                "exito"
            );
        },
        14
    );

    // Botón cancelar
    dibujarBoton(
        "CANCELAR",
        660, 440, 200, 42, "gris",
        function ()
        {
            adminConfirmarRestauracion = false;

            mostrarAviso(
                "Restauración cancelada. No se realizaron cambios.",
                "exito"
            );
        },
        14
    );
}

function adminDibujarConfirmacionGuardar()
{
    // Oscurecer fondo
    ctx.fillStyle = "rgba(2, 6, 23, 0.82)";
    ctx.fillRect(0, 0, W, H);

    // Panel
    panel(340, 235, 600, 250, 24);

    texto("¿GUARDAR CONFIGURACIÓN?", W / 2, 290, 24, "#F8FAFC", true);

    texto( "Los cambios se aplicarán al juego.", W / 2, 335, 16, "#CBD5E1");

    texto( "¿Deseas guardar los nuevos valores?", W / 2, 365, 16, "#94A3B8");

    dibujarBoton(
        "SÍ, GUARDAR",
        400, 410, 220, 48,
        "verde",
        adminConfirmarGuardarConfiguracion,
        16
    );

    dibujarBoton(
        "CANCELAR",
        660, 410, 220, 48,
        "gris",
        function ()
        {
            adminConfirmarGuardarConfig = false;
        },
        16
    );
}

function dibujarAdmin()
{
    if (!adminAutenticado)
    {
        pantalla = "adminLogin";
        return;
    }

    texto("PANEL DE ADMINISTRADOR", 40, 74, 38, "#F8FAFC", true, "left");
    texto("Administra las palabras de cada categoría y la cantidad de rondas", 40, 104, 18, "#94A3B8", false, "left");

    // Pestañas
    [["palabras", "PALABRAS", 40, 190], ["config", "CONFIGURACIÓN", 242, 230]].forEach(function (p)
    {
        const activa = adminPestana === p[0];
        const hover = dentro(mouseX, mouseY, p[2], 126, p[3], 44);

        ctx.fillStyle = activa ? "rgba(251,191,36,0.18)" : (hover ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.07)");
        rr(p[2], 126, p[3], 44, 22);
        ctx.fill();
        ctx.strokeStyle = activa ? "#FBBF24" : "rgba(255,255,255,0.16)";
        ctx.lineWidth = activa ? 2 : 1.5;
        rr(p[2] + 1, 127, p[3] - 2, 42, 21);
        ctx.stroke();

        etiqueta(p[1], p[2] + p[3] / 2, 153, 14, activa ? "#FDE68A" : "#CBD5E1", "center");

        botones.push({
            x: p[2], y: 126, ancho: p[3], alto: 44,
            accion: function () { adminPestana = p[0]; adminMenuCategorias = false; }
        });
    });

    // Botón para restaurar el banco de palabras
    if (adminPestana === "palabras")
    {
        dibujarBoton(
            "RESTAURAR BANCO",
            750, 126, 230, 44, "rojo",
            function ()
            {
                adminConfirmarRestauracion = true;
            },
            13
        );
    }

    // Botón para guardar configuración
    if (adminPestana === "config")
    {
        dibujarBoton(
            adminHayCambiosConfig() ? "GUARDAR CONFIG. *" : "GUARDAR CONFIG.",
            750, 126, 230, 44,
            adminHayCambiosConfig() ? "verde" : "gris",
            function ()
            {
                if (!adminHayCambiosConfig())
                {
                    mostrarAviso("No hay cambios pendientes", "info");
                    return;
                }

                adminConfirmarGuardarConfig = true;
            },
            13
        );
    }

    // Botón para cerrar sesión
    dibujarBoton(
        "CERRAR SESIÓN",
        1010, 126, 230, 44, "gris",
        adminCerrarSesion,
        14
    );

    if (adminPestana === "palabras")
    {
        adminDibujarPalabras();
    }
    else
    {
        adminDibujarConfig();
    }

    // Mostrar confirmación de restauración
    if (adminConfirmarRestauracion)
    {
        botones.length = 0;

        adminDibujarConfirmacionRestaurar();
    }

    // Mostrar confirmación de guardado
    if (adminConfirmarGuardarConfig)
    {
        botones.length = 0;

        adminDibujarConfirmacionGuardar();
    }
}

// ================== TECLADO Y RUEDA DEL MOUSE ==================
document.addEventListener("keydown", function (evento)
{
    if (pantalla !== "admin" && pantalla !== "adminLogin") return;
    if (evento.ctrlKey || evento.metaKey || evento.altKey) return;

    const tecla = evento.key;

    if (pantalla === "adminLogin")
    {
        if (tecla === "Enter") adminIntentarEntrar();
        else if (tecla === "Escape") pantalla = "inicio";
        else if (tecla === "Backspace")
        {
            adminPinLogin = adminPinLogin.slice(0, -1);
            evento.preventDefault();
        }
        else if (/^\d$/.test(tecla) && adminPinLogin.length < 8) adminPinLogin += tecla;
        return;
    }

    if (adminPestana === "config")
    {
        if (tecla === "Enter") adminGuardarPin();
        else if (tecla === "Backspace")
        {
            adminPinNuevo = adminPinNuevo.slice(0, -1);
            evento.preventDefault();
        }
        else if (/^\d$/.test(tecla) && adminPinNuevo.length < 8) adminPinNuevo += tecla;
        return;
    }

    if (tecla === "Enter")
    {
        adminGuardarPalabra();
    }
    else if (tecla === "Escape")
    {
        adminCancelarEdicion();
    }
    else if (tecla === "Backspace")
    {
        adminTexto = adminTexto.slice(0, -1);
        adminActualizarNivel();
        evento.preventDefault();
    }
    else if (tecla.length === 1)
    {
        const letra = adminNormalizar(tecla);
        if (letra.length === 1 && adminTexto.length < LARGO_MAX_PALABRA)
        {
            adminTexto += letra;
            adminActualizarNivel();
        }
    }
});

canvas.addEventListener("wheel", function (evento)
{
    if (pantalla === "admin" && adminPestana === "palabras")
    {
        adminDesplazamiento += evento.deltaY > 0 ? 1 : -1;
        evento.preventDefault();
    }
}, { passive: false });

// ================== ENGANCHES CON TU JUEGO ==================

// Botón ADMIN en el menú de inicio
const _dibujarInicioAdmin = dibujarInicio;
dibujarInicio = function ()
{
    adminAutenticado = false;
    _dibujarInicioAdmin();
    dibujarBoton("ADMIN", 40, 664, 130, 40, "gris", abrirAdminLogin, 15);
};

// Las pantallas del administrador se dibujan antes de los botones de sonido
const _dibujarControlesSonidoAdmin = dibujarControlesSonido;
dibujarControlesSonido = function ()
{
    if (pantalla === "adminLogin")
    {
        dibujarAdminLogin();
    }
    else if (pantalla === "admin")
    {
        dibujarAdmin();
    }

    _dibujarControlesSonidoAdmin();
};

// ================== INICIO ==================
adminCargarBanco();
adminCargarConfig();
adminAjustarConfig(adminConfig);
categorias.forEach(function (c)
{
    if (adminConfigPorCategoria[c]) adminAjustarConfig(adminConfigPorCategoria[c], c);
});
adminAplicarConfig();
adminConfigOriginalTemporal = adminCopiarConfig();