const firebaseConfig = {
  apiKey: "AIzaSyDrfjRGepBZ3DH6FXoDMUyDUmAL-Gi5C3c",
  authDomain: "cafiore-store.firebaseapp.com",
  projectId: "cafiore-store",
  storageBucket: "cafiore-store.firebasestorage.app",
  messagingSenderId: "621909651817",
  appId: "1:621909651817:web:c747ad105510e9f51c0df8",
  measurementId: "G-6CG9J3KRJC"
};

const FIRESTORE_REST_BASE = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/(default)/documents`;
const CATALOG_CACHE_NAME = "cafiore-catalog-cache-v1";
const CATALOG_CACHE_REQ = "/__cafiore_catalog_snapshot__.json";
const CUTOUT_CACHE_OLD = "cafiore-cutouts-cache-v1";
const CUTOUT_CACHE_NAME = "cafiore-cutouts-cache-v2";
const WHATSAPP_TELEFONO = "584246373485";
const STORAGE_CART_KEY = "cafiore_carrito_v1";
const STORAGE_FAV_KEY = "cafiore_favoritas_v1";

const MARCAS_CAFIORE = [
  "Tommy Hilfiger",
  "Steve Madden",
  "Aldo",
  "Anne Klein",
  "Nanette Lepore",
  "Nine West",
  "Guess"
];

const MARCAS_COMING_SOON = {
  "JW PEI": {
    subtitulo: "Diseño minimalista icónico & siluetas esculturales",
    descripcion: "Las piezas más buscadas de JW PEI vienen en camino a Cafiore. Déjanos un mensaje para avisarte apenas estén disponibles."
  },
  "Gymshark": {
    subtitulo: "Accesorios, bolsos deportivos & lifestyle",
    descripcion: "Muy pronto llega Gymshark a Cafiore. Escríbenos por WhatsApp para enterarte primero apenas abra el drop."
  }
};

const TODAS_LAS_MARCAS = [...MARCAS_CAFIORE, ...Object.keys(MARCAS_COMING_SOON)];

const PRODUCTOS_BASE = [
  {
    id: "cafiore-01",
    marca: "Tommy Hilfiger",
    nombre: "TH MONOGRAM TOTE",
    categoria: "hand-bags",
    categoriaLabel: "Hand Bags",
    precio: 68.0,
    color: "Borgoña & Dorado",
    descripcion: "Hand bag estructurada con monograma clásico Tommy Hilfiger, doble asa superior y compartimiento central seguro.",
    imagen: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: "cafiore-02",
    marca: "Steve Madden",
    nombre: "BVITAL SHOULDER",
    categoria: "shoulder-bags",
    categoriaLabel: "Shoulder Bags",
    precio: 62.0,
    color: "Crema Marfil",
    descripcion: "Shoulder bag moderna de silueta curva con herrajes metálicos y correa de hombro cómoda para uso diario.",
    imagen: "https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: "cafiore-03",
    marca: "Aldo",
    nombre: "GLENDALE CHAIN",
    categoria: "shoulder-bags",
    categoriaLabel: "Shoulder Bags",
    precio: 55.0,
    color: "Azul Cielo Suave",
    descripcion: "Diseño chic con detalle de cadena entrelazada y acabado liso sofisticado.",
    imagen: "https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: "cafiore-04",
    marca: "Guess",
    nombre: "NOELLE SATCHEL",
    categoria: "hand-bags",
    categoriaLabel: "Hand Bags",
    precio: 74.0,
    color: "Vino Profundo",
    descripcion: "Hand bag emblemática Guess con emblema frontal metálico, base reforzada y correa desmontable.",
    imagen: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: "cafiore-05",
    marca: "Nine West",
    nombre: "BROOKLYN HOBO",
    categoria: "shoulder-bags",
    categoriaLabel: "Shoulder Bags",
    precio: 58.0,
    color: "Crema Arena",
    descripcion: "Shoulder bag atemporal de líneas limpias, cierre superior y textura suave.",
    imagen: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: "cafiore-06",
    marca: "Nanette Lepore",
    nombre: "CLARA DOME",
    categoria: "hand-bags",
    categoriaLabel: "Hand Bags",
    precio: 54.0,
    color: "Tostado Cálido",
    descripcion: "Silueta tipo domo femenina con detalles delicados y amplio espacio interior.",
    imagen: "https://images.unsplash.com/photo-1594223274512-ad4803739b7c?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: "cafiore-07",
    marca: "Anne Klein",
    nombre: "MILANO MINI SHOULDER",
    categoria: "shoulder-bags",
    categoriaLabel: "Shoulder Bags",
    precio: 49.0,
    color: "Blanco Perla",
    descripcion: "Shoulder bag compacta y versátil con broche magnético y acabado minimalista.",
    imagen: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=700&q=80"
  }
];

let productosCafiore = [];
let productosFirebase = [];
let firebaseInicializado = false;
let filtroActual = "todos";
let marcaActual = "todas";
let ordenPrecio = "default";
let marcasAbiertas = false;
let busquedaActual = "";
let verTodas = true; // Por defecto: vista vertical completa (scroll hacia abajo)
let indiceCarrusel = 0;
let tasaBcvActual = 0;
let cardsAnimatedOnce = false;
let adminController = null;
let heroVisible = true;

let marqueeTween = null;
let orbitalRingTween = null;
let cicloOrbitalTimer = null;

const prefiereMovimientoReducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// DOM refs
const marqueeViewport = document.getElementById("marqueeViewport");
const marqueeTrack = document.getElementById("marqueeTrack");
const heroSection = document.getElementById("heroSection");
const heroOrbitStage = document.getElementById("heroOrbitStage");
const productsGrid = document.getElementById("productsGrid");
const tabBtns = document.querySelectorAll(".band-tab");
const toggleAllBtn = document.getElementById("toggleAllBtn");
const toggleAllLabel = document.getElementById("toggleAllLabel");
const toggleBrandsBtn = document.getElementById("toggleBrandsBtn");
const brandArrow = document.getElementById("brandArrow");
const activeBrandBadge = document.getElementById("activeBrandBadge");
const brandFilterBar = document.getElementById("brandFilterBar");
const priceSortSelect = document.getElementById("priceSortSelect");
const prevSlideBtn = document.getElementById("prevSlideBtn");
const nextSlideBtn = document.getElementById("nextSlideBtn");
const productModal = document.getElementById("productModal");
const modalBody = document.getElementById("modalBody");
const closeModalBtn = document.getElementById("closeModalBtn");
const cartDrawer = document.getElementById("cartDrawer");
const drawerOverlay = document.getElementById("drawerOverlay");
const openCartBtn = document.getElementById("openCartBtn");
const closeCartBtn = document.getElementById("closeCartBtn");
const cartItemsContainer = document.getElementById("cartItems");
const cartCountEl = document.getElementById("cartCount");
const cartTotalEl = document.getElementById("cartTotal");
const checkoutWhatsappBtn = document.getElementById("checkoutWhatsappBtn");
const toggleSearchBtn = document.getElementById("toggleSearchBtn");
const searchDrawer = document.getElementById("searchDrawer");
const searchInput = document.getElementById("searchInput");
const clearSearchBtn = document.getElementById("clearSearchBtn");
const searchResultStatus = document.getElementById("searchResultStatus");
const brandLogoBtn = document.getElementById("brandLogoBtn");
const brandLogoImg = document.getElementById("brandLogoImg");
const collageLogoImg = document.getElementById("collageLogoImg");
const loopVideoEl = document.getElementById("editorialLoopVideo");
const videoFallbackMsg = document.getElementById("videoFallbackMsg");

// Persistencia segura en localStorage
function leerLocal(clave, fallback) {
  try {
    const raw = localStorage.getItem(clave);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function guardarLocal(clave, valor) {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
  } catch {
    // Modo privado o cuota llena
  }
}

let favoritas = new Set(leerLocal(STORAGE_FAV_KEY, []));
let carrito = leerLocal(STORAGE_CART_KEY, []);

// Helpers de seguridad y formato
function escapeHtml(texto) {
  return String(texto ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizarUrl(url) {
  const s = String(url ?? "").trim();
  if (s.startsWith("https://") || s.startsWith("http://") || s.startsWith("data:image/") || !s.includes(":")) {
    return s;
  }
  return "";
}

function formatoPrecio(valor) {
  const monto = Number(valor) || 0;
  return `REF ${monto.toFixed(2)}`;
}

function formatoPrecioConBs(valor) {
  const monto = Number(valor) || 0;
  if (tasaBcvActual > 0) {
    const bs = (monto * tasaBcvActual).toLocaleString("es-VE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    return `REF ${monto.toFixed(2)} · Bs. ${bs}`;
  }
  return `REF ${monto.toFixed(2)}`;
}

function esMarcaComingSoon(marca) {
  if (!Object.prototype.hasOwnProperty.call(MARCAS_COMING_SOON, marca)) return false;
  return !productosCafiore.some((p) => p.marca === marca);
}

function iconoCorazonSvg(lleno) {
  return `<svg width="15" height="15" viewBox="0 0 24 24" fill="${lleno ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>`;
}

