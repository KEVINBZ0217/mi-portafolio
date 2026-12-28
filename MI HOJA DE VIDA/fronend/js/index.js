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

  // Frase que cambia y profundidad del inicio
  const frases = [
    "páginas web para negocios",
    "paneles administrativos",
    "APIs con Python y FastAPI",
    "automatizaciones con Make",
  ];
  let quieto = false;
  let i = 0;
  if (!calma) {
    setInterval(() => {
      if (quieto || document.hidden) return;
      i = (i + 1) % frases.length;
      const f = $("frase");
      f.textContent = frases[i];
      f.classList.remove("cambia");
      void f.offsetWidth;
      f.classList.add("cambia");
    }, 2800);

    const inicio = $("inicio");
    const escena = inicio.querySelector(".escena");
    inicio.addEventListener("pointermove", (e) => {
      if (quieto || e.pointerType === "touch") return;
      escena.style.setProperty("--x", (e.clientX / innerWidth - 0.5).toFixed(3));
      escena.style.setProperty("--y", (e.clientY / innerHeight - 0.5).toFixed(3));
    });
  }
  $("pausa").addEventListener("click", () => {
    quieto = !quieto;
    document.body.classList.toggle("quieto", quieto);
    $("pausa").setAttribute("aria-pressed", quieto);
    $("pausa").textContent = quieto ? "Reanudar movimiento" : "Pausar movimiento";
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
