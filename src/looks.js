
// ---------- WYGLĄD: skiny króla i motywy kolorystyczne ----------
// c: płaszcz [cień, ciemny, średni, jasny, fałda, pasek], f: kołnierz, k: zmiany kolorów głowy, hat: dodatek
const SKINS = [
  { id: "krol",   name: "Książę Podziemi",  cost: 0,   info: "Klasyczny" },
  { id: "mikolaj", name: "Świąteczny Król", cost: 0,   info: "Prezent na święta", c: ["#6b0f1a", "#a01a26", "#cf2a34", "#ee5a55", "#7a1220", "#f3f6fb"], f: ["#ffffff", "#cfd8e6"], k: { h: "#7a1220", H: "#b3202c", w: "#dfe6f2", W: "#ffffff", d: "#3a2320" }, hat: "santa" },
  { id: "zima",   name: "Król Zimy",        cost: 30,  info: "Korona z lodu", c: ["#1c3556", "#2c5a8a", "#4a8dc0", "#9ad4f2", "#1f3f66", "#e6f8ff"], f: ["#f4fbff", "#b5d4ea"], k: { y: "#7cc8ee", Y: "#e6faff", o: "#3a7aa8", r: "#ffffff", h: "#23446c", H: "#4878a8", e: "#c9f6ff" } },
  { id: "las",    name: "Strażnik Lasu",    cost: 40,  info: "Rogi jelenia", c: ["#1b3322", "#2c5634", "#47803f", "#84b457", "#1f3c27", "#a5803f"], f: ["#8a6a44", "#5d4529"], k: { h: "#22402a", H: "#3f6e3c", w: "#8a7350", W: "#b89a6c", e: "#d9ff8a" }, hat: "antler" },
  { id: "goblin", name: "Król Goblinów",    cost: 50,  info: "Uszy do nieba", c: ["#3a2718", "#5c3f26", "#7d5a36", "#a67e4e", "#3f2b1b", "#8b97ad"], f: ["#a8b4ca", "#6f7b92"], k: { h: "#33502a", H: "#4d7a37", d: "#5c9440", e: "#ffe14d", w: "#7fb34e", W: "#a3d05f" }, hat: "ears" },
  { id: "kosci",  name: "Kościany Król",    cost: 60,  info: "Sama czaszka", c: ["#23242e", "#3a3c4a", "#585b6c", "#858a9c", "#2a2c38", "#d8cfb8"], f: ["#d8cfb8", "#978e78"], k: { h: "#2a2c38", H: "#4a4d5e", d: "#e6ddc6", e: "#17101c", w: "#cfc5ab", W: "#5c5448" } },
  { id: "cien",   name: "Król Cienia",      cost: 75,  info: "Fioletowe oczy", c: ["#140e24", "#261a42", "#3f2c68", "#6b4ea0", "#1a1230", "#c9a2ff"], f: ["#5a4488", "#392a5c"], k: { y: "#8a63c9", Y: "#d9bcff", o: "#4a3278", r: "#ff5df0", h: "#1a1230", H: "#35255a", d: "#07040e", e: "#e7a6ff", w: "#3f2c68", W: "#6b4ea0" } },
  { id: "magma",  name: "Magmowy Król",     cost: 90,  info: "Płonąca korona", c: ["#1c0f10", "#341816", "#5c2418", "#b5421c", "#ff8a2c", "#ffd24a"], f: ["#5c2d26", "#341816"], k: { y: "#ff7a2c", Y: "#ffe27a", o: "#b5321c", h: "#24100f", H: "#4a1f1a", d: "#120707", e: "#ffc04a", w: "#b5321c", W: "#ff8a2c" }, hat: "flame" },
  { id: "zloto",  name: "Złoty Król",       cost: 150, info: "Dla bogaczy", c: ["#6b4614", "#a06c1e", "#d49a30", "#ffd96a", "#7c5218", "#fff6cf"], f: ["#fff6cf", "#d9b45a"], k: { h: "#7c5218", H: "#c08a2a", d: "#3a220c", e: "#ffffff", w: "#e8c060", W: "#fff0b0" } },
  { id: "pusty",  name: "Pusty Król",       cost: -1,  info: "Pokonaj Wszebora", c: ["#050409", "#0d0a16", "#181226", "#2c2242", "#030206", "#e6d4ff"], f: ["#b9a2e6", "#6b4ea0"], k: { y: "#b9a2e6", Y: "#ffffff", o: "#6b4ea0", r: "#e6d4ff", h: "#0a0812", H: "#1f1832", d: "#000000", e: "#ffffff", w: "#0d0a16", W: "#2c2242" }, hat: "void" }
];
const skinBy = id => (/^c\d+$/.test(id || "") && charSkin(+id.slice(1))) || SKINS.find(s => s.id === id) || SKINS[0];
const skinOwned = s => s.cost === 0 || (s.cost < 0 ? (state.ng || 0) > 0 || !!(state.skins || {})[s.id] : !!(state.skins || {})[s.id]);
function skinHat(g, kind, hx, hy, ph) {              // rysowane na głowie 14x17
  if (kind === "santa") { R(g, "#f7fafd", hx, hy + 4, 13, 3); R(g, "#cfd8e6", hx, hy + 6, 13, 1); for (let i = 0; i < 6; i++) R(g, i < 2 ? "#ee5a55" : "#cf2a34", hx + 1 - i * 0.2, hy + 3 - i, 11 - i * 1.5, 1); R(g, "#a01a26", hx - 1, hy - 1, 4, 3); R(g, "#a01a26", hx - 3, hy + 1, 3, 3); R(g, "#ffffff", hx - 5, hy + 3, 4, 4); R(g, "#cfd8e6", hx - 5, hy + 6, 3, 1); }
  if (kind === "antler") [-1, 1].forEach(o => { const x = hx + 6 + o * 6; line(g, "#b89a6c", x, hy + 5, x + o * 3, hy + 1, 1); line(g, "#b89a6c", x + o * 3, hy + 1, x + o * 2, hy - 1, 1); line(g, "#8a7350", x + o * 2, hy + 2, x + o * 5, hy + 2, 1); R(g, "#dcc594", x + o * 2, hy - 1); });
  if (kind === "ears") { for (let q = 0; q < 8; q++) { R(g, q < 3 ? "#7fb34e" : "#5c9440", hx - q * 0.8, hy + 7 - q * 0.5, 1, Math.max(1, 5 - q * 0.6)); R(g, "#5c9440", hx + 13 + q * 0.6, hy + 7 - q * 0.5, 1, Math.max(1, 4 - q * 0.6)); } R(g, "#a3d05f", hx + 10, hy + 11, 4, 2); R(g, "#fff3da", hx + 5, hy + 12, 1, 2); R(g, "#fff3da", hx + 9, hy + 12, 1, 2); }
  if (kind === "flame") for (let x = 0; x < 11; x++) { const h = 4 + Math.sin(x * 1.3 + ph * 2) * 1.6 + (x % 3 === 1 ? 2 : 0); for (let i = 0; i < h; i++) R(g, i < h * 0.4 ? "#ffe27a" : i < h * 0.75 ? "#ff8a2c" : "#d1401c", hx + 1.5 + x, hy + 4 - i); }
  if (kind === "void") [[1, 3], [6, 5], [11, 3]].forEach(([x, h]) => { for (let i = 0; i < h; i++) R(g, i > h - 2 ? "#ffffff" : "#b9a2e6", hx + x, hy + 1 - i + (h < 4 ? 1 : 0)); });
}
let KING = null;
function applySkin(id) { const k = skinBy(id); state.skin = k.id; KING = kingSet(k); SHEATH = (k.gear && k.gear.sheath) || null; tintCache = null; }
const skinPreview = s => pxURL("skin_" + gearKey(s), 32, 36, 3, g => { g.drawImage(kingSet(s, true).idle[0], 0, 4 - KT); });