function iconoFlechaSvg() {
  return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>`;
}

function iconoMasSvg() {
  return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>`;
}

// Motor asíncrono y cacheado de recorte transparente real (alpha=0):
// garantiza fondo 100% transparente en todos los iPhone (Safari, WebKit, Reduce Transparency, navegador de IG/WA) y Android sin trabar el scroll.
const cacheCutoutsMemoria = new Map();
const colaCutouts = [];
const enColaCutouts = new Set();
let procesandoColaCutouts = false;

function claveCutout(prod) {
  const raw = String(prod.imagen || "");
  return `${prod.id}_${raw.length}_${raw.slice(-16).replace(/[^a-zA-Z0-9]/g, "")}`;
}

function obtenerSrcMostrar(prod) {
  const clave = claveCutout(prod);
  if (cacheCutoutsMemoria.has(clave)) {
    return { src: cacheCutoutsMemoria.get(clave), esCutout: true };
  }
  encolarCutoutProducto(prod);
  return { src: sanitizarUrl(prod.imagen), esCutout: false };
}

function aplicarCutoutEnDOM(prodId, blobUrl) {
  document.querySelectorAll(`img[data-bag-img="${CSS.escape(prodId)}"]`).forEach((img) => {
    img.src = blobUrl;
    img.dataset.cutout = "1";
  });
}

function encolarCutoutProducto(prod) {
  if (!prod || !prod.id || !prod.imagen) return;
  const clave = claveCutout(prod);
  if (cacheCutoutsMemoria.has(clave) || enColaCutouts.has(clave)) return;
  enColaCutouts.add(clave);
  colaCutouts.push({ prod, clave });
  if (!procesandoColaCutouts) {
    procesarColaCutouts();
  }
}

function crearBlobCutoutSuave(srcUrl, esBolsoBlanco = false) {
  return new Promise((resolve) => {
    const img = new Image();
    if (!srcUrl.startsWith("data:")) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => {
      try {
        const nw = img.naturalWidth || 800;
        const nh = img.naturalHeight || 800;
        // Mantener resolución nativa 1:1 (hasta 1400px) para máxima nitidez en pantallas Retina (iPhone/Android/PC)
        const maxSide = 1400;
        const scale = Math.min(1, maxSide / Math.max(nw, nh));
        const w = scale === 1 ? nw : Math.max(1, Math.round(nw * scale));
        const h = scale === 1 ? nh : Math.max(1, Math.round(nh * scale));

        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (scale < 1) {
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = "high";
        }
        ctx.drawImage(img, 0, 0, w, h);

        const imgData = ctx.getImageData(0, 0, w, h);
        const data = imgData.data;
        const total = w * h;

        const minCorte = esBolsoBlanco ? 247 : 236;
        const minPluma = esBolsoBlanco ? 240 : 220;
        const maxDiffCorte = esBolsoBlanco ? 6 : 14;
        const maxDiffPluma = esBolsoBlanco ? 8 : 16;
        const rangoPluma = Math.max(1, minCorte - minPluma);

        for (let idx = 0; idx < total; idx++) {
          const p = idx * 4;
          const aOrig = data[p + 3];
          if (aOrig === 0) continue;
          const r = data[p];
          const g = data[p + 1];
          const b = data[p + 2];
          const maxC = r > g ? (r > b ? r : b) : (g > b ? g : b);
          const minC = r < g ? (r < b ? r : b) : (g < b ? g : b);
          const diff = maxC - minC;

          if (minC > minCorte && diff < maxDiffCorte) {
            data[p + 3] = 0;
          } else if (minC > minPluma && diff < maxDiffPluma) {
            const t = (minCorte - minC) / rangoPluma;
            const dFactor = diff > 10 ? (diff - 10) / 6 : 0;
            const factor = Math.min(1, Math.max(0, Math.max(t, dFactor)));
            data[p + 3] = Math.round(aOrig * factor);
          }
        }

        ctx.putImageData(imgData, 0, 0);
        canvas.toBlob((blob) => resolve(blob || null), "image/png");
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = srcUrl;
  });
}

async function procesarColaCutouts() {
  procesandoColaCutouts = true;
  let cacheDisk = null;
  if ("caches" in window) {
    caches.delete(CUTOUT_CACHE_OLD).catch(() => {});
    try {
      cacheDisk = await caches.open(CUTOUT_CACHE_NAME);
    } catch {
      cacheDisk = null;
    }
  }

  while (colaCutouts.length > 0) {
    const { prod, clave } = colaCutouts.shift();
    const reqKey = `/__cutout__/${clave}.png`;

    // 1) Intentar leer PNG transparente ya recortado desde Cache Storage (0 ms de CPU)
    if (cacheDisk) {
      try {
        const hit = await cacheDisk.match(reqKey);
        if (hit) {
          const blob = await hit.blob();
          const url = URL.createObjectURL(blob);
          cacheCutoutsMemoria.set(clave, url);
          aplicarCutoutEnDOM(prod.id, url);
          continue;
        }
      } catch {
        // Seguir al recorte en canvas
      }
    }

    // 2) Ceder un frame al navegador para mantener 60fps en scroll y animaciones
    await new Promise((r) => setTimeout(r, 18));

    const colorNorm = sinAcentos(prod.color || "");
    const esBolsoBlanco =
      colorNorm.includes("blanco") || colorNorm.includes("perla") || colorNorm.includes("marfil");
    const srcLimpia = sanitizarUrl(prod.imagen);
    if (!srcLimpia) continue;

    const blob = await crearBlobCutoutSuave(srcLimpia, esBolsoBlanco);
    if (blob) {
      if (cacheDisk) {
        cacheDisk.put(reqKey, new Response(blob, { headers: { "Content-Type": "image/png" } })).catch(() => {});
      }
      const url = URL.createObjectURL(blob);
      cacheCutoutsMemoria.set(clave, url);
      aplicarCutoutEnDOM(prod.id, url);
    }
  }

  procesandoColaCutouts = false;
}

// Fallbacks limpios de logos
if (brandLogoImg) {
  brandLogoImg.addEventListener("error", () => {
    brandLogoImg.replaceWith(document.createTextNode("cafiore"));
  });
}
if (collageLogoImg) {
  collageLogoImg.addEventListener("error", () => {
    const span = document.createElement("span");
    span.textContent = "cafiore";
    collageLogoImg.replaceWith(span);
  });
}

// Cinta superior de marcas (incluyendo JW PEI y Gymshark Coming Soon)
function renderMarqueeSuperior() {
  if (!marqueeTrack) return;
  const etiquetas = ["SHOULDER BAGS", "HAND BAGS", "100% ORIGINALES", "NEXT DROP", "COLECCIÓN CAFIORE"];

  const bloque = TODAS_LAS_MARCAS
    .map((marca, idx) => {
      const pronto = esMarcaComingSoon(marca);
      const marcaEsc = escapeHtml(marca);
      return `
        <a
          href="#coleccion"
          class="brand-ticker-item ${pronto ? "is-coming-soon" : ""}"
          data-brand="${marcaEsc}"
          title="${pronto ? `${marcaEsc} — Próximamente en Cafiore` : `Ver carteras ${marcaEsc}`}"
        >
          <span>${marcaEsc}</span>
          ${pronto ? `<span class="ticker-soon-tag">Pronto</span>` : ""}
        </a>
        <span class="ticker-spark" aria-hidden="true">✦ ${etiquetas[idx % etiquetas.length]} ✦</span>
      `;
    })
    .join("");

  marqueeTrack.innerHTML = bloque + bloque;
}

if (marqueeTrack) {
  marqueeTrack.addEventListener("click", (e) => {
    const link = e.target.closest("[data-brand]");
    if (!link) return;
    seleccionarMarca(link.dataset.brand);
  });
}

// Banner superior Next Drop (JW PEI & Gymshark)
document.querySelectorAll("[data-coming-brand]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const marca = btn.dataset.comingBrand;
    if (!marca) return;
    filtroActual = "todos";
    busquedaActual = "";
    if (searchInput) searchInput.value = "";
    actualizarEstadoBuscador();
    tabBtns.forEach((b) => {
      const activo = b.dataset.filter === "todos";
      b.classList.toggle("active", activo);
      b.setAttribute("aria-selected", String(activo));
    });
    seleccionarMarca(marca);
    const col = document.getElementById("coleccion");
    if (col) col.scrollIntoView({ behavior: prefiereMovimientoReducido ? "auto" : "smooth" });
  });
});

