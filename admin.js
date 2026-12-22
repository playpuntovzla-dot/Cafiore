import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { addDoc, deleteDoc, doc, setDoc, updateDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

function renderizarCanvasHD(img, maxWidth, quality) {
  const scale = Math.min(1, maxWidth / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const { data, width, height } = imgData;
  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const esGrisEstudioClaro = r > 238 && g > 238 && b > 238 && Math.max(r, g, b) - Math.min(r, g, b) < 12;
      if (esGrisEstudioClaro) {
        data[i] = 255;
        data[i + 1] = 255;
        data[i + 2] = 255;
      } else {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);

  let targetCanvas = canvas;
  if (maxX > minX && maxY > minY) {
    const pad = Math.round(Math.max(width, height) * 0.02);
    const sx = Math.max(0, minX - pad);
    const sy = Math.max(0, minY - pad);
    const sw = Math.min(width - sx, maxX - minX + pad * 2);
    const sh = Math.min(height - sy, maxY - minY + pad * 2);
    const lado = Math.max(sw, sh);
    const out = document.createElement("canvas");
    out.width = lado;
    out.height = lado;
    const outCtx = out.getContext("2d");
    outCtx.imageSmoothingEnabled = true;
    outCtx.imageSmoothingQuality = "high";
    outCtx.fillStyle = "#ffffff";
    outCtx.fillRect(0, 0, lado, lado);
    outCtx.drawImage(canvas, sx, sy, sw, sh, Math.round((lado - sw) / 2), Math.round((lado - sh) / 2), sw, sh);
    targetCanvas = out;
  }

  const webpUrl = targetCanvas.toDataURL("image/webp", quality);
  if (webpUrl.startsWith("data:image/webp")) {
    return webpUrl;
  }
  return targetCanvas.toDataURL("image/jpeg", quality);
}

function optimizarImagenWebP(file, maxWidth = 1150, quality = 0.88) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        let resultado = renderizarCanvasHD(img, maxWidth, quality);
        // Salvaguarda para no exceder jamás el límite de 1 MB por documento de Firestore
        if (resultado.length > 550000) {
          resultado = renderizarCanvasHD(img, 960, 0.83);
        }
        resolve(resultado);
      };
      img.onerror = reject;
      img.src = ev.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function generarReglasFirestoreConUid(uid) {
  return `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    function esAdmin() {
      return request.auth != null
        && request.auth.uid == "${uid}";
    }

    match /carteras/{carteraId} {
      allow read: if true;
      allow write: if esAdmin();
    }

    match /configuracion/{docId} {
      allow read: if true;
      allow write: if esAdmin() && docId in ["videoPrincipal", "tasaBcv"];
    }

    match /{document=**} {
      allow read, write: if false;
    }
  }
}`;
}

function formatearErrorAdmin(prefix, err, user) {
  const msg = String(err?.message || err || "");
  if (err?.code === "permission-denied" || msg.toLowerCase().includes("insufficient permissions")) {
    const uidTxt = user?.uid ? ` (tu UID real es: ${user.uid})` : "";
    return `${prefix}: Permiso denegado en Firestore${uidTxt}. Usa el botón "Copiar reglas con mi UID" arriba, pégalas en Firebase Console → Firestore → Reglas y pulsa Publicar.`;
  }
  return `${prefix}: ${msg}`;
}

export function initAdmin({
  app,
  db,
  carterasColRef,
  configVideoRef,
  configBcvRef,
  getProductosFirebase,
  getTasaBcv,
  escapeHtml,
  sanitizarUrl,
  formatoPrecio
}) {
  const auth = getAuth(app);

  const adminModal = document.getElementById("adminModal");
  const closeAdminBtn = document.getElementById("closeAdminBtn");
  const adminLoginView = document.getElementById("adminLoginView");
  const adminDashboardView = document.getElementById("adminDashboardView");
  const adminLoginForm = document.getElementById("adminLoginForm");
  const adminLoginStatus = document.getElementById("adminLoginStatus");
  const adminActionStatus = document.getElementById("adminActionStatus");
  const adminLogoutBtn = document.getElementById("adminLogoutBtn");
  const newBagForm = document.getElementById("newBagForm");
  const saveBcvBtn = document.getElementById("saveBcvBtn");
  const uploadVideoBtn = document.getElementById("uploadVideoBtn");
  const adminProductsList = document.getElementById("adminProductsList");
  const tasaBcvInput = document.getElementById("tasaBcvInput");
  const adminUidBadge = document.getElementById("adminUidBadge");
  const copyRulesUidBtn = document.getElementById("copyRulesUidBtn");

  // Input oculto reutilizable para actualizar a HD la foto de cualquier cartera existente en 1 clic
  const replacePhotoInput = document.createElement("input");
  replacePhotoInput.type = "file";
  replacePhotoInput.accept = "image/*";
  replacePhotoInput.style.display = "none";
  document.body.appendChild(replacePhotoInput);
  let carteraIdReemplazoFoto = null;

  replacePhotoInput.addEventListener("change", async () => {
    const file = replacePhotoInput.files?.[0];
    const targetId = carteraIdReemplazoFoto;
    replacePhotoInput.value = "";
    carteraIdReemplazoFoto = null;
    if (!file || !targetId || !auth.currentUser) return;

    adminActionStatus.textContent = "Procesando nueva foto en calidad HD (1150px WebP)...";
    try {
      const nuevaImgHd = await optimizarImagenWebP(file, 1150, 0.88);
      await updateDoc(doc(db, "carteras", targetId), { imagen: nuevaImgHd });
      adminActionStatus.textContent = "¡Foto actualizada a calidad HD exitosamente!";
    } catch (err) {
      adminActionStatus.textContent = formatearErrorAdmin("No se pudo actualizar la foto", err, auth.currentUser);
    }
  });

  copyRulesUidBtn?.addEventListener("click", async () => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    try {
      await navigator.clipboard.writeText(generarReglasFirestoreConUid(uid));
      adminActionStatus.textContent = `¡Reglas copiadas con tu UID (${uid})! Pégalas en Firebase Console → Firestore → Reglas y pulsa Publicar.`;
    } catch {
      adminActionStatus.textContent = `Tu UID exacto es: ${uid} — cópialo dentro de esAdmin() en Firebase Console → Firestore → Reglas.`;
    }
  });

  function open() {
    if (!adminModal) return;
    adminModal.classList.add("open");
    adminModal.setAttribute("aria-hidden", "false");
    syncBcvInput(getTasaBcv());
    refreshList();
  }

  function close() {
    if (!adminModal) return;
    adminModal.classList.remove("open");
    adminModal.setAttribute("aria-hidden", "true");
  }

  function syncBcvInput(tasa) {
    if (tasaBcvInput && tasa > 0) {
      tasaBcvInput.value = String(tasa);
    }
  }

  function refreshList() {
    if (!adminProductsList) return;
    const lista = getProductosFirebase();
    if (lista.length === 0) {
      adminProductsList.innerHTML = `<p style="font-size:0.8rem;color:var(--muted);">Aún no has subido carteras propias (se están mostrando las de muestra).</p>`;
      return;
    }

    adminProductsList.innerHTML = lista
      .map((p) => {
        const agotada = Boolean(p.soldOut);
        const idEsc = escapeHtml(p.id);
        const imgEsc = escapeHtml(sanitizarUrl(p.imagen));
        return `
          <div class="admin-list-item">
            <img src="${imgEsc}" alt="${escapeHtml(p.nombre)}" loading="lazy" decoding="async" />
            <div class="admin-list-meta">
              <strong>${escapeHtml(p.marca)} · ${escapeHtml(p.nombre)} ${agotada ? "• SOLD OUT" : ""}</strong>
              <span>${escapeHtml(p.categoriaLabel || "")} — ${formatoPrecio(Number(p.precio))}</span>
            </div>
            <div class="admin-item-actions">
              <button
                type="button"
                class="admin-sold-btn"
                data-admin-action="replace-photo"
                data-id="${idEsc}"
              >Cambiar foto HD</button>
              <button
                type="button"
                class="admin-sold-btn ${agotada ? "active" : ""}"
                data-admin-action="toggle-sold"
                data-id="${idEsc}"
                data-sold="${agotada}"
              >${agotada ? "Disponible" : "Sold Out"}</button>
              <button
                type="button"
                class="admin-del-btn"
                data-admin-action="delete"
                data-id="${idEsc}"
              >Eliminar</button>
            </div>
          </div>
        `;
      })
      .join("");
  }

  closeAdminBtn?.addEventListener("click", close);
  adminModal?.addEventListener("click", (e) => {
    if (e.target === adminModal) close();
  });

  let migracionEjecutada = false;
  async function sincronizarCorreccionesFirestore() {
    if (migracionEjecutada || !auth.currentUser) return;
    migracionEjecutada = true;
    const lista = getProductosFirebase();
    for (const p of lista) {
      if (p.marcaOriginalFirestore && p.marcaOriginalFirestore !== p.marca) {
        try {
          await updateDoc(doc(db, "carteras", p.id), { marca: p.marca });
        } catch {
          // Si falla por permisos, el front ya muestra la marca corregida
        }
      }
    }
  }

  onAuthStateChanged(auth, (user) => {
    if (user) {
      adminLoginView.style.display = "none";
      adminDashboardView.style.display = "block";
      if (adminUidBadge) adminUidBadge.textContent = `UID: ${user.uid}`;
      refreshList();
      sincronizarCorreccionesFirestore();
    } else {
      adminLoginView.style.display = "block";
      adminDashboardView.style.display = "none";
      if (adminUidBadge) adminUidBadge.textContent = "";
    }
  });

  adminLoginForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    adminLoginStatus.textContent = "Verificando acceso...";
    try {
      const email = document.getElementById("adminEmail").value.trim();
      const pass = document.getElementById("adminPassword").value;
      await signInWithEmailAndPassword(auth, email, pass);
      adminLoginStatus.textContent = "";
    } catch {
      adminLoginStatus.textContent = "Error al iniciar sesión: verifica tu correo y contraseña en Firebase Auth.";
    }
  });

  adminLogoutBtn?.addEventListener("click", async () => {
    await signOut(auth);
  });

  newBagForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!auth.currentUser) return;
    const archivo = document.getElementById("bagFoto").files[0];
    const urlManual = document.getElementById("bagFotoUrl").value.trim();
    if (!archivo && !urlManual) {
      adminActionStatus.textContent = "Selecciona una foto de tu galería o pega un enlace de imagen.";
      return;
    }

    const btn = document.getElementById("publishBagBtn");
    btn.disabled = true;
    adminActionStatus.textContent = "Optimizando imagen a WebP y publicando cartera...";

    try {
      let urlImagen = urlManual;
      if (archivo) {
        urlImagen = await optimizarImagenWebP(archivo);
      }

      const cat = document.getElementById("bagCategoria").value;
      await addDoc(carterasColRef, {
        marca: document.getElementById("bagMarca").value,
        categoria: cat,
        categoriaLabel: cat === "shoulder-bags" ? "Shoulder Bags" : "Hand Bags",
        nombre: document.getElementById("bagNombre").value.trim().toUpperCase(),
        precio: parseFloat(document.getElementById("bagPrecio").value),
        color: document.getElementById("bagColor").value.trim(),
        descripcion: document.getElementById("bagDescripcion").value.trim(),
        imagen: urlImagen,
        soldOut: false,
        creadoEn: serverTimestamp()
      });

      newBagForm.reset();
      adminActionStatus.textContent = "¡Cartera publicada en vivo en tu tienda!";
    } catch (err) {
      adminActionStatus.textContent = formatearErrorAdmin("Error al publicar", err, auth.currentUser);
    } finally {
      btn.disabled = false;
    }
  });

  saveBcvBtn?.addEventListener("click", async () => {
    if (!auth.currentUser) return;
    const val = parseFloat(tasaBcvInput.value);
    saveBcvBtn.disabled = true;
    adminActionStatus.textContent = "Guardando tasa BCV...";
    try {
      await setDoc(configBcvRef, {
        tasa: !isNaN(val) && val > 0 ? val : 0,
        actualizadoEn: serverTimestamp()
      });
      adminActionStatus.textContent =
        !isNaN(val) && val > 0
          ? `¡Tasa BCV actualizada a Bs. ${val.toFixed(2)}!`
          : "Tasa BCV ocultada (ahora solo se muestra REF).";
    } catch (err) {
      adminActionStatus.textContent = formatearErrorAdmin("Error al guardar tasa BCV", err, auth.currentUser);
    } finally {
      saveBcvBtn.disabled = false;
    }
  });

  uploadVideoBtn?.addEventListener("click", async () => {
    if (!auth.currentUser) return;
    const videoUrlInput = document.getElementById("loopVideoUrl").value.trim();
    uploadVideoBtn.disabled = true;
    adminActionStatus.textContent = "Actualizando video en bucle...";
    try {
      await setDoc(configVideoRef, {
        url: videoUrlInput,
        actualizadoEn: serverTimestamp()
      });
      adminActionStatus.textContent = videoUrlInput
        ? "¡Video actualizado en vivo en tu página!"
        : "Video restablecido al archivo local IMG_4934.mp4.";
    } catch (err) {
      adminActionStatus.textContent = formatearErrorAdmin("Error al actualizar video", err, auth.currentUser);
    } finally {
      uploadVideoBtn.disabled = false;
    }
  });

  adminProductsList?.addEventListener("click", async (e) => {
    if (!auth.currentUser) return;
    const btn = e.target.closest("[data-admin-action]");
    if (!btn) return;
    const { adminAction, id, sold } = btn.dataset;

    if (adminAction === "replace-photo") {
      carteraIdReemplazoFoto = id;
      replacePhotoInput.click();
    } else if (adminAction === "delete") {
      try {
        await deleteDoc(doc(db, "carteras", id));
        adminActionStatus.textContent = "Cartera eliminada.";
      } catch (err) {
        adminActionStatus.textContent = formatearErrorAdmin("No se pudo eliminar", err, auth.currentUser);
      }
    } else if (adminAction === "toggle-sold") {
      const estadoActual = sold === "true";
      try {
        await updateDoc(doc(db, "carteras", id), { soldOut: !estadoActual });
        adminActionStatus.textContent = !estadoActual
          ? "Marcada como Sold Out."
          : "Marcada como disponible nuevamente.";
      } catch (err) {
        adminActionStatus.textContent = formatearErrorAdmin("No se pudo actualizar estado", err, auth.currentUser);
      }
    }
  });

  return { open, close, refreshList, syncBcvInput };
}