// Motyw: kolor menu + filtr barw całej gry
const MOTIFS = [
  { id: "szmaragd", name: "Szmaragd", ac: "#8dffd0", mid: "#3f7a5e", dark: "#24382f" },
  { id: "karmazyn", name: "Karmazyn", ac: "#ff9aa4", mid: "#96404c", dark: "#3c2228", grade: ["color", "#c23a4a", 0.22] },
  { id: "ocean",    name: "Ocean",    ac: "#8fd8ff", mid: "#3a6f9c", dark: "#1f3040", grade: ["color", "#2f86d0", 0.24] },
  { id: "fiolet",   name: "Ametyst",  ac: "#d9b0ff", mid: "#7450a8", dark: "#302644", grade: ["color", "#8a4fd0", 0.24] },
  { id: "zloto",    name: "Bursztyn", ac: "#ffd98a", mid: "#96703a", dark: "#3c3020", grade: ["color", "#d09030", 0.26] },
  { id: "konsolka", name: "Stara Konsolka", ac: "#c4e070", mid: "#5c7a2c", dark: "#283818", grade: ["color", "#8aa83a", 1] },
  { id: "noir",     name: "Czarny Film", ac: "#eef2f4", mid: "#77828a", dark: "#2c3236", grade: ["saturation", "#808080", 1] }
];
const motif = () => MOTIFS.find(m => m.id === state.motif) || MOTIFS[0];
function applyMotif() {
  const m = motif(), s = document.documentElement.style, F = (n, u) => s.setProperty(n, `url(${u})`), k = m.id;
  s.setProperty("--ac", m.ac); s.setProperty("--ac2", mix(m.ac, "#ffffff", 0.75)); s.setProperty("--acMid", m.mid);
  const t = (c, a) => mix(c, m.mid, a);
  F("--fWin", frameURL("win" + k, t("#12181b", 0.06), t("#4a5a58", 0.35), t("#82988f", 0.35), t("#26302f", 0.2), m.ac)); F("--fBtn", frameURL("btn" + k, t("#1c2527", 0.12), t("#3c4a4a", 0.3), t("#6c817b", 0.3), t("#1f2828", 0.2)));
  F("--fHot", frameURL("hot" + k, m.dark, m.mid, m.ac, mix(m.mid, "#05070b", 0.4))); F("--fCard", frameURL("card" + k, t("#0e1315", 0.06), t("#2c3638", 0.25), t("#43504f", 0.3), t("#1a2122", 0.15))); F("--fGold", frameURL("gold", "#1d1a10", "#8d6a2a", "#ffe27a", "#5a3f14"));
}
function gradeView() { const m = motif().grade; if (!m) return; view.globalCompositeOperation = m[0]; view.globalAlpha = m[2]; view.fillStyle = m[1]; view.fillRect(0, 0, W, H); view.globalAlpha = 1; view.globalCompositeOperation = "source-over"; }