// Carrusel orbital del Hero
function renderOrbitBags() {
  if (!heroOrbitStage) return;
  heroOrbitStage.innerHTML = productosCafiore
    .map((prod, idx) => {
      const idEsc = escapeHtml(prod.id);
      const marcaEsc = escapeHtml(prod.marca);
      const nombreEsc = escapeHtml(prod.nombre);
      const { src, esCutout } = obtenerSrcMostrar(prod);
      const imgEsc = escapeHtml(src);
      return `
        <div
          class="orbit-bag-slide"
          role="button"
          tabindex="0"
          data-action="detail"
          data-id="${idEsc}"
          title="Ver ${marcaEsc} ${nombreEsc}"
        >
          <img
            src="${imgEsc}"
            data-bag-img="${idEsc}"
            ${esCutout ? 'data-cutout="1"' : ""}
            alt="${marcaEsc} ${nombreEsc}"
            decoding="async"
            ${idx === 0 ? 'fetchpriority="high"' : 'loading="lazy"'}
          />
          <span class="orbit-bag-caption">${marcaEsc}</span>
          <span class="orbit-bag-sub" data-orbit-price="${idEsc}">${nombreEsc} · ${formatoPrecio(prod.precio)}</span>
        </div>
      `;
    })
    .join("");
}

function iniciarCicloOrbital() {
  const slides = document.querySelectorAll(".orbit-bag-slide");
  if (!slides.length) return;

  if (cicloOrbitalTimer) {
    cicloOrbitalTimer.kill();
    cicloOrbitalTimer = null;
  }

  if (typeof gsap === "undefined" || prefiereMovimientoReducido) {
    slides.forEach((s, i) => {
      s.style.opacity = i === 0 ? "1" : "0";
      s.style.pointerEvents = i === 0 ? "auto" : "none";
    });
    return;
  }

  let actual = 0;
  slides.forEach((s) => gsap.set(s, { x: -140, opacity: 0, scale: 0.9, pointerEvents: "none" }));

  function pasarSiguiente() {
    const slide = slides[actual];
    gsap.killTweensOf(slide);
    gsap.set(slide, { x: -140, opacity: 0, scale: 0.9, pointerEvents: "auto" });

    cicloOrbitalTimer = gsap.timeline({
      onComplete: () => {
        gsap.set(slide, { pointerEvents: "none" });
        actual = (actual + 1) % slides.length;
        pasarSiguiente();
      }
    });

    cicloOrbitalTimer
      .to(slide, { x: 0, opacity: 1, scale: 1, duration: 1.9, ease: "power2.out" })
      .to(slide, { x: 14, duration: 2.6, ease: "none" })
      .to(slide, { x: 145, opacity: 0, scale: 0.92, duration: 1.9, ease: "power2.in" });

    if (!heroVisible || document.hidden) {
      cicloOrbitalTimer.pause();
    }
  }

  pasarSiguiente();
}

function actualizarCollageConCarteras() {
  const lista = productosFirebase.length > 0 ? productosFirebase : productosCafiore;
  if (!lista.length) return;
  const slots = [
    document.getElementById("collageImg1"),
    document.getElementById("collageImg2"),
    document.getElementById("collageImg3")
  ];
  slots.forEach((imgEl, idx) => {
    if (!imgEl) return;
    const prod = lista[idx % lista.length];
    const { src, esCutout } = obtenerSrcMostrar(prod);
    if (src) {
      imgEl.src = src;
      imgEl.dataset.bagImg = prod.id;
      if (esCutout) imgEl.dataset.cutout = "1";
      else delete imgEl.dataset.cutout;
      imgEl.alt = `${prod.marca} ${prod.nombre}`;
    }
  });
}

// Filtros de marca (incluye JW PEI & Gymshark)
function renderFiltrosMarca() {
  if (!brandFilterBar) return;
  const opciones = ["todas", ...TODAS_LAS_MARCAS];
  if (activeBrandBadge) {
    activeBrandBadge.textContent = marcaActual === "todas" ? "Todas" : marcaActual;
  }

  brandFilterBar.innerHTML = opciones
    .map((marca) => {
      const pronto = esMarcaComingSoon(marca);
      const marcaEsc = escapeHtml(marca);
      const activo = marcaActual === marca ? "active" : "";
      return `
        <button
          type="button"
          class="brand-pill-btn ${activo} ${pronto ? "coming-soon-pill" : ""}"
          data-brand="${marcaEsc}"
        >
          <span>${marca === "todas" ? "Todas las marcas" : marcaEsc}</span>
          ${pronto ? `<span class="brand-pill-soon-dot">Pronto</span>` : ""}
        </button>
      `;
    })
    .join("");
}

if (brandFilterBar) {
  brandFilterBar.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-brand]");
    if (!btn) return;
    seleccionarMarca(btn.dataset.brand);
  });
}

function seleccionarMarca(marca) {
  marcaActual = marca;
  indiceCarrusel = 0;
  renderFiltrosMarca();
  renderProductos();
  actualizarEstadoBuscador();
}

if (toggleBrandsBtn) {
  toggleBrandsBtn.addEventListener("click", () => {
    marcasAbiertas = !marcasAbiertas;
    brandFilterBar.classList.toggle("open", marcasAbiertas);
    toggleBrandsBtn.setAttribute("aria-expanded", String(marcasAbiertas));
    if (brandArrow) brandArrow.textContent = marcasAbiertas ? "▴" : "▾";
  });
}

// Buscador activo
function abrirBuscador(abrir) {
  if (!searchDrawer || !toggleSearchBtn) return;
  const estado = typeof abrir === "boolean" ? abrir : !searchDrawer.classList.contains("open");
  searchDrawer.classList.toggle("open", estado);
  searchDrawer.setAttribute("aria-hidden", String(!estado));
  toggleSearchBtn.classList.toggle("active", estado);
  toggleSearchBtn.setAttribute("aria-expanded", String(estado));
  if (estado && searchInput) {
    setTimeout(() => searchInput.focus(), 80);
  }
}

function actualizarEstadoBuscador() {
  const q = busquedaActual.trim();
  if (clearSearchBtn) clearSearchBtn.classList.toggle("visible", q.length > 0);
  if (!searchResultStatus) return;
  if (!q) {
    searchResultStatus.textContent = "";
    return;
  }
  const n = obtenerFiltrados().length;
  searchResultStatus.textContent = n === 1 ? "1 cartera encontrada" : `${n} carteras encontradas`;
}

if (toggleSearchBtn) {
  toggleSearchBtn.addEventListener("click", () => abrirBuscador());
}

let searchDebounce = null;
if (searchInput) {
  searchInput.addEventListener("input", () => {
    busquedaActual = searchInput.value;
    indiceCarrusel = 0;
    clearTimeout(searchDebounce);
    searchDebounce = setTimeout(() => {
      renderProductos();
      actualizarEstadoBuscador();
    }, 120);
  });

  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      busquedaActual = searchInput.value;
      renderProductos();
      actualizarEstadoBuscador();
      const col = document.getElementById("coleccion");
      if (col) col.scrollIntoView({ behavior: prefiereMovimientoReducido ? "auto" : "smooth" });
    }
  });
}

if (clearSearchBtn) {
  clearSearchBtn.addEventListener("click", () => {
    busquedaActual = "";
    if (searchInput) {
      searchInput.value = "";
      searchInput.focus();
    }
    indiceCarrusel = 0;
    renderProductos();
    actualizarEstadoBuscador();
  });
}

function actualizarSugerenciasBuscador() {
  const chipsContainer = document.querySelector(".search-quick-chips");
  if (!chipsContainer || !productosCafiore.length) return;
  const sugerencias = [];
  const vistas = new Set();

  for (const prod of productosCafiore) {
    if (prod.marca && !vistas.has(prod.marca.toLowerCase())) {
      vistas.add(prod.marca.toLowerCase());
      sugerencias.push(prod.marca);
    }
    if (sugerencias.length >= 3) break;
  }
  for (const prod of productosCafiore) {
    const colorPrincipal = (prod.color || "").split(/[\/,&-]/)[0].trim();
    if (colorPrincipal && colorPrincipal.length >= 3 && !vistas.has(colorPrincipal.toLowerCase())) {
      vistas.add(colorPrincipal.toLowerCase());
      sugerencias.push(colorPrincipal);
    }
    if (sugerencias.length >= 5) break;
  }

  if (!sugerencias.length) return;
  chipsContainer.innerHTML =
    `<span class="search-chip-label">Sugerencias:</span>` +
    sugerencias
      .map((s) => `<button type="button" class="search-quick-chip" data-query="${escapeHtml(s)}">${escapeHtml(s)}</button>`)
      .join("");
}

const searchChipsWrap = document.querySelector(".search-quick-chips");
if (searchChipsWrap) {
  searchChipsWrap.addEventListener("click", (e) => {
    const chip = e.target.closest(".search-quick-chip");
    if (!chip) return;
    const q = chip.dataset.query || "";
    busquedaActual = q;
    marcaActual = "todas";
    filtroActual = "todos";
    if (searchInput) searchInput.value = q;
    renderFiltrosMarca();
    tabBtns.forEach((b) => {
      const activo = b.dataset.filter === "todos";
      b.classList.toggle("active", activo);
      b.setAttribute("aria-selected", String(activo));
    });
    renderProductos();
    actualizarEstadoBuscador();
    const col = document.getElementById("coleccion");
    if (col) col.scrollIntoView({ behavior: prefiereMovimientoReducido ? "auto" : "smooth" });
  });
}

// Filtrado y ordenamiento
function obtenerFiltrados() {
  const q = busquedaActual.trim().toLowerCase();
  const lista = productosCafiore.filter((prod) => {
    const coincideCategoria = filtroActual === "todos" || prod.categoria === filtroActual;
    const coincideMarca = marcaActual === "todas" || prod.marca === marcaActual;
    const coincideBusqueda =
      !q ||
      (prod.nombre || "").toLowerCase().includes(q) ||
      (prod.marca || "").toLowerCase().includes(q) ||
      (prod.color || "").toLowerCase().includes(q) ||
      (prod.categoriaLabel || "").toLowerCase().includes(q);
    return coincideCategoria && coincideMarca && coincideBusqueda;
  });

  if (ordenPrecio === "asc") {
    return [...lista].sort((a, b) => (Number(a.precio) || 0) - (Number(b.precio) || 0));
  }
  if (ordenPrecio === "desc") {
    return [...lista].sort((a, b) => (Number(b.precio) || 0) - (Number(a.precio) || 0));
  }
  return lista;
}

if (priceSortSelect) {
  priceSortSelect.addEventListener("change", (e) => {
    ordenPrecio = e.target.value;
    indiceCarrusel = 0;
    renderProductos();
  });
}

function toggleFavorita(id) {
  if (favoritas.has(id)) {
    favoritas.delete(id);
  } else {
    favoritas.add(id);
  }
  guardarLocal(STORAGE_FAV_KEY, [...favoritas]);

  // Actualización ligera del botón sin re-renderizar toda la grilla
  const btn = productsGrid?.querySelector(`.fav-heart-btn[data-id="${CSS.escape(id)}"]`);
  if (btn) {
    const esFav = favoritas.has(id);
    btn.classList.toggle("liked", esFav);
    btn.setAttribute("aria-pressed", String(esFav));
    btn.innerHTML = iconoCorazonSvg(esFav);
  }
}

