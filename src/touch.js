
// ============================================================
//  WERSJA MOBILNA: drążek, przyciski, pełny ekran, jakość
// ============================================================
const TOUCH = { id: null, bx: 0, by: 0, btn: new Map(), safe: 0, started: false };
const T_ALPHA = [["Ledwo widoczne", 0.14], ["Delikatne", 0.2], ["Wyraźne", 0.5]], T_SIZE = [["Małe", 0.85], ["Średnie", 1], ["Duże", 1.18]];
function touchLook() {
  const s = document.documentElement.style, S = state.settings; s.setProperty("--ta", T_ALPHA[S.tAlpha][1]); s.setProperty("--ts", T_SIZE[S.tSize][1]); document.body.classList.toggle("lefty", !!S.lefty);
  const t = (i, v) => { const e = document.getElementById(i); if (e) e.textContent = v; }; t("optAlpha", T_ALPHA[S.tAlpha][0]); t("optSize", T_SIZE[S.tSize][0]); t("optLefty", S.lefty ? "Po prawej" : "Po lewej"); t("optQ", ["Automatyczna", "Wysoka", "Średnia", "Niska", "Oszczędna"][S.q]);
}
// --- jakość: gdy telefon nie nadąża, po kolei wyłączamy najdroższe efekty ---
const QA = { tier: 0, work: 8, n: 0, skip: false };
const quality = () => state.settings.q ? state.settings.q - 1 : QA.tier;
function qualityTick(ms, gap = 0) { if (TOUCH.slowRead && gap < 120) ms = Math.max(ms, gap > 20 ? 13 : 6);                           // ms: ile naprawdę liczyła się klatka
  if (!MOBILE || state.settings.q || paused) return; QA.work += (Math.min(ms, 80) - QA.work) * 0.05; if (++QA.n < 45) return;
  if (QA.work > (QA.tier === 2 ? 15 : 11) && QA.tier < 3) { QA.tier++; QA.n = 0; QA.work = 8; }
}
// --- pełny ekran i dopasowanie obrazu do każdego telefonu ---
function fitScreen() {
  if (!MOBILE) return; document.documentElement.style.setProperty("--h", window.innerHeight + "px"); const w = window.innerWidth, h = window.innerHeight, up = h > w * 1.02; if (up && !TOUCH.up) { TOUCH.up = true; setTimeout(fitScreen, 600); return; } TOUCH.up = up; document.getElementById("rotate").hidden = !up; if (up) { touchClear(); if (!activeModal) showModal("pauseModal"); return; }
  TOUCH.safe = parseFloat(getComputedStyle(document.getElementById("touch")).getPropertyValue("padding-left")) * H / h || 0;
  const n = viewW(); if (n !== W) { W = n; buildView(); camX = clamp(camX, 0, Math.max(0, curL().length - W)); }
}
function goFull() {
  const e = document.documentElement, f = e.requestFullscreen || e.webkitRequestFullscreen; if (f && !document.fullscreenElement && !document.webkitFullscreenElement) try { const p = f.call(e, { navigationUI: "hide" }); if (p && p.then) p.then(() => screen.orientation && screen.orientation.lock ? screen.orientation.lock("landscape").catch(() => {}) : 0).catch(() => {}); } catch (x) {}
  if (navigator.wakeLock && !TOUCH.wake) { TOUCH.wake = true; navigator.wakeLock.request("screen").catch(() => { TOUCH.wake = false; }); }
}
// --- drążek i przyciski (obsługa wielu palców naraz) ---
function touchClear() { TOUCH.id = null; TOUCH.btn.clear(); keys.left = keys.right = keys.down = false; const k = document.getElementById("stick"); k.classList.remove("on"); k.style.transform = ""; document.getElementById("knob").style.transform = ""; document.querySelectorAll(".tb").forEach(b => b.classList.remove("on")); }
function stickMove(x, y) {
  const R0 = document.getElementById("stick").offsetWidth * 0.36; let dx = x - TOUCH.bx, dy = y - TOUCH.by; const d = Math.hypot(dx, dy);
  if (d > R0 * 1.7) { const k = (d - R0 * 1.7) / d; TOUCH.bx += dx * k; TOUCH.by += dy * k; dx = x - TOUCH.bx; dy = y - TOUCH.by; stickPlace(); }      // drążek podąża za kciukiem
  const q = Math.min(1, R0 / (Math.hypot(dx, dy) || 1)); document.getElementById("knob").style.transform = `translate(${dx * q}px,${dy * q}px)`;
  const z = R0 * 0.3; keys.left = dx < -z; keys.right = dx > z; keys.down = dy > R0 * 0.6 && dy > Math.abs(dx) * 0.8;
}
function stickPlace() { const s = document.getElementById("stick"), w = s.offsetWidth / 2; s.style.transform = `translate(${TOUCH.bx - s.offsetLeft - w}px,${TOUCH.by - s.offsetTop - w}px)`; }
function pressBtn(a) { if (a === "jump") triggerJump(); if (a === "dash") triggerDash(); if (a === "atk" && !interact()) triggerAttack(); }
// liczy się odległość od krawędzi narysowanego kółka, więc strefa dotyku ma jego kształt (plus mały zapas na kciuk)
function nearBtn(x, y, pad = 0.18) { let best = null, bd = 1e9; for (const b of document.querySelectorAll(".tb")) { const r = b.getBoundingClientRect(), d = Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2) - b.offsetWidth * (0.5 + pad); if (d < bd) { bd = d; best = b; } } return bd < 0 ? best : null; }
function touchSetup() {
  const L = document.getElementById("touch"), half = x => (x < window.innerWidth * 0.46) !== !!state.settings.lefty;
  const hold = (e, b) => { const old = TOUCH.btn.get(e.pointerId); if (old === b) return; if (old) old.classList.remove("on"); TOUCH.btn.set(e.pointerId, b); if (b) { b.classList.add("on"); pressBtn(b.dataset.a); } };
  L.addEventListener("pointerdown", e => { e.preventDefault(); audioStart(); if (paused) return; try { L.setPointerCapture(e.pointerId); } catch (x) {} const b = nearBtn(e.clientX, e.clientY); if (b) return hold(e, b); if (half(e.clientX) && TOUCH.id === null) { TOUCH.id = e.pointerId; TOUCH.bx = e.clientX; TOUCH.by = e.clientY; document.getElementById("stick").classList.add("on"); stickPlace(); stickMove(e.clientX, e.clientY); } });
  L.addEventListener("pointermove", e => { if (e.pointerId === TOUCH.id) stickMove(e.clientX, e.clientY); else if (TOUCH.btn.has(e.pointerId)) { const b = nearBtn(e.clientX, e.clientY, 0); if (b) hold(e, b); } });
  const up = e => { if (e.pointerId === TOUCH.id) { TOUCH.id = null; keys.left = keys.right = keys.down = false; const s = document.getElementById("stick"); s.classList.remove("on"); s.style.transform = ""; document.getElementById("knob").style.transform = ""; } const b = TOUCH.btn.get(e.pointerId); if (b) b.classList.remove("on"); TOUCH.btn.delete(e.pointerId); }; ["pointerup", "pointercancel", "lostpointercapture"].forEach(t => L.addEventListener(t, up));
  document.getElementById("tPause").onclick = () => showModal("pauseModal");
  const S = state.settings, cyc = (id, k, n, f) => document.getElementById(id).onclick = () => { S[k] = ((+S[k] || 0) + 1) % n; if (f) f(); touchLook(); saveGame(); }; cyc("optAlpha", "tAlpha", 3); cyc("optSize", "tSize", 3); cyc("optLefty", "lefty", 2); cyc("optQ", "q", 5, () => { QA.tier = 0; });
  [["pForge", "forge"], ["pSkills", "skills"], ["pInv", "inv"]].forEach(([i, m]) => document.getElementById(i).onclick = () => showModal(m)); document.getElementById("pLook").onclick = openLookTop; document.getElementById("pRestart").onclick = () => { initLevel(state.levelIdx); showModal(null); };
  ["gesturestart", "dblclick", "contextmenu"].forEach(t => document.addEventListener(t, e => e.preventDefault())); document.addEventListener("touchmove", e => { if (!e.target.closest || !e.target.closest(".modal-overlay")) e.preventDefault(); }, { passive: false }); document.addEventListener("touchend", audioStart);
  ["btnContinue", "btnNewGame", "btnResume", "btnMaps"].forEach(i => document.getElementById(i).addEventListener("click", goFull));
  // napisy o klawiszach znikają, bo na telefonie ich nie ma
  const strip = n => { const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); let t; while ((t = w.nextNode())) if (/\s?\[(Enter|Tab|ESC|T|M|F3)\]/.test(t.data)) t.data = t.data.replace(/\s?\[(Enter|Tab|ESC|T|M|F3)\]/g, ""); }; const wrap = document.getElementById("stage-wrap"); strip(wrap); new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(n => n.nodeType === 1 && strip(n)))).observe(wrap, { childList: true, subtree: true });
  document.addEventListener("visibilitychange", () => { TOUCH.wake = false; if (document.hidden) { touchClear(); if (!paused) showModal("pauseModal"); } });
  // w kreatorze: dwa palce przesuwają widok
  const P2 = new Map(); canvas.addEventListener("pointerdown", e => { if (activeModal !== "editorModal") return; P2.set(e.pointerId, e.clientX); if (P2.size === 2 && ED.drag) { Object.assign(ED.map, JSON.parse(ED.drag.before), { ghost: ED.map.ghost }); ED.drag = null; edBuild(); } }); window.addEventListener("pointermove", e => { if (!P2.has(e.pointerId)) return; if (P2.size >= 2) { const b = canvas.getBoundingClientRect(); camX = clamp(camX - (e.clientX - P2.get(e.pointerId)) / P2.size * H / b.height, 0, curL().length - W); ED.drag = null; } P2.set(e.pointerId, e.clientX); }); ["pointerup", "pointercancel"].forEach(t => window.addEventListener(t, e => P2.delete(e.pointerId)));
  let rt = 0; const fit = () => { clearTimeout(rt); rt = setTimeout(fitScreen, 120); }; window.addEventListener("resize", fit); window.addEventListener("orientationchange", fit); document.addEventListener("fullscreenchange", fit); if (window.visualViewport) visualViewport.addEventListener("resize", fit);
  // Niektóre przeglądarki wolno oddają piksele. Mierzymy to i w razie potrzeby zostawiamy światło karcie graficznej
  const q = performance.now(); for (let i = 0; i < 6; i++) { ctx.fillRect(i, 0, 9, 9); ctx.getImageData(0, 0, W, H); } TOUCH.slowRead = IOS || (performance.now() - q) / 6 > 5;
  touchLook(); fitScreen();
}
// wszystko ciężkie dzieje się na ekranie wczytywania, potem gra już nic dużego nie generuje
function preload(done) {
  const jobs = [], bar = document.getElementById("loadBar"); for (const t of Object.keys(THEMES)) { const l = []; for (let n = 0; n < 4; n++) jobs.push(() => l.push(bgLayer(t, n))); jobs.push(() => { bgCache[t] = { sky: bgSky(t), l, ceil: bgCeil(t) }; }); for (const f in FOE) jobs.push(() => foeSprites(f, t)); } let i = 0;
  const step = () => { const t = performance.now(); while (i < jobs.length && performance.now() - t < 24) jobs[i++](); bar.style.width = i / jobs.length * 100 + "%"; if (i < jobs.length) setTimeout(step, 0); else setTimeout(done, 0); }; setTimeout(step, 30);
}
let errN = 0;
function showError(e) { if (errN++ > 2) return; const d = document.createElement("div"); d.className = "errbox"; d.textContent = "Błąd gry, zrób zrzut ekranu: " + (e && e.message || e) + " " + String(e && e.stack || "").split("\n").slice(1, 3).join(" ").replace(/(content|file|https?):[^ )]*\//g, ""); document.getElementById("stage-wrap").append(d); setTimeout(() => d.remove(), 12000); }