// Garderoba
let lookFrom = "startModal";
function openLook(from) { lookFrom = from; showModal("look"); }
window.openLookTop = () => openLook(activeModal === "look" ? lookFrom : null);
window.closeLook = () => showModal(lookFrom);
window.pickSkin = id => {
  const s = skinBy(id); if (!skinOwned(s)) { if (s.cost < 0 || state.coins < s.cost) return; state.coins -= s.cost; state.skins = Object.assign({}, state.skins, { [id]: true }); play("sword"); } else play("click");
  applySkin(id); saveGame(); updateUI();
};
window.pickMotif = id => { state.motif = id; applyMotif(); play("click"); saveGame(); renderDrawerModal("look"); };
function renderLook(box) {
  box.innerHTML = `
    <div class="modal-header"><h2>${icon("crown", 30)} Wygląd</h2><span class="purse">${price(state.coins, true)}</span><button class="stone-btn" onclick="closeLook()">✕ [ESC]</button></div>
    <div class="look"><div><canvas id="lookCanvas" width="72" height="84" aria-label="Podgląd króla"></canvas><h3>${skinBy(state.skin).name}</h3></div>
      <div class="look-r"><div class="tabs"><button class="stone-btn ${lookTab === "ready" ? "on" : ""}" onclick="lookSetTab('ready')">Gotowe postacie</button><button class="stone-btn ${lookTab === "own" ? "on" : ""}" onclick="lookSetTab('own')">Moje postacie</button></div>
      ${lookTab === "own" ? renderOwn() : `<div class="skins">${SKINS.map(s => { const own = skinOwned(s), on = skinBy(state.skin) === s, can = own || (s.cost > 0 && state.coins >= s.cost); return `<button class="skin ${on ? "equipped" : ""} ${own ? "" : "locked"}" onclick="pickSkin('${s.id}')" ${can ? "" : "disabled"} title="${s.name}">${pxImg(skinPreview(s), 64)}<b>${s.name}</b><small>${on ? "Założony" : own ? s.info : s.cost < 0 ? icon("lock", 14) + " " + s.info : price(s.cost, can)}</small></button>`; }).join("")}</div>`}</div></div>
    <h3 class="sect">Motyw kolorów: ${motif().name}</h3>
    <div class="motifs">${MOTIFS.map(m => `<button class="skin ${motif() === m ? "equipped" : ""}" onclick="pickMotif('${m.id}')"><span class="sw"><i style="background:${m.dark}"></i><i style="background:${m.mid}"></i><i style="background:${m.ac}"></i></span><small>${m.name}</small></button>`).join("")}</div>`;
  drawLook();
}
function drawLook() {
  const cv = document.getElementById("lookCanvas"); if (!cv) return; const g = cv.getContext("2d"), m = motif(); g.imageSmoothingEnabled = false;
  R(g, "#0a1014", 0, 0, 72, 84); g.globalAlpha = 0.5; g.globalCompositeOperation = "lighter"; g.drawImage(lightSprite(hexRGB(m.ac).join(",")), -14, 0, 100, 90); g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
  R(g, "#1c2427", 12, 70, 48, 14); R(g, m.mid, 12, 70, 48, 1); R(g, m.ac, 16, 73, 40, 1);
  const k = Math.floor(time / 170) % 4, f = k === 1 || k === 2 ? KING.run[(time >> 2) % 8] : k === 3 && time % 170 < 30 ? KING.atk[clamp((time % 170) / 10 | 0, 0, 2)] : KING.idle[[0,0,1,1,2,2,3,3,4,4,0,5][(time >> 3) % 12]]; const oy = 13 - KT * 2; g.drawImage(f, 4, oy, 64, 64 + KT * 2);
  if (lookTab === "own" && skinBy(state.skin).custom) { g.save(); g.translate(4, oy); g.scale(2, 2); sheathDraw(g, 19, 24 + KT, 0.3 + Math.sin(time * 0.04) * 0.04, 1, sheathStyle(), false); g.restore(); }      // pochwa tylko w podglądzie własnej postaci
}