// Renderizado principal del catálogo (por defecto: grilla vertical "Ver todas")
function renderProductos() {
  if (!productsGrid) return;
  const counterMeta = document.getElementById("collectionCounterMeta");

  if (!firebaseInicializado) {
    productsGrid.innerHTML = Array.from({ length: 3 })
      .map(
        () => `
        <article class="chic-card skeleton-card" aria-hidden="true">
          <div class="skeleton-box"></div>
          <div>
            <div class="skeleton-line short"></div>
            <div class="skeleton-line medium"></div>
            <div class="skeleton-line price"></div>
          </div>
        </article>
      `
      )
      .join("");
    return;
  }

  const filtrados = obtenerFiltrados();
  const esMovil = window.innerWidth <= 640;

  // En móvil: grilla vertical por defecto; clase carousel-mobile solo si elige carrusel
  productsGrid.classList.toggle("carousel-mobile", esMovil && !verTodas);

  // Flechas laterales solo visibles en escritorio cuando está en modo carrusel con > 3 items
  const mostrarFlechas = !esMovil && !verTodas && filtrados.length > 3;
  if (prevSlideBtn) prevSlideBtn.classList.toggle("is-hidden", !mostrarFlechas);
  if (nextSlideBtn) nextSlideBtn.classList.toggle("is-hidden", !mostrarFlechas);

  // Caso especial: marca Coming Soon (JW PEI o Gymshark) sin productos cargados aún
  if (filtrados.length === 0 && esMarcaComingSoon(marcaActual)) {
    const info = MARCAS_COMING_SOON[marcaActual];
    const marcaEsc = escapeHtml(marcaActual);
    const waText = encodeURIComponent(`Hola Cafiore, quiero que me avisen apenas llegue ${marcaActual}.`);
    if (counterMeta) counterMeta.textContent = `${marcaActual.toUpperCase()} · PRÓXIMAMENTE`;
    if (toggleAllLabel) toggleAllLabel.textContent = verTodas ? "VER CARRUSEL" : "VER TODAS";

    productsGrid.innerHTML = `
      <div class="coming-soon-spotlight">
        <span class="coming-soon-badge">Coming Soon · En camino</span>
        <h3>${marcaEsc}</h3>
        <p><strong>${escapeHtml(info.subtitulo)}</strong><br />${escapeHtml(info.descripcion)}</p>
        <div class="coming-soon-actions">
          <a href="https://wa.me/${WHATSAPP_TELEFONO}?text=${waText}" target="_blank" rel="noopener noreferrer" class="next-drop-cta">
            <span>Avísame cuando llegue</span>
          </a>
          <button type="button" class="chic-pill" style="border:1px solid rgba(255,255,255,0.35);color:var(--white);" data-action="reset-filters">
            Ver catálogo disponible
          </button>
        </div>
      </div>
    `;
    return;
  }

  if (filtrados.length === 0) {
    if (counterMeta) counterMeta.textContent = "0 PIEZAS";
    productsGrid.innerHTML = `
      <div class="empty-catalog-msg">
        <p>No encontramos modelos con esa combinación de búsqueda, marca y categoría.</p>
        <button type="button" class="chic-pill" style="border:1px solid rgba(255,255,255,0.35);color:var(--white);" data-action="reset-filters">
          Ver toda la colección
        </button>
      </div>
    `;
    return;
  }

  let visibles = filtrados;
  if (!esMovil && !verTodas && filtrados.length > 3) {
    visibles = [];
    for (let i = 0; i < 3; i++) {
      visibles.push(filtrados[(indiceCarrusel + i) % filtrados.length]);
    }
  }

  if (counterMeta) {
    counterMeta.textContent =
      visibles.length < filtrados.length
        ? `MOSTRANDO ${visibles.length} DE ${filtrados.length} CARTERAS`
        : filtrados.length === 1
          ? "1 CARTERA DISPONIBLE"
          : `${filtrados.length} CARTERAS DISPONIBLES`;
  }

  if (toggleAllLabel) {
    toggleAllLabel.textContent = verTodas ? "VER CARRUSEL" : `VER TODAS (${filtrados.length})`;
  }

  productsGrid.innerHTML = visibles
    .map((prod) => {
      const esFav = favoritas.has(prod.id);
      const agotada = Boolean(prod.soldOut);
      const idEsc = escapeHtml(prod.id);
      const marcaEsc = escapeHtml(prod.marca);
      const nombreEsc = escapeHtml(prod.nombre);
      const { src, esCutout } = obtenerSrcMostrar(prod);
      const imgEsc = escapeHtml(src);

      return `
        <article class="chic-card ${agotada ? "is-sold-out" : ""}">
          <div class="chic-card-media" role="button" tabindex="0" data-action="detail" data-id="${idEsc}" aria-label="Ver detalles de ${marcaEsc} ${nombreEsc}">
            ${agotada ? `<span class="sold-out-badge">SOLD OUT</span>` : ""}
            <button
              type="button"
              class="fav-heart-btn ${esFav ? "liked" : ""}"
              data-action="fav"
              data-id="${idEsc}"
              aria-label="Guardar como favorita"
              aria-pressed="${esFav}"
            >${iconoCorazonSvg(esFav)}</button>
            <img
              src="${imgEsc}"
              data-bag-img="${idEsc}"
              ${esCutout ? 'data-cutout="1"' : ""}
              alt="${marcaEsc} ${nombreEsc}"
              loading="lazy"
              decoding="async"
            />
          </div>
          <div class="chic-card-footer">
            <div>
              <p class="chic-card-brand">${marcaEsc}</p>
              <h3 class="chic-card-name">${nombreEsc}</h3>
              <p class="chic-card-price" data-price-id="${idEsc}">${agotada ? "Agotada" : formatoPrecioConBs(prod.precio)}</p>
            </div>
            <div class="chic-card-actions">
              <button type="button" class="card-round-btn" data-action="detail" data-id="${idEsc}" aria-label="Ver detalles de ${nombreEsc}">${iconoFlechaSvg()}</button>
              ${agotada ? "" : `<button type="button" class="card-round-btn" data-action="add-cart" data-id="${idEsc}" aria-label="Agregar ${nombreEsc} a la bolsa">${iconoMasSvg()}</button>`}
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  // Fallback limpio para imágenes rotas sin inline handlers
  productsGrid.querySelectorAll("img").forEach((img) => {
    img.addEventListener("error", () => {
      if (!img.dataset.fallbackApplied) {
        img.dataset.fallbackApplied = "1";
        img.src = "cafiore.png";
      }
    });
  });

  // Animación suave de entrada de tarjetas cuando se pintan por primera vez (sin bloquear visibilidad)
  if (!cardsAnimatedOnce && typeof gsap !== "undefined" && !prefiereMovimientoReducido) {
    cardsAnimatedOnce = true;
    gsap.fromTo(
      ".chic-card",
      { y: 18, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.45, stagger: 0.05, ease: "power2.out", clearProps: "transform,opacity" }
    );
    if (typeof ScrollTrigger !== "undefined") {
      try {
        ScrollTrigger.refresh();
      } catch {
        // ScrollTrigger aún no registrado
      }
    }
  }
}

// Actualizar solo precios cuando llega/cambia tasa BCV (sin destruir animaciones ni DOM)
function actualizarSoloPreciosEnDOM() {
  productsGrid?.querySelectorAll("[data-price-id]").forEach((el) => {
    const prod = productosCafiore.find((p) => p.id === el.dataset.priceId);
    if (!prod) return;
    el.textContent = prod.soldOut ? "Agotada" : formatoPrecioConBs(prod.precio);
  });
  actualizarCarritoUI();
}

// Delegación de eventos en catálogo y hero
function manejarAccionProducto(target) {
  const favBtn = target.closest('[data-action="fav"]');
  if (favBtn) {
    toggleFavorita(favBtn.dataset.id);
    return true;
  }

  const addBtn = target.closest('[data-action="add-cart"]');
  if (addBtn) {
    agregarAlCarrito(addBtn.dataset.id);
    return true;
  }

  const resetBtn = target.closest('[data-action="reset-filters"]');
  if (resetBtn) {
    filtroActual = "todos";
    marcaActual = "todas";
    busquedaActual = "";
    ordenPrecio = "default";
    if (searchInput) searchInput.value = "";
    if (priceSortSelect) priceSortSelect.value = "default";
    tabBtns.forEach((b) => {
      const activo = b.dataset.filter === "todos";
      b.classList.toggle("active", activo);
      b.setAttribute("aria-selected", String(activo));
    });
    renderFiltrosMarca();
    renderProductos();
    actualizarEstadoBuscador();
    return true;
  }

  const detailEl = target.closest('[data-action="detail"]');
  if (detailEl) {
    abrirDetalle(detailEl.dataset.id);
    return true;
  }

  return false;
}

if (productsGrid) {
  productsGrid.addEventListener("click", (e) => manejarAccionProducto(e.target));
  productsGrid.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      const detailEl = e.target.closest('[data-action="detail"]');
      if (detailEl) {
        e.preventDefault();
        abrirDetalle(detailEl.dataset.id);
      }
    }
  });
}

if (heroOrbitStage) {
  heroOrbitStage.addEventListener("click", (e) => manejarAccionProducto(e.target));
  heroOrbitStage.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      const detailEl = e.target.closest('[data-action="detail"]');
      if (detailEl) {
        e.preventDefault();
        abrirDetalle(detailEl.dataset.id);
      }
    }
  });
}

// Modal de detalle de producto
function abrirDetalle(id) {
  const prod = productosCafiore.find((p) => p.id === id);
  if (!prod || !modalBody || !productModal) return;
  const agotada = Boolean(prod.soldOut);
  const idEsc = escapeHtml(prod.id);
  const marcaEsc = escapeHtml(prod.marca);
  const nombreEsc = escapeHtml(prod.nombre);
  const { src, esCutout } = obtenerSrcMostrar(prod);
  const imgEsc = escapeHtml(src);
  const waMsg = encodeURIComponent(
    `Hola Cafiore, me interesa la cartera ${prod.marca} - ${prod.nombre} (${formatoPrecio(prod.precio)}). ¿Sigue disponible?`
  );

  modalBody.innerHTML = `
    <div class="modal-product-grid">
      <div class="modal-img-frame">
        <img src="${imgEsc}" data-bag-img="${idEsc}" ${esCutout ? 'data-cutout="1"' : ""} alt="${marcaEsc} ${nombreEsc}" decoding="async" />
      </div>
      <div class="modal-info">
        <p class="chic-card-brand">${marcaEsc}</p>
        <h3>${nombreEsc}</h3>
        <p class="modal-price">${agotada ? "SOLD OUT" : formatoPrecioConBs(prod.precio)}</p>
        <p class="modal-desc">${escapeHtml(prod.descripcion)}</p>
        <ul class="modal-specs">
          <li><strong>Marca:</strong> ${marcaEsc}</li>
          <li><strong>Categoría:</strong> ${escapeHtml(prod.categoriaLabel || "")}</li>
          <li><strong>Color:</strong> ${escapeHtml(prod.color || "")}</li>
        </ul>
        ${
          agotada
            ? `<div class="chic-pill" style="width:100%;background:var(--cream);color:var(--wine);text-align:center;">PIEZA VENDIDA (SOLD OUT)</div>`
            : `<div style="display:grid;gap:8px;">
                <button type="button" class="chic-cta-group chic-wine" style="width:100%;" data-modal-add="${idEsc}">
                  <span class="chic-pill" style="flex:1;">AGREGAR A LA BOLSA</span>
                  <span class="chic-circle" aria-hidden="true">+</span>
                </button>
                <a
                  href="https://wa.me/${WHATSAPP_TELEFONO}?text=${waMsg}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="chic-pill"
                  style="width:100%;border:1px solid rgba(72,10,11,0.28);color:var(--wine);text-align:center;"
                >CONSULTAR DISPONIBILIDAD POR WHATSAPP</a>
              </div>`
        }
      </div>
    </div>
  `;

  productModal.classList.add("open");
  productModal.setAttribute("aria-hidden", "false");
}

function cerrarDetalle() {
  if (!productModal) return;
  productModal.classList.remove("open");
  productModal.setAttribute("aria-hidden", "true");
}

if (modalBody) {
  modalBody.addEventListener("click", (e) => {
    const addBtn = e.target.closest("[data-modal-add]");
    if (!addBtn) return;
    agregarAlCarrito(addBtn.dataset.modalAdd);
    cerrarDetalle();
  });
}

// Bolsa de compras (con persistencia y sincronización de precios/stock)
function abrirCarrito() {
  if (!cartDrawer || !drawerOverlay) return;
  cartDrawer.classList.add("open");
  drawerOverlay.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
}

function cerrarCarrito() {
  if (!cartDrawer || !drawerOverlay) return;
  cartDrawer.classList.remove("open");
  drawerOverlay.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
}

function sincronizarCarritoConCatalogo() {
  if (!productosCafiore.length || !carrito.length) return;
  carrito = carrito
    .map((item) => {
      const actual = productosCafiore.find((p) => p.id === item.id);
      if (!actual || actual.soldOut) return null;
      return { ...actual, cantidad: item.cantidad };
    })
    .filter(Boolean);
  guardarLocal(STORAGE_CART_KEY, carrito);
  actualizarCarritoUI();
}

function agregarAlCarrito(id) {
  const prod = productosCafiore.find((p) => p.id === id);
  if (!prod || prod.soldOut) return;
  const existente = carrito.find((item) => item.id === id);
  if (existente) {
    existente.cantidad += 1;
  } else {
    carrito.push({ ...prod, cantidad: 1 });
  }
  guardarLocal(STORAGE_CART_KEY, carrito);
  actualizarCarritoUI();
  abrirCarrito();
}

function eliminarDelCarrito(id) {
  carrito = carrito.filter((item) => item.id !== id);
  guardarLocal(STORAGE_CART_KEY, carrito);
  actualizarCarritoUI();
}

function actualizarCarritoUI() {
  const totalUnidades = carrito.reduce((acc, item) => acc + item.cantidad, 0);
  const totalMonto = carrito.reduce((acc, item) => acc + (Number(item.precio) || 0) * item.cantidad, 0);
  if (cartCountEl) cartCountEl.textContent = String(totalUnidades);
  if (cartTotalEl) cartTotalEl.textContent = formatoPrecioConBs(totalMonto);

  if (!cartItemsContainer) return;
  if (carrito.length === 0) {
    cartItemsContainer.innerHTML = `<p style="color:var(--muted);font-size:0.9rem;">Tu bolsa está vacía.</p>`;
    return;
  }

  cartItemsContainer.innerHTML = carrito
    .map((item) => {
      const idEsc = escapeHtml(item.id);
      const { src, esCutout } = obtenerSrcMostrar(item);
      const imgEsc = escapeHtml(src);
      return `
        <div class="cart-item">
          <img src="${imgEsc}" data-bag-img="${idEsc}" ${esCutout ? 'data-cutout="1"' : ""} alt="${escapeHtml(item.nombre)}" loading="lazy" decoding="async" />
          <div class="cart-item-info">
            <h4>${escapeHtml(item.marca)} · ${escapeHtml(item.nombre)} (x${item.cantidad})</h4>
            <span>${formatoPrecio((Number(item.precio) || 0) * item.cantidad)}</span>
          </div>
          <button type="button" class="cart-remove" data-remove-id="${idEsc}">Quitar</button>
        </div>
      `;
    })
    .join("");
}

if (cartItemsContainer) {
  cartItemsContainer.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-remove-id]");
    if (btn) eliminarDelCarrito(btn.dataset.removeId);
  });
}

// Controles UI
tabBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    tabBtns.forEach((b) => {
      b.classList.remove("active");
      b.setAttribute("aria-selected", "false");
    });
    btn.classList.add("active");
    btn.setAttribute("aria-selected", "true");
    filtroActual = btn.dataset.filter;
    indiceCarrusel = 0;
    renderProductos();
    actualizarEstadoBuscador();
  });
});

if (toggleAllBtn) {
  toggleAllBtn.addEventListener("click", () => {
    verTodas = !verTodas;
    renderProductos();
    if (productsGrid) productsGrid.scrollLeft = 0;
  });
}

if (prevSlideBtn) {
  prevSlideBtn.addEventListener("click", () => {
    const total = obtenerFiltrados().length;
    if (total > 0) {
      indiceCarrusel = (indiceCarrusel - 1 + total) % total;
      renderProductos();
    }
  });
}

if (nextSlideBtn) {
  nextSlideBtn.addEventListener("click", () => {
    const total = obtenerFiltrados().length;
    if (total > 0) {
      indiceCarrusel = (indiceCarrusel + 1) % total;
      renderProductos();
    }
  });
}

if (closeModalBtn) closeModalBtn.addEventListener("click", cerrarDetalle);
if (productModal) {
  productModal.addEventListener("click", (e) => {
    if (e.target === productModal) cerrarDetalle();
  });
}

if (openCartBtn) openCartBtn.addEventListener("click", abrirCarrito);
if (closeCartBtn) closeCartBtn.addEventListener("click", cerrarCarrito);
if (drawerOverlay) drawerOverlay.addEventListener("click", cerrarCarrito);

if (checkoutWhatsappBtn) {
  checkoutWhatsappBtn.addEventListener("click", () => {
    if (carrito.length === 0) return;
    const lineas = carrito.map(
      (item) => `• ${item.marca} - ${item.nombre} [${item.categoriaLabel}] (x${item.cantidad}) - ${formatoPrecio(item.precio * item.cantidad)}`
    );
    const total = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);
    const extraBs =
      tasaBcvActual > 0
        ? ` (Bs. ${(total * tasaBcvActual).toLocaleString("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} a tasa BCV)`
        : "";
    const mensaje = `Hola Cafiore, me gustaría pedir:\n\n${lineas.join("\n")}\n\nTotal estimado: ${formatoPrecio(total)}${extraBs}`;
    window.open(`https://wa.me/${WHATSAPP_TELEFONO}?text=${encodeURIComponent(mensaje)}`, "_blank", "noopener,noreferrer");
  });
}

// Cierre universal con tecla Escape
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  cerrarDetalle();
  cerrarCarrito();
  abrirBuscador(false);
  const adminModal = document.getElementById("adminModal");
  if (adminModal?.classList.contains("open")) {
    adminModal.classList.remove("open");
    adminModal.setAttribute("aria-hidden", "true");
  }
});

// Sincronizar layout al cambiar tamaño de pantalla (rotación móvil / ventana)
let resizeTimer = null;
let ultimoEsMovil = window.innerWidth <= 640;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    const ahoraMovil = window.innerWidth <= 640;
    if (ahoraMovil !== ultimoEsMovil) {
      ultimoEsMovil = ahoraMovil;
      renderProductos();
    }
  }, 180);
});

