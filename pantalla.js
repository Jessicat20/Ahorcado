(function ()
{
    const html = document.documentElement;
    const cuerpo = document.body;

    // Para fijar un estilo con prioridad sobre cualquier CSS del HTML
    function fijar(elemento, propiedad, valor)
    {
        elemento.style.setProperty(propiedad, valor, "important");
    }

    // Quita el ajuste anterior de juego.js para que no haya dos a la vez
    try
    {
        window.removeEventListener("resize", ajustarCanvas);
    }
    catch (e)
    {
    }

    // Viewport para celulares y tabletas (si el HTML no lo trae)
    if (!document.querySelector('meta[name="viewport"]'))
    {
        const meta = document.createElement("meta");
        meta.name = "viewport";
        meta.content = "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover";
        document.head.appendChild(meta);
    }

    // Página: ocupa toda la ventana, sin márgenes ni barras de desplazamiento
    [html, cuerpo].forEach(function (el)
    {
        fijar(el, "margin", "0");
        fijar(el, "padding", "0");
        fijar(el, "width", "100%");
        fijar(el, "height", "100%");
        fijar(el, "overflow", "hidden");
        fijar(el, "background", "#070B18");
    });
    fijar(cuerpo, "display", "block");
    fijar(cuerpo, "min-height", "0");
    fijar(cuerpo, "position", "fixed");
    fijar(cuerpo, "inset", "0");

    // Canvas: posición fija, tamaño calculado y sin adornos que lo desacomoden
    fijar(canvas, "position", "fixed");
    fijar(canvas, "display", "block");
    fijar(canvas, "margin", "0");
    fijar(canvas, "padding", "0");
    fijar(canvas, "border", "0");
    fijar(canvas, "max-width", "none");
    fijar(canvas, "max-height", "none");
    fijar(canvas, "min-width", "0");
    fijar(canvas, "min-height", "0");
    fijar(canvas, "transform", "none");
    fijar(canvas, "touch-action", "none");

    // Aviso para celulares en vertical (el juego es horizontal)
    const aviso = document.createElement("div");
    aviso.textContent = "↻  Gira tu dispositivo para jugar más grande";
    aviso.style.cssText =
        "position:fixed;left:50%;bottom:7%;transform:translateX(-50%);z-index:10;" +
        "padding:10px 18px;border-radius:999px;background:rgba(15,23,42,0.85);" +
        "border:1.5px solid rgba(251,191,36,0.7);color:#FDE68A;font:600 15px system-ui,sans-serif;" +
        "white-space:nowrap;display:none;pointer-events:none;";
    cuerpo.appendChild(aviso);

    let ultimaMedida = "";

    function medir()
    {
        return {
            ancho: window.innerWidth || html.clientWidth || 0,
            alto: window.innerHeight || html.clientHeight || 0,
            dpr: window.devicePixelRatio || 1
        };
    }

    function ajustar()
    {
        const m = medir();
        if (m.ancho < 1 || m.alto < 1) return;

        // El juego entero (W x H) debe caber en el ancho Y en el alto disponibles
        const escala = Math.min(m.ancho / W, m.alto / H);
        const anchoCss = Math.max(1, Math.floor(W * escala));
        const altoCss = Math.max(1, Math.floor(H * escala));

        fijar(canvas, "width", anchoCss + "px");
        fijar(canvas, "height", altoCss + "px");
        fijar(canvas, "left", Math.floor((m.ancho - anchoCss) / 2) + "px");
        fijar(canvas, "top", Math.floor((m.alto - altoCss) / 2) + "px");

        // Resolución interna (nítida en pantallas de alta densidad)
        const dpr = Math.min(m.dpr, 2);
        const pw = Math.round(anchoCss * dpr);
        const ph = Math.round(altoCss * dpr);
        if (canvas.width !== pw) canvas.width = pw;
        if (canvas.height !== ph) canvas.height = ph;

        aviso.style.display = (m.alto > m.ancho * 1.1 && m.ancho < 900) ? "block" : "none";

        ultimaMedida = m.ancho + "x" + m.alto + "@" + m.dpr;
    }

    // Algunos navegadores avisan el cambio de tamaño con retraso (sobre todo
    // al entrar o salir de pantalla completa), así que se mide varias veces
    function ajustarConReintentos()
    {
        ajustar();
        setTimeout(ajustar, 120);
        setTimeout(ajustar, 500);
    }

    window.addEventListener("resize", ajustarConReintentos);
    window.addEventListener("orientationchange", ajustarConReintentos);
    document.addEventListener("fullscreenchange", ajustarConReintentos);
    document.addEventListener("webkitfullscreenchange", ajustarConReintentos);

    if (typeof ResizeObserver !== "undefined")
    {
        new ResizeObserver(ajustar).observe(html);
    }

    // Vigilante: si por cualquier motivo el tamaño cambió y no hubo evento
    // (zoom, otro monitor, barra del navegador), se vuelve a ajustar
    setInterval(function ()
    {
        const m = medir();
        if ((m.ancho + "x" + m.alto + "@" + m.dpr) !== ultimaMedida) ajustar();
    }, 250);

    // Las demás partes del juego que llamen a ajustarCanvas usan la versión nueva
    ajustarCanvas = ajustar;

    ajustar();

    // ================== BOTÓN: MINIMIZAR ==================
    // Un navegador no deja que una página se minimice sola, pero sí puede salir de
    // pantalla completa. Este botón hace solo eso: sale de pantalla completa para que
    // el jugador use los controles normales de la ventana (minimizar, cambiar de app...).
    // El juego sigue igual que antes: al dar clic o presionar una tecla se vuelve a expandir.

    function minimizar()
    {
        if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen();
    }

    function dibujarBotonMinimizar()
    {
        // Solo aparece cuando el juego está en pantalla completa
        if (!document.fullscreenElement) return;

        const x = 1108;
        const y = 24;
        const r = 22;
        const cx = x + r;
        const cy = y + r;
        const hover = dentro(mouseX, mouseY, x, y, r * 2, r * 2);

        // Mismo estilo que los botones de sonido
        ctx.save();
        ctx.shadowColor = "rgba(0,0,0,0.4)";
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = 5;
        ctx.fillStyle = hover ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.12)";
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.strokeStyle = hover ? "rgba(251,191,36,0.9)" : "rgba(255,255,255,0.3)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, r - 0.75, 0, Math.PI * 2);
        ctx.stroke();

        // Icono de minimizar: una raya abajo, como en las ventanas
        ctx.strokeStyle = "#F1F5F9";
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx - 9, cy + 7);
        ctx.lineTo(cx + 9, cy + 7);
        ctx.stroke();

        // Texto de ayuda al pasar el cursor
        if (hover)
        {
            ctx.font = "bold 13px " + FUENTE;
            const ancho = ctx.measureText("Minimizar").width + 28;

            ctx.fillStyle = "rgba(15,23,42,0.92)";
            rr(1240 - ancho, 76, ancho, 26, 13);
            ctx.fill();
            ctx.strokeStyle = "rgba(251,191,36,0.6)";
            ctx.lineWidth = 1.2;
            rr(1240.5 - ancho, 76.5, ancho - 1, 25, 12.5);
            ctx.stroke();
            texto("Minimizar", 1240 - ancho / 2, 94, 13, "#F1F5F9", true);
        }

        botones.push({ x: x, y: y, ancho: r * 2, alto: r * 2, accion: minimizar });
    }

    if (typeof dibujarControlesSonido === "function")
    {
        const _dibujarControlesSonidoPantalla = dibujarControlesSonido;
        dibujarControlesSonido = function ()
        {
            _dibujarControlesSonidoPantalla();
            dibujarBotonMinimizar();
        };
    }
})();