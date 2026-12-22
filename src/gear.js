
// ---------- GARDEROBA: części ubioru z beczek i własne postacie ----------
// Każdy przedmiot ma dwa dowolne kolory: p (główny) i s (dodatkowy). Cienie liczone są z nich automatycznie.
const SLOTS = [
  { id: "hat",    name: "Czapka" },
  { id: "scarf",  name: "Szalik" },
  { id: "robe",   name: "Szata" },
  { id: "sheath", name: "Pochwa" }
];
const ITEMS = [
  { id: "h_wiz",    slot: "hat",    name: "Kapelusz Maga",     p: "#3a3a8c", s: "#ffd24a" },
  { id: "h_beanie", slot: "hat",    name: "Czapka z Pomponem", p: "#c0392b", s: "#f3f6fb" },
  { id: "h_tri",    slot: "hat",    name: "Trójgraniasty",     p: "#2a2230", s: "#e0a43a" },
  { id: "h_beret",  slot: "hat",    name: "Beret z Piórem",    p: "#6b2a4a", s: "#8dffd0" },
  { id: "s_short",  slot: "scarf",  name: "Krótki Szalik",     p: "#c95f2e", s: "#ffe9a0", free: true },
  { id: "s_long",   slot: "scarf",  name: "Długi Szal",        p: "#a01a26", s: "#ffd24a" },
  { id: "s_stripe", slot: "scarf",  name: "Szalik w Paski",    p: "#2f6f9c", s: "#f3f6fb" },
  { id: "r_plain",  slot: "robe",   name: "Prosta Szata",      p: "#4a5a3a", s: "#a5803f", free: true },
  { id: "r_royal",  slot: "robe",   name: "Szata Królewska",   p: "#5a1a6b", s: "#ffd24a" },
  { id: "r_rune",   slot: "robe",   name: "Szata Run",         p: "#1c2a44", s: "#8fd8ff" },
  { id: "q_leath",  slot: "sheath", name: "Skórzana Pochwa",   p: "#6b4527", s: "#c9d3e4" },
  { id: "q_orn",    slot: "sheath", name: "Zdobiona Pochwa",   p: "#1d2a3c", s: "#ffd24a" },
  { id: "q_bone",   slot: "sheath", name: "Kościana Pochwa",   p: "#d8cfb8", s: "#7a1220" }
];
const itemBy = id => ITEMS.find(i => i.id === id);
const itemOwned = i => i.free || !!(state.wardrobe || {})[i.id];
const GDK = "#06050c", gtone = (c, k) => k < 0 ? mix(c, GDK, -k) : mix(c, "#ffffff", k);       // jaśniejszy / ciemniejszy odcień koloru

// --- rysowanie na klatce 32x32 (wywoływane z kingFrame) ---
function robePal(r) { const p = r.p; return [gtone(p, -0.55), gtone(p, -0.3), p, gtone(p, 0.28), gtone(p, -0.42), r.s]; }
function gearRobe(g, G, o) {                          // dodatki na płaszczu po jego narysowaniu
  const r = G.robe; if (!r) return; const b = o.bob || 0, tr = o.trail || 0;
  if (r.id === "r_royal") { for (let i = 0; i < 12; i++) { const x = Math.round(15.5 + (o.lean || 0) * (1 - i / 12) - tr * 0.2 * i / 12); R(g, r.s, x, 17 + b + i, 1, 1); if (i % 4 === 2) R(g, gtone(r.s, 0.5), x, 17 + b + i, 1, 1); } }
  if (r.id === "r_rune") [[12, 21], [18, 20], [14, 25], [19, 24], [11, 18]].forEach(([x, y], k) => { R(g, r.s, x - Math.round(tr * (y - 16) / 24), y + b, 1, 2); if (k % 2) R(g, r.s, x - 1 - Math.round(tr * (y - 16) / 24), y + b, 3, 1); });
}
function gearHead(g, G, hx, hy, o) {                  // szalik i czapka: na głowie (14x17); kaptur tylko przebarwia włosy w kingFrame
  const ph = o.ph || 0, sc = G.scarf, h = G.hat;
  if (sc) { const p = sc.p, s = sc.s, st = sc.id === "s_stripe", L = sc.id === "s_long" ? 9 : sc.id === "s_stripe" ? 6 : 4, tr = o.trail || 0;
    for (let x = 0; x < 14; x++) { const c = st ? (x % 4 < 2 ? p : s) : x === 13 ? gtone(p, -0.35) : p; R(g, c, hx + x, hy + 14, 1, 2); R(g, gtone(c, 0.3), hx + x, hy + 14, 1, 1); }
    if (!st) R(g, s, hx + 1, hy + 15, 12, 1);
    for (let i = 0; i < L; i++) { const sw = Math.sin(ph + i * 0.6) * (0.6 + tr * 0.15) * i / L, x = hx + 1 - Math.round(tr * 0.7 * i / L * 2) - Math.round(sw), y = hy + 16 + Math.round(i * (1 - Math.min(0.7, tr * 0.08))); const c = st ? (i % 4 < 2 ? p : s) : i === L - 1 ? s : p; R(g, gtone(c, -0.2), x, y, 2, 1); R(g, c, x, y, 1, 1); }
    if (sc.id === "s_long") { const x = hx + 1 - Math.round(tr * 1.4), y = hy + 16 + L - 1; R(g, s, x - 1, y + 1, 1, 1); R(g, s, x + 1, y + 1, 1, 1); } }
  if (h) { const p = h.p, s = h.s;
    if (h.id === "h_wiz") { R(g, gtone(p, -0.35), hx - 2, hy + 4, 18, 2); R(g, gtone(p, 0.2), hx - 2, hy + 4, 18, 1); for (let i = 0; i < 11; i++) { const w = Math.max(1, Math.round(10 - i * 0.95)), x = hx + 7 - w / 2 - Math.round(Math.pow(i / 10, 2) * 4 + Math.sin(ph) * 0.5 * i / 10); R(g, p, x, hy + 3 - i, w, 1); R(g, gtone(p, 0.25), x, hy + 3 - i, 1, 1); } R(g, s, hx + 2, hy + 2, 10, 1); R(g, gtone(s, 0.5), hx + 7, hy - 2); R(g, s, hx + 6, hy - 2); R(g, s, hx + 7, hy - 3); R(g, s, hx + 8, hy - 2); R(g, s, hx + 7, hy - 1); }
    if (h.id === "h_beanie") { for (let y = 0; y < 5; y++) { const w = y === 0 ? 8 : y === 1 ? 11 : 13; R(g, y % 2 ? p : gtone(p, 0.15), hx + 7 - w / 2, hy + y, w, 1); R(g, gtone(p, -0.3), hx + 7 + w / 2 - 2, hy + y, 2, 1); } R(g, s, hx, hy + 4, 14, 2); R(g, gtone(s, -0.25), hx, hy + 5, 14, 1); blob(g, s, hx + 5, hy - 1, 2.4, 2.2); R(g, gtone(s, 0.5), hx + 4, hy - 2, 1, 1); }
    if (h.id === "h_tri") { R(g, p, hx - 1, hy + 2, 16, 3); R(g, gtone(p, 0.2), hx + 1, hy + 1, 12, 1); R(g, p, hx - 2, hy, 3, 3); R(g, p, hx + 13, hy, 3, 3); R(g, gtone(p, 0.25), hx + 3, hy - 1, 8, 2); R(g, s, hx - 2, hy + 4, 18, 1); R(g, s, hx - 2, hy, 1, 4); R(g, s, hx + 15, hy, 1, 4); R(g, gtone(s, 0.5), hx + 7, hy + 2, 1, 1); }
    if (h.id === "h_beret") { blob(g, p, hx + 6, hy + 3, 8, 2.6); R(g, gtone(p, 0.25), hx + 1, hy + 1, 9, 1); R(g, gtone(p, -0.35), hx - 1, hy + 4, 15, 1); R(g, gtone(p, -0.2), hx + 6, hy - 1, 1, 2); line(g, s, hx + 1, hy + 2, hx - 4 - Math.round(Math.sin(ph) * 0.6), hy - 4, 1); line(g, gtone(s, 0.45), hx, hy + 1, hx - 3, hy - 3, 1); R(g, s, hx - 3, hy - 1, 1, 1); } }
}
const gearHidesCrown = G => !!(G && G.hat);
const hoodPal = G => G && G.robe && G.robe.hood ? { h: gtone(G.robe.p, -0.4), H: G.robe.p } : null;      // kaptur zastępuje włosy: te same piksele, kolor szaty
// pochwa przy biodrze (gfx.js drawSheath): przedmiot zmienia jej kolory i zdobienia
let SHEATH = null;
function sheathStyle() { const q = SHEATH; return q ? { body: gtone(q.p, -0.45), mid: q.p, hi: gtone(q.p, 0.3), m1: q.s, m2: gtone(q.s, 0.45), kind: q.id } : { body: "#3a2418", mid: "#6b4527", hi: "#6b4527", m1: "#e0a43a", m2: "#ffe27a", kind: "" }; }

// ikonki przedmiotów 16x16 (lepiej widać je na telefonie niż same nazwy)
function gearIcon(g, id, p, s) {
  const d = gtone(p, -0.4), l = gtone(p, 0.3);
  if (!id) { line(g, "#6b7570", 4, 4, 11, 11, 2); line(g, "#6b7570", 11, 4, 4, 11, 2); return; }
  if (id === "h_wiz") { R(g, d, 1, 12, 14, 2); R(g, l, 1, 12, 14, 1); for (let i = 0; i < 10; i++) { const w = Math.max(1, 9 - i); R(g, p, 8 - w / 2 - (i > 6 ? i - 6 : 0), 11 - i, w, 1); } R(g, s, 4, 10, 8, 1); R(g, s, 7, 6, 1, 3); R(g, s, 6, 7, 3, 1); }
  if (id === "h_beanie") { blob(g, p, 8, 10, 6, 5); R(g, l, 4, 7, 4, 1); R(g, s, 2, 11, 12, 3); R(g, gtone(s, -0.25), 2, 13, 12, 1); blob(g, s, 8, 4, 2.5, 2.5); }
  if (id === "h_tri") { for (let x = 0; x < 16; x++) { const t = Math.abs(x - 7.5) / 7.5, top = Math.round(4 + (1 - t) * 3 - t * 2), bot = Math.round(12 - t * 2); R(g, x < 8 ? p : d, x, top, 1, bot - top); R(g, s, x, bot - 1, 1, 1); R(g, l, x, top, 1, 1); } blob(g, l, 8, 5, 3, 2); R(g, gtone(s, 0.5), 7, 9, 2, 1); }
  if (id === "h_beret") { blob(g, p, 8, 10, 7, 3); R(g, l, 3, 8, 8, 1); R(g, d, 1, 12, 14, 1); line(g, s, 4, 9, 1, 2, 1); line(g, gtone(s, 0.4), 3, 9, 0, 3, 1); }
  if (id[0] === "s") { const st = id === "s_stripe"; for (let x = 1; x < 15; x++) R(g, st && x % 4 < 2 ? s : p, x, 4, 1, 3); R(g, l, 1, 4, 14, 1); const L = id === "s_long" ? 10 : 7; for (let y = 0; y < L; y++) { R(g, st && y % 4 < 2 ? s : p, 4 - (y > 5 ? 1 : 0), 7 + y, 3, 1); R(g, st && y % 4 >= 2 ? s : p, 9 + (y > 5 ? 1 : 0), 7 + y * 0.7, 3, 1); } if (!st) { R(g, s, 4, 6 + L, 3, 1); R(g, s, 9, 6 + L * 0.7, 3, 1); } }
  if (id[0] === "r") { for (let y = 2; y < 16; y++) { const w = 3 + y * 0.35; R(g, y < 4 ? l : p, 8 - w, y, w * 2, 1); R(g, d, 8 + w - 2, y, 2, 1); } R(g, d, 1, 5, 2, 7); R(g, d, 13, 5, 2, 7); R(g, s, 3, 9, 10, 1); if (id === "r_royal") R(g, s, 7, 3, 2, 13); if (id === "r_rune") [[5, 12], [10, 6], [9, 13]].forEach(([x, y]) => R(g, s, x, y, 1, 2)); }
  if (id[0] === "q") { line(g, "#05060c", 3, 14, 13, 3, 4); line(g, d, 3, 13, 12, 3, 3); line(g, p, 4, 12, 12, 3, 2); line(g, "#7b5230", 12, 3, 15, 0, 2); R(g, s, 10, 3, 4, 2); R(g, s, 2, 12, 3, 3); if (id === "q_orn") { R(g, s, 6, 9, 2, 2); R(g, s, 8, 7, 2, 2); } if (id === "q_bone") [[5, 10], [7, 8], [9, 6]].forEach(([x, y]) => R(g, s, x, y, 2, 1)); }
}
const iconURL = (id, p, s) => pxURL("gi" + id + p + s, 16, 16, 3, g => { gearIcon(g, id, p, s); return finish(g.canvas, 14); });