// Animaciones GSAP optimizadas + pausa automática fuera de vista
function actualizarPausaAnimaciones() {
  const pausar = document.hidden || !heroVisible;
  if (orbitalRingTween) (pausar ? orbitalRingTween.pause() : orbitalRingTween.play());
  if (cicloOrbitalTimer) (pausar ? cicloOrbitalTimer.pause() : cicloOrbitalTimer.play());
  if (marqueeTween) (document.hidden ? marqueeTween.pause() : marqueeTween.play());
}

document.addEventListener("visibilitychange", actualizarPausaAnimaciones);

if (heroSection && "IntersectionObserver" in window) {
  const heroObserver = new IntersectionObserver(
    (entries) => {
      heroVisible = entries[0]?.isIntersecting ?? true;
      actualizarPausaAnimaciones();
    },
    { threshold: 0.05 }
  );
  heroObserver.observe(heroSection);
}

// Video editorial: reproduce solo cuando está visible en pantalla
if (loopVideoEl) {
  loopVideoEl.addEventListener("error", () => {
    if (loopVideoEl.getAttribute("src") !== "IMG_4934.mp4") {
      loopVideoEl.setAttribute("src", "IMG_4934.mp4");
      loopVideoEl.load();
      return;
    }
    if (videoFallbackMsg) videoFallbackMsg.style.display = "flex";
  });

  loopVideoEl.addEventListener("loadedmetadata", () => {
    if (loopVideoEl.videoWidth === 0 || loopVideoEl.videoHeight === 0) {
      if (videoFallbackMsg) videoFallbackMsg.style.display = "flex";
    } else if (videoFallbackMsg) {
      videoFallbackMsg.style.display = "none";
    }
  });

  if ("IntersectionObserver" in window) {
    const videoObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting;
        if (visible) {
          loopVideoEl.play().catch(() => {});
        } else {
          loopVideoEl.pause();
        }
      },
      { threshold: 0.15 }
    );
    videoObserver.observe(loopVideoEl);
  } else {
    loopVideoEl.play().catch(() => {});
  }
}

