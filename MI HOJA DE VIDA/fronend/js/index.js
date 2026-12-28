{
  const $ = (id) => document.getElementById(id);
  const calma = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Menú en celular
  const nav = $("enlaces");
  const abrir = $("abrir-menu");
  const menu = (si) => {
    nav.classList.toggle("abierto", si);
    abrir.setAttribute("aria-expanded", si);
  };
  abrir.addEventListener("click", () => menu(!nav.classList.contains("abierto")));
  nav.addEventListener("click", () => menu(false));

  // Marca en el menú la sección que se está viendo
  const enlaces = [...nav.querySelectorAll("a")];
  const secciones = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) {
        const enlace = enlaces.find((a) => a.hash === "#" + e.target.id);
        enlace.classList.toggle("activo", e.isIntersecting);
      }
    },
    { rootMargin: "-45% 0px -54% 0px" }
  );
  enlaces.forEach((a) => secciones.observe(document.querySelector(a.hash)));

  // Las capturas solo se mueven mientras están a la vista
  const pantallas = new IntersectionObserver(
    (entradas) => entradas.forEach((e) => e.target.classList.toggle("visible", e.isIntersecting)),
    { threshold: 0.3 }
  );
  document.querySelectorAll(".pantallas").forEach((p) => pantallas.observe(p));

  // Botones para pausar todo el movimiento
  let quieto = calma;
  const pausas = document.querySelectorAll("[data-pausa]");
  pausas.forEach((b) =>
    b.addEventListener("click", () => {
      quieto = !quieto;
      document.body.classList.toggle("quieto", quieto);
      pausas.forEach((p) => {
        p.setAttribute("aria-pressed", quieto);
        p.textContent = quieto ? "Reanudar movimiento" : "Pausar movimiento";
      });
    })
  );

  // Frase que se escribe sola
  const frases = [
    "páginas web para negocios",
    "paneles administrativos",
    "APIs con Python y FastAPI",
    "automatizaciones con Make",
  ];
  let n = 0;
  let letras = frases[0].length;
  let borrando = true;
  const escribir = () => {
    let espera = borrando ? 28 : 55;
    if (!quieto && !document.hidden) {
      letras += borrando ? -1 : 1;
      if (letras === 0) {
        borrando = false;
        n = (n + 1) % frases.length;
      }
      $("frase").textContent = frases[n].slice(0, letras);
      if (!borrando && letras === frases[n].length) {
        borrando = true;
        espera = 2200;
      }
    }
    setTimeout(escribir, espera);
  };
  if (!calma) setTimeout(escribir, 2600);

  // Proyectos en órbita: giran solos, se arrastran y se tocan para abrirlos
  const inicio = $("inicio");
  const escena = $("escena");
  const tarjetas = [...$("orbita").children];
  let giro = 0.35;
  let impulso = 0;
  let arrastre = null;
  let movido = 0;
  let visible = true;
  const colocar = () => {
    const ancho = escena.clientWidth;
    const radio = Math.min(ancho * 0.36, 330);
    tarjetas.forEach((t, k) => {
      const a = giro + (k * 2 * Math.PI) / tarjetas.length;
      const x = Math.sin(a);
      const z = Math.cos(a); // 1 adelante, -1 atrás
      t.style.transform =
        `translate(-50%, -50%) translate(${x * radio}px, ${z * escena.clientHeight * 0.2}px) ` +
        `scale(${0.78 + z * 0.22}) rotateY(${x * 32}deg) rotateZ(${x * -4}deg)`;
      t.style.zIndex = Math.round(50 + z * 40 + (z >= 0 ? 1 : -1));
      t.style.setProperty("--sombra", ((1 - z) * 0.28).toFixed(2));
    });
  };
  new ResizeObserver(colocar).observe(escena);
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(escena);
  let antes = 0;
  const animar = (ahora) => {
    const dt = Math.min(ahora - antes, 50);
    antes = ahora;
    if (visible && !arrastre && (!quieto || Math.abs(impulso) > 0.00002)) {
      giro += (quieto ? 0 : 0.00032 * dt) + impulso * dt;
      impulso *= 0.95;
      colocar();
    }
    requestAnimationFrame(animar);
  };
  requestAnimationFrame(animar);

  escena.addEventListener("pointerdown", (e) => {
    arrastre = { x: e.clientX, t: e.timeStamp };
    movido = 0;
    impulso = 0;
  });
  addEventListener("pointermove", (e) => {
    if (!arrastre) return;
    const dx = e.clientX - arrastre.x;
    const dt = Math.max(e.timeStamp - arrastre.t, 1);
    movido += Math.abs(dx);
    giro += dx * 0.005;
    impulso = calma ? 0 : Math.max(-0.006, Math.min(0.006, (dx * 0.005) / dt));
    arrastre = { x: e.clientX, t: e.timeStamp };
    colocar();
  });
  const soltar = () => (arrastre = null);
  addEventListener("pointerup", soltar);
  addEventListener("pointercancel", soltar);
  // Si se arrastró, el clic no abre la captura
  escena.addEventListener("click", (e) => movido > 8 && e.stopPropagation(), true);

  // La luz del fondo sigue el puntero
  inicio.addEventListener("pointermove", (e) => {
    if (quieto || e.pointerType === "touch") return;
    inicio.style.setProperty("--x", (e.clientX / innerWidth - 0.5).toFixed(3));
    inicio.style.setProperty("--y", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // Capturas y hoja de vida en grande
  const P = "./img/proyectos/";
  const galerias = {
    cv: ["Hoja de vida", ["./img/cv-1.webp", "./img/cv-2.webp"]],
    "michael-burgers": ["Michael Burger's", [P + "michael-burgers.webp", P + "michael-burgers-celular.webp"]],
    "dulce-sendero": ["Dulce Sendero", [P + "dulce-sendero.webp", P + "dulce-sendero-celular.webp"]],
    "solucionesbz-web": ["Soluciones BZ", [P + "solucionesbz-web.webp", P + "solucionesbz-web-celular.webp"]],
    domi: ["Domi.com", [P + "domi.webp", P + "domi-celular.webp"]],
    "los-tanques": ["Los Tanques Grill's", [P + "los-tanques.webp", P + "los-tanques-celular.webp"]],
  };
  const dialogo = $("galeria");
  document.querySelectorAll("[data-galeria]").forEach((b) =>
    b.addEventListener("click", () => {
      const [titulo, fotos] = galerias[b.dataset.galeria];
      $("galeria-titulo").textContent = titulo;
      $("descargar").hidden = b.dataset.galeria !== "cv";
      const sitio = document.querySelector(`[data-sitio="${b.dataset.galeria}"]`);
      $("ir-sitio").hidden = !sitio;
      if (sitio) $("ir-sitio").href = sitio.href;
      $("galeria-fotos").replaceChildren(
        ...fotos.map((src, n) => Object.assign(new Image(), { src, alt: `${titulo}, imagen ${n + 1}` }))
      );
      dialogo.showModal();
      $("galeria-fotos").scrollTop = 0;
    })
  );
  $("cerrar").addEventListener("click", () => dialogo.close());
  dialogo.addEventListener("click", (e) => e.target === dialogo && dialogo.close());

  // Mensaje de WhatsApp: el enlace se arma mientras se escribe
  const campos = [$("nombre"), $("mensaje")];
  const armar = () => {
    const [nombre, mensaje] = campos.map((c) => c.value.trim());
    const texto = [nombre ? `Hola, soy ${nombre}.` : "Hola, Kevin.", mensaje].filter(Boolean).join("\n");
    $("enviar").href = "https://wa.me/573143582054?text=" + encodeURIComponent(texto);
  };
  campos.forEach((c) => {
    try { c.value = sessionStorage.getItem("contacto-" + c.id) || ""; } catch {}
    c.addEventListener("input", () => {
      armar();
      try { sessionStorage.setItem("contacto-" + c.id, c.value); } catch {}
    });
  });
  armar();
  $("formWhatsapp").addEventListener("submit", (e) => {
    e.preventDefault();
    $("enviar").click();
  });
}