// --- własne postacie ---
const charSkin = i => { const c = (state.chars || [])[i]; return c ? { id: "c" + i, name: c.name, info: "Własna postać", cost: 0, custom: true, gear: c.gear } : null; };
const gearKey = s => s.custom ? s.id + JSON.stringify(s.gear) : s.id;
let lookTab = "ready", editChar = 0;
function newChar() {
  state.chars = state.chars || []; if (state.chars.length >= 6) return; const gear = {};
  SLOTS.forEach(sl => { const it = ITEMS.find(i => i.slot === sl.id && itemOwned(i)); if (it && (sl.id === "robe" || sl.id === "scarf")) gear[sl.id] = { id: it.id, p: it.p, s: it.s, hood: sl.id === "robe" }; });
  state.chars.push({ name: "Postać " + (state.chars.length + 1), gear }); editChar = state.chars.length - 1; applySkin("c" + editChar); saveGame(); play("sword");
}
window.lookSetTab = t => { lookTab = t; if (t === "own" && !(state.chars || []).length) newChar(); play("click"); renderDrawerModal("look"); };
window.lookNew = () => { newChar(); renderDrawerModal("look"); };
window.lookEdit = i => { editChar = i; applySkin("c" + i); saveGame(); play("click"); renderDrawerModal("look"); };
window.lookDel = () => { const ch = state.chars; if (!ch[editChar]) return; ch.splice(editChar, 1); editChar = Math.max(0, editChar - 1); applySkin(ch.length ? "c" + editChar : "krol"); saveGame(); play("click"); renderDrawerModal("look"); };
window.lookName = v => { const c = state.chars[editChar]; if (!c) return; c.name = (v || "").trim().slice(0, 16) || c.name; saveGame(); };
window.lookItem = (slot, id) => { const c = state.chars[editChar]; if (!c) return; if (!id) delete c.gear[slot]; else { const it = itemBy(id), old = c.gear[slot]; c.gear[slot] = { id, p: old && old.id === id ? old.p : it.p, s: old && old.id === id ? old.s : it.s, hood: old ? !!old.hood : true }; } applySkin("c" + editChar); saveGame(); play("click"); renderDrawerModal("look"); };
window.lookColor = (slot, k, v, done) => { const c = state.chars[editChar], g = c && c.gear[slot]; if (!g) return; g[k] = v; applySkin("c" + editChar); if (done) { saveGame(); renderDrawerModal("look"); } };
window.lookHood = (v) => { const g = state.chars[editChar] && state.chars[editChar].gear.robe; if (!g) return; g.hood = v; applySkin("c" + editChar); saveGame(); play("click"); renderDrawerModal("look"); };
function renderOwn() {
  const ch = state.chars || [], c = ch[editChar], got = ITEMS.filter(itemOwned).length;
  const list = `<div class="skins">${ch.map((x, i) => { const s = charSkin(i), on = state.skin === s.id; return `<button class="skin ${on ? "equipped" : ""}" onclick="lookEdit(${i})" title="${x.name}">${pxImg(skinPreview(s), 64)}<b>${x.name}</b><small>${on ? "Założona" : "Edytuj"}</small></button>`; }).join("")}${ch.length < 6 ? `<button class="skin" onclick="lookNew()"><b style="font-size:26px;line-height:58px">+</b><b>Nowa postać</b><small>${ch.length}/6</small></button>` : ""}</div>`;
  if (!c) return list;
  const rows = SLOTS.map(sl => { const g = c.gear[sl.id], own = ITEMS.filter(i => i.slot === sl.id), it = g && itemBy(g.id);
    return `<div class="gear-row"><h4>${sl.name}</h4><div class="gear-items"><button class="chip ${g ? "" : "on"}" onclick="lookItem('${sl.id}','')">${pxImg(iconURL("", "", ""), 36, "brak")}<small>brak</small></button>${own.map(i => { const on = g && g.id === i.id; return itemOwned(i) ? `<button class="chip ${on ? "on" : ""}" onclick="lookItem('${sl.id}','${i.id}')" title="${i.name}">${pxImg(iconURL(i.id, on ? g.p : i.p, on ? g.s : i.s), 36, i.name)}<small>${i.name}</small></button>` : `<span class="chip locked" title="Do znalezienia w beczkach">${icon("lock", 22)}<small>???</small></span>`; }).join("")}</div>
      ${g ? `<div class="gear-col"><label>Główny <input type="color" value="${g.p}" oninput="lookColor('${sl.id}','p',this.value)" onchange="lookColor('${sl.id}','p',this.value,1)"></label><label>Dodatkowy <input type="color" value="${g.s}" oninput="lookColor('${sl.id}','s',this.value)" onchange="lookColor('${sl.id}','s',this.value,1)"></label>${sl.id === "robe" ? `<label class="hood"><input type="checkbox" ${g.hood ? "checked" : ""} onchange="lookHood(this.checked)"> z kapturem</label>` : ""}</div>` : ""}</div>`; }).join("");
  return list + `<div class="gear-head"><input class="gear-name" maxlength="16" value="${c.name.replace(/"/g, "&quot;")}" onchange="lookName(this.value)" aria-label="Nazwa postaci"><span>Zebrane części: ${got}/${ITEMS.length}.${got < ITEMS.length ? " Reszta czeka w beczkach!" : " Masz komplet!"}</span><button class="stone-btn" onclick="lookDel()">Usuń postać</button></div>${rows}`;
}
// beczka: najpierw nowe części ubioru, potem stare miecze, potem monety
function barrelGear(x, y) {
  const left = ITEMS.filter(i => !itemOwned(i)); if (custom || !left.length) return false;
  const it = left[(Math.random() * left.length) | 0]; state.wardrobe = Object.assign({}, state.wardrobe, { [it.id]: true });
  spawnParticles(x, y, it.p, 14, 2.6, { glow: 1, g: 0.02 }); spawnParticles(x, y, it.s, 10, 2.2, { glow: 1, g: 0.02 }); addShake(2); flash = Math.max(flash, 0.25);
  const spr = mkC(16, 16); gearIcon(spr.getContext("2d"), it.id, it.p, it.s); gearPops.push({ x, y, t: 0, it, spr: finish(spr, 14) });
  toast("Nowy strój: " + it.name + " (Wygląd)", it.s); saveGame(); return true;
}
// efekt łupu: część ubioru wyskakuje z beczki, świeci w promieniach, potem leci do króla
let gearPops = [];
function gearPopStep() {
  for (let i = gearPops.length - 1; i >= 0; i--) { const q = gearPops[i]; q.t++;
    if (q.t < 70 && q.t % 4 === 0) particles.push({ x: q.x + (Math.random() - 0.5) * 16, y: q.y - 30 + (Math.random() - 0.5) * 16, vx: 0, vy: -0.4, life: 22, color: Math.random() < 0.5 ? q.it.s : "#fff6cf", size: 1, g: 0, glow: 1 });
    if (q.t === 70) play("coin");
    if (q.t > 92) { spawnParticles(player.x + 6, player.y + 8, q.it.s, 12, 1.8, { glow: 1, g: 0 }); gearPops.splice(i, 1); } }
}
function drawGearPops() {
  for (const q of gearPops) { const t = q.t, e = t < 24 ? 1 - Math.pow(1 - t / 24, 3) : 1, k = t > 70 ? (t - 70) / 22 : 0;
    let x = q.x, y = q.y - 30 * e + Math.sin(t * 0.12) * (t > 24 ? 1.5 : 0); const sc = (t < 24 ? 0.4 + e * 0.9 + Math.sin(e * Math.PI) * 0.35 : 1.3) * (1 - k * 0.7);
    if (k) { x += (player.x + 6 - x) * k * k; y += (player.y + 8 - y) * k * k; }
    if (t < 74) { ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(t * 0.03); ctx.globalAlpha = 0.35 * Math.min(1, t / 10) * (1 - k); for (let r = 0; r < 8; r++) { ctx.rotate(Math.PI / 4); ctx.fillStyle = r % 2 ? q.it.s : "#fff6cf"; ctx.fillRect(4, -1, 12 + (r % 2 ? 0 : 5) + Math.sin(t * 0.2 + r) * 2, 2); } ctx.restore(); ctx.globalAlpha = 1; }
    const w = Math.round(16 * sc); ctx.drawImage(q.spr, Math.round(x - w / 2), Math.round(y - w / 2), w, w);
    light(x, y, 50 * (1 - k * 0.6), hexRGB(q.it.s).join(","), 0.9); }
}