function iniciarMarqueeTween() {
  if (typeof gsap === "undefined" || prefiereMovimientoReducido || !marqueeTrack || !marqueeViewport) return;
  const mitad = marqueeTrack.scrollWidth / 2;
  if (mitad <= 0) return;
  if (marqueeTween) marqueeTween.kill();
  marqueeTween = gsap.fromTo(marqueeTrack, { x: -mitad }, { x: 0, duration: 30, ease: "none", repeat: -1 });
  if (document.hidden) marqueeTween.pause();
}

function iniciarGSAP() {
  if (typeof gsap === "undefined" || prefiereMovimientoReducido) return;
  try {
    if (typeof ScrollTrigger !== "undefined") {
      gsap.registerPlugin(ScrollTrigger);
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(iniciarMarqueeTween);
    } else {
      iniciarMarqueeTween();
    }

    if (marqueeViewport) {
      marqueeViewport.addEventListener("mouseenter", () => marqueeTween?.pause());
      marqueeViewport.addEventListener("mouseleave", () => !document.hidden && marqueeTween?.play());
      marqueeViewport.addEventListener("touchstart", () => marqueeTween?.pause(), { passive: true });
      marqueeViewport.addEventListener("touchend", () => !document.hidden && marqueeTween?.play(), { passive: true });
    }

    orbitalRingTween = gsap.to(".hero-orbital-ring", {
      rotation: 360,
      duration: 34,
      ease: "none",
      repeat: -1
    });

    const heroIntro = gsap.timeline({ defaults: { ease: "power3.out" } });
    heroIntro
      .from(".next-drop-card", { y: -12, opacity: 0, duration: 0.55, clearProps: "all" })
      .from(".hero-top-row > div", { y: -12, opacity: 0, duration: 0.55, stagger: 0.08, clearProps: "all" }, "-=0.35")
      .from(".word-left", { x: -38, opacity: 0, duration: 0.75, clearProps: "opacity" }, "-=0.35")
      .from(".word-right", { x: 38, opacity: 0, duration: 0.75, clearProps: "opacity" }, "<")
      .from(".hero-orbit-stage", { scale: 0.9, opacity: 0, duration: 0.8, clearProps: "all" }, "-=0.55")
      .from(".hero-floating-tag", { scale: 0.85, opacity: 0, duration: 0.45, clearProps: "all" }, "-=0.35")
      .from(".hero-bottom-row > *", { y: 16, opacity: 0, duration: 0.55, stagger: 0.1, clearProps: "all" }, "-=0.4");

    if (typeof ScrollTrigger !== "undefined") {
      const desplazamientoTitulo = window.innerWidth <= 640 ? 4 : 12;
      const desplazamientoMarcaAgua = window.innerWidth <= 640 ? 12 : 30;

      gsap.to("#scrollProgress", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.2 }
      });

      gsap.to(".word-left", {
        xPercent: -desplazamientoTitulo,
        ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 0.7 }
      });

      gsap.to(".word-right", {
        xPercent: desplazamientoTitulo,
        ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 0.7 }
      });

      gsap.fromTo(
        ".hero-bag-showcase",
        { y: 14 },
        { y: -26, ease: "none", scrollTrigger: { trigger: ".hero", start: "top 80%", end: "bottom top", scrub: 0.6 } }
      );

      gsap.fromTo(
        ".piece-top-center",
        { y: 20 },
        { y: -20, ease: "none", scrollTrigger: { trigger: ".editorial-section", start: "top bottom", end: "bottom top", scrub: 0.7 } }
      );

      gsap.fromTo(
        ".piece-right-tall",
        { y: -14 },
        { y: 22, ease: "none", scrollTrigger: { trigger: ".editorial-section", start: "top bottom", end: "bottom top", scrub: 0.6 } }
      );

      gsap.fromTo(
        ".piece-center-overlap",
        { y: 28, scale: 0.97 },
        { y: -18, scale: 1.02, ease: "none", scrollTrigger: { trigger: ".editorial-section", start: "top bottom", end: "bottom top", scrub: 0.8 } }
      );

      gsap.fromTo(
        ".piece-bottom-accent",
        { y: 32 },
        { y: -22, ease: "none", scrollTrigger: { trigger: ".editorial-section", start: "top bottom", end: "bottom top", scrub: 0.9 } }
      );

      gsap.fromTo(
        ".editorial-watermark",
        { x: -12 },
        { x: desplazamientoMarcaAgua, ease: "none", scrollTrigger: { trigger: ".editorial-section", start: "top bottom", end: "bottom top", scrub: 0.6 } }
      );
    }
  } catch (err) {
    console.error(err);
  }
}

function sinAcentos(str) {
  return String(str ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

function normalizarProductoCatalogo(prod) {
  let marca = String(prod.marca ?? "").trim();
  const marcaNorm = sinAcentos(marca);
  const nombreNorm = sinAcentos(prod.nombre);

  if (marcaNorm === "anacli") {
    marca = "Anne Klein";
  }
  if (prod.id === "Iq4AaHo4KFJJoIsIQAQb" || nombreNorm === "expreso duo") {
    marca = "Nanette Lepore";
  }

  return {
    ...prod,
    marcaOriginalFirestore: prod.marca,
    marca
  };
}

let ultimaFirmaCatalogo = "";

function firmaDeCatalogo(lista) {
  return lista
    .map((p) => `${p.id}|${p.marca}|${p.nombre}|${p.precio}|${Boolean(p.soldOut)}|${(p.imagen || "").length}`)
    .join(";;");
}

function aplicarCatalogoEnPantalla(listaCruda, guardarEnCache = true) {
  const normalizados = listaCruda.map((item) => normalizarProductoCatalogo(item));
  const nuevaFirma = firmaDeCatalogo(normalizados);
  const yaEstabaPintadoIgual = firebaseInicializado && nuevaFirma === ultimaFirmaCatalogo;

  firebaseInicializado = true;
  productosFirebase = normalizados;
  productosCafiore = normalizados.length > 0 ? normalizados : [...PRODUCTOS_BASE];

  if (guardarEnCache) {
    guardarSnapshotCache({
      carteras: listaCruda,
      tasaBcv: tasaBcvActual
    });
  }

  if (yaEstabaPintadoIgual) {
    adminController?.refreshList();
    return;
  }

  ultimaFirmaCatalogo = nuevaFirma;
  renderMarqueeSuperior();
  iniciarMarqueeTween();
  renderFiltrosMarca();
  renderOrbitBags();
  iniciarCicloOrbital();
  actualizarCollageConCarteras();
  renderProductos();
  actualizarSugerenciasBuscador();
  sincronizarCarritoConCatalogo();
  actualizarEstadoBuscador();
  adminController?.refreshList();
}

function aplicarFalloCatalogo() {
  if (firebaseInicializado) return;
  firebaseInicializado = true;
  productosCafiore = [...PRODUCTOS_BASE];
  renderMarqueeSuperior();
  iniciarMarqueeTween();
  renderFiltrosMarca();
  renderOrbitBags();
  iniciarCicloOrbital();
  actualizarCollageConCarteras();
  renderProductos();
  actualizarSugerenciasBuscador();
  sincronizarCarritoConCatalogo();
}

// Cache Storage instantáneo para visitas repetidas (< 15 ms, sin límite de 5 MB de localStorage)
async function leerSnapshotCache() {
  if (!("caches" in window)) return null;
  try {
    const cache = await caches.open(CATALOG_CACHE_NAME);
    const res = await cache.match(CATALOG_CACHE_REQ);
    if (!res) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function guardarSnapshotCache(payload) {
  if (!("caches" in window)) return;
  try {
    const cache = await caches.open(CATALOG_CACHE_NAME);
    await cache.put(
      CATALOG_CACHE_REQ,
      new Response(JSON.stringify(payload), {
        headers: { "Content-Type": "application/json" }
      })
    );
  } catch {
    // Ignorar en modo incógnito estricto
  }
}

// Decodificador ligero de Firestore REST API (carga inmediata sin esperar 350 KB de SDK ni WebChannel)
function decodificarValorFirestore(val) {
  if (!val || typeof val !== "object") return undefined;
  if ("stringValue" in val) return val.stringValue;
  if ("doubleValue" in val) return Number(val.doubleValue);
  if ("integerValue" in val) return Number(val.integerValue);
  if ("booleanValue" in val) return Boolean(val.booleanValue);
  if ("timestampValue" in val) return val.timestampValue;
  if ("nullValue" in val) return null;
  if ("arrayValue" in val) return (val.arrayValue.values || []).map(decodificarValorFirestore);
  if ("mapValue" in val) return decodificarCamposFirestore(val.mapValue.fields || {});
  return undefined;
}

function decodificarCamposFirestore(fields = {}) {
  const out = {};
  for (const [k, v] of Object.entries(fields)) {
    out[k] = decodificarValorFirestore(v);
  }
  return out;
}

async function fetchJsonConReintento(url, timeoutMs = 6500) {
  for (let intento = 0; intento < 2; intento++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetch(url, { signal: ctrl.signal });
      clearTimeout(timer);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      clearTimeout(timer);
      if (intento === 1) throw err;
    }
  }
}

async function cargarCatalogoViaRapida() {
  // 1) Si existe caché local previa, pintar en < 15 ms
  const cachePrevio = await leerSnapshotCache();
  if (cachePrevio && Array.isArray(cachePrevio.carteras) && cachePrevio.carteras.length > 0) {
    if (Number(cachePrevio.tasaBcv) > 0) {
      tasaBcvActual = Number(cachePrevio.tasaBcv);
    }
    aplicarCatalogoEnPantalla(cachePrevio.carteras, false);
  }

  // 2) Consulta HTTP/2 directa a Firestore REST (evita bloqueos de WebChannel en la primera visita)
  const pCarteras = fetchJsonConReintento(`${FIRESTORE_REST_BASE}/carteras?pageSize=100`)
    .then((json) => {
      const docs = (json.documents || []).map((d) => ({
        id: d.name.split("/").pop(),
        esFirebase: true,
        ...decodificarCamposFirestore(d.fields || {})
      }));
      aplicarCatalogoEnPantalla(docs, true);
    })
    .catch(() => {
      // Si falla REST, el SDK en segundo plano o el fallback se encargan
    });

  const pBcv = fetchJsonConReintento(`${FIRESTORE_REST_BASE}/configuracion/tasaBcv`, 4500)
    .then((docJson) => {
      const campos = decodificarCamposFirestore(docJson.fields || {});
      const nuevaTasa = Number(campos.tasa) || 0;
      if (nuevaTasa !== tasaBcvActual) {
        tasaBcvActual = nuevaTasa;
        actualizarSoloPreciosEnDOM();
      }
    })
    .catch(() => {});

  const pVideo = fetchJsonConReintento(`${FIRESTORE_REST_BASE}/configuracion/videoPrincipal`, 4500)
    .then((docJson) => {
      const campos = decodificarCamposFirestore(docJson.fields || {});
      const nuevaUrl = sanitizarUrl(campos.url);
      const destino = nuevaUrl || "IMG_4934.mp4";
      if (loopVideoEl && loopVideoEl.getAttribute("src") !== destino) {
        loopVideoEl.setAttribute("src", destino);
        loopVideoEl.load();
      }
    })
    .catch(() => {});

  await Promise.allSettled([pCarteras, pBcv, pVideo]);
}

// 3) Sincronización en tiempo real en segundo plano (con caché IndexedDB + AutoDetectLongPolling)
let firebaseSdkPromise = null;

function iniciarFirebaseTiempoReal() {
  if (firebaseSdkPromise) return firebaseSdkPromise;
  firebaseSdkPromise = (async () => {
    const [{ initializeApp }, firestoreMod] = await Promise.all([
      import("https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js")
    ]);

    const {
      initializeFirestore,
      getFirestore,
      persistentLocalCache,
      persistentMultipleTabManager,
      collection,
      doc,
      onSnapshot
    } = firestoreMod;

    const app = initializeApp(firebaseConfig);
    let db;
    try {
      db = initializeFirestore(app, {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager()
        }),
        experimentalAutoDetectLongPolling: true
      });
    } catch {
      db = getFirestore(app);
    }

    const carterasColRef = collection(db, "carteras");
    const configVideoRef = doc(db, "configuracion", "videoPrincipal");
    const configBcvRef = doc(db, "configuracion", "tasaBcv");

    onSnapshot(
      carterasColRef,
      (snapshot) => {
        const docs = snapshot.docs.map((d) => ({
          id: d.id,
          esFirebase: true,
          ...d.data()
        }));
        aplicarCatalogoEnPantalla(docs, true);
      },
      (error) => {
        aplicarFalloCatalogo();
        console.warn("Catálogo local activo:", error.message);
      }
    );

    onSnapshot(
      configVideoRef,
      (docSnap) => {
        const nuevaUrl = docSnap.exists() ? sanitizarUrl(docSnap.data().url) : "";
        const destino = nuevaUrl || "IMG_4934.mp4";
        if (loopVideoEl && loopVideoEl.getAttribute("src") !== destino) {
          loopVideoEl.setAttribute("src", destino);
          loopVideoEl.load();
        }
      },
      () => {}
    );

    onSnapshot(
      configBcvRef,
      (docSnap) => {
        const nuevaTasa = docSnap.exists() ? Number(docSnap.data().tasa) || 0 : 0;
        tasaBcvActual = nuevaTasa;
        adminController?.syncBcvInput(tasaBcvActual);
        actualizarSoloPreciosEnDOM();
      },
      () => {}
    );

    return { app, db, carterasColRef, configVideoRef, configBcvRef };
  })();

  return firebaseSdkPromise;
}

// Panel Admin: carga bajo demanda tras 5 clics rápidos en el logo
let clicsLogo = 0;
let timerClicsLogo = null;

if (brandLogoBtn) {
  brandLogoBtn.addEventListener("click", async (e) => {
    clicsLogo += 1;
    clearTimeout(timerClicsLogo);
    if (clicsLogo >= 5) {
      e.preventDefault();
      clicsLogo = 0;
      try {
        if (!adminController) {
          const fb = await iniciarFirebaseTiempoReal();
          const { initAdmin } = await import("./admin.js?v=20261222g");
          adminController = initAdmin({
            ...fb,
            getProductosFirebase: () => productosFirebase,
            getTasaBcv: () => tasaBcvActual,
            escapeHtml,
            sanitizarUrl,
            formatoPrecio
          });
        }
        adminController.open();
      } catch (err) {
        console.error("No se pudo cargar el panel admin:", err);
      }
      return;
    }
    timerClicsLogo = setTimeout(() => {
      clicsLogo = 0;
    }, 1600);
  });
}

// Arranque inicial inmediato (sin esperar a gstatic.com)
renderMarqueeSuperior();
renderFiltrosMarca();
renderProductos();
actualizarCarritoUI();

cargarCatalogoViaRapida();

// Iniciar listener en tiempo real en segundo plano tras dejar prioridad de red a la carga inicial
setTimeout(() => {
  iniciarFirebaseTiempoReal().catch(() => {
    aplicarFalloCatalogo();
  });
}, 350);

if (document.readyState === "complete") {
  iniciarGSAP();
} else {
  window.addEventListener("load", iniciarGSAP, { once: true });
}
