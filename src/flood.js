
// ---------- ZALANE JASKINIE ----------
// Odcinki między rozdziałami kampanii: zamknięte komory z litej skały, połączone tunelami pod wodą.
// rocks: skała lita z każdej strony (strop i ściany nad tunelami), pools: woda, w tunelu cały prześwit jest zalany.
const FLOODS = [
  { name: "Zatopiony Przedsionek", rooms: 4, tun: [56, 80], shafts: 0, fish: 0.25, urch: 0.3 },
  { name: "Ślepe Syfony", rooms: 5, tun: [76, 110], shafts: 0.5, fish: 0.5, urch: 0.6 },
  { name: "Komory Topielców", rooms: 6, tun: [90, 140], shafts: 0.7, fish: 0.8, urch: 0.8 },
  { name: "Czarne Źródło", rooms: 7, tun: [110, 190], shafts: 0.85, fish: 1, urch: 1 }
];
// kraina poza listą wyliczaną, żeby nie wydłużać ładowania i nie mieszać w kreatorze map
Object.defineProperty(THEMES, "flooded", { enumerable: false, value: { sky: ["#02090f", "#07303a", "#12606a"], far: "#0f3a44", mid: "#0a2730", near: "#06161d", haze: "90,215,220",
  st: ["#24393f", "#2c464c", "#1f3036", "#365459"], hi: "#6f9fa3", lo: "#0f1b20", deep: "#050c10",
  moss: ["#123f3c", "#1f6a5e", "#3fa68c", "#a9efcf"], glow: "#74f5e6", glowRGB: "105,240,225", flower: ["#ecfffb", "#74f5e6"],
  amb: [100, 120, 128], key: "255,220,165", edge: "#a4dcd8", tint: "rgba(20,130,150,0.13)", mote: "#c8fff4" } });
SKIN.flooded = SKIN.blue;
SONGS.flooded = { bpm: 62, root: 130.81, chords: [[0,3,7],[-2,2,5],[-4,0,3],[-5,-2,2]],
  lead: [12,_,_,_,_,_,19,_, 17,_,_,_,15,_,_,_, 14,_,_,_,_,_,10,_, 12,_,_,_,_,_,_,_, 15,_,_,_,22,_,_,_, 20,_,_,_,19,_,15,_, 17,_,_,_,14,_,_,_, 7,_,_,_,_,_,_,_] };      // powolna, falująca melodia

const FLOOR_Y = 256, AIR_MAX = 480, FLT = { air: AIR_MAX, leap: 0, swim: false, choke: 0, dark: 0 };
let rocks = [], pools = [], urchins = [], fish = [], vents = [], roofImg = [];
const FLOOD_AT = [1, 6, 10, 15], floodIdx = idx => FLOOD_AT.indexOf(idx);      // po których rozdziałach (przeprawy są po 2, 5, 8, 11, 14)
function startFlood(i) { lvlSeed = 1 + Math.floor(Math.random() * 99999); parkour = null; custom = null; flood = { i, name: "Zalane Jaskinie. " + FLOODS[i].name, theme: "flooded", rain: false, length: 3000, boss: false }; splats = []; dim = 0; initLevel(state.levelIdx); }
function floodDone() {
  const n = 10 + flood.i * 5; state.coins += n; state.levelIdx++; saveGame(); populateLevelSelect(); newRun(state.levelIdx); toast("Zalane jaskinie za tobą: +" + n + " monet", "#74f5e6");
}
const roofAt = x => { let b = 30; for (const k of rocks) if (x >= k.x && x < k.x + k.w && k.h > b) b = k.h; return b; };
const poolAt = x => { for (const p of pools) if (x >= p.x && x < p.x + p.w) return p; return null; };
const depthAt = (x, y) => { const p = poolAt(x); return p ? (p.tun ? 60 : y - p.y) : -99; };      // głębokość pod lustrem, ujemna nad wodą

function genFlood(r, lvl) {
  const F = FLOODS[flood.i]; let x = 0, sy = 158;
  rocks = []; pools = []; urchins = []; fish = []; vents = [];
  const rnd = (a, b) => Math.round(a + r() * (b - a)), rock = (x, w, b) => rocks.push({ x, w, h: b }), block = (x, w, y, o = {}) => platforms.push({ kind: "ground", x, y, w, h: H - y + 12, seed: r() * 9999 | 0, ...o });
  const roof = (x0, x1, lo, hi) => { for (let q = x0; q < x1;) { let w = rnd(44, 96); if (x1 - q - w < 30) w = x1 - q; rock(q, w, rnd(lo, hi)); q += w; } };
  const bed = (x0, w) => { block(x0, w, FLOOR_Y, { bed: true }); growPlants(x0 + 4, x0 + w - 4, FLOOR_Y, r() * 99); };
  const pool = (x0, w) => pools.push({ x: x0, w, y: sy });
  const ledge = (lx, w, y, loot) => { addSlab(lx, y, w, r, { ledge: true }); if (loot && r() < 0.45) chests.push({ x: lx + w / 2 - 9, y: y - 13, opened: false }); else for (let q = lx + 12; q < lx + w - 6; q += 15) addCoin(q, y - 11); };
  const swimmer = (x0, x1, y) => { if (x1 - x0 > 60 && r() < F.fish) fish.push({ x: rnd(x0 + 20, x1 - 20), y, by: y, x0: x0 + 10, x1: x1 - 10, dir: r() < 0.5 ? -1 : 1, hp: Math.round((1 + flood.i) * D().hp) || 1, flash: 0, ph: r() * 6, sp: 0.55 + flood.i * 0.12 }); };
  const bank = (w, first) => {                       // suchy brzeg: odpoczynek, wrogowie, skrzynie
    const y = sy - 20; block(x, w, y); growPlants(x + 4, x + w - 4, y, r() * 99); roof(x, x + w, 24, 40); props.push({ t: "lamp", x: x + (first ? 24 : w - 18), y });
    if (!first) { const t = pick(r, foePool(diff()).filter(q => q !== "bat")); if (w > 100) enemies.push(makeFoe(t, x + w * 0.6, y, x + 6, x + w - 6, r)); if (r() < 0.6) barrels.push({ x: x + 14 + r() * 20, y: y - 16, broken: false }); }
    x += w;
  };
  const tunnel = w => {                              // zalane przejście pod ścianą
    const b = FLOOR_Y - rnd(48, 54), long = w > 150; rock(x, w, b); pools.push({ x, w, y: b, tun: true }); bed(x, w);
    for (let q = x + 16; q < x + w - 8; q += 22) addCoin(q, b + 22);
    if (long) vents.push({ x: x + w * 0.5, y: FLOOR_Y, top: b });
    if (r() < F.urch) urchins.push({ x: x + w * (long ? 0.24 : 0.5), y: r() < 0.5 ? FLOOR_Y - 5 : b + 6, ph: r() * 6 }); if (long && r() < F.urch) urchins.push({ x: x + w * 0.78, y: r() < 0.5 ? FLOOR_Y - 5 : b + 6, ph: r() * 6 });
    x += w;
  };
  const wallW = () => rnd(F.tun[0], F.tun[1]);
  bank(190, true); player.y = player.safeY = sy - 44;
  for (let k = 0; k < F.rooms; k++) {
    // głęboki basen przed tunelem, z półką skalną przy ścianie
    let w = rnd(130, 180); pool(x, w); bed(x, w); roof(x, x + w, 26, 44); ledge(x + w - 58, 58, sy - rnd(54, 60), true); swimmer(x, x + w, sy + 58);
    if (r() < F.urch) urchins.push({ x: x + w * (0.3 + r() * 0.3), y: FLOOR_Y - 5, ph: r() * 6 });
    x += w; tunnel(wallW());
    if (r() < F.shafts) {                            // syfon: wąska komora powietrza między dwoma tunelami
      const s = rnd(80, 100), old = sy; sy = clamp(sy + pick(r, [-6, 0, 8]), 150, 168); pool(x, s); bed(x, s); rock(x, s, rnd(70, 96)); addCoin(x + s / 2, sy - 16);
      if (r() < 0.5) block(x + s / 2 - 11, 22, FLOOR_Y - 26, { sill: true }); x += s; tunnel(wallW()); sy = old;
    }
    sy = clamp(sy + pick(r, [-8, 0, 8]), 150, 168);
    // wynurzenie: basen i suchy brzeg nowej komory
    w = rnd(96, 140); pool(x, w); bed(x, w); roof(x, x + w, 26, 46); if (r() < 0.75) ledge(x, 54, sy - rnd(40, 50)); swimmer(x, x + w, sy + 50); x += w;
    if (k < F.rooms - 1) bank(rnd(120, 175));
  }
  // wyjście: schody w dół do suchej komory z bramą
  [sy - 20, sy + 10, sy + 38].forEach((y, i) => { block(x, 46, y); growPlants(x + 3, x + 43, y, r() * 99, true); rock(x, 46, 30 + i * 3); x += 46; });
  gateX = x + 190; lvl.length = gateX + 110; roof(x, lvl.length + 40, 28, 48);
  platforms.push({ kind: "ground", arena: true, x, y: GROUND_BASE, w: gateX + 170 - x, h: 58, seed: 7 }); growPlants(x + 3, gateX + 160, GROUND_BASE, 9);
  for (const p of pools) if (!p.tun) for (let q = p.x + 10; q < p.x + p.w - 6; q += 16 + r() * 26) addVine(q, roofAt(q) - 2, 8 + r() * 22, r() * 9);
  bubs = []; roofImg = []; for (let q = 0; q < lvl.length; q += 240) roofImg.push(bakeRoof(q, 240));
  Object.assign(FLT, { air: AIR_MAX, leap: 0, swim: false, choke: 0, dark: 0 }); player.swim = false;
}

// strop i ściany w jednym kawałku: obłe głazy, jasna krawędź, w głębi ciemność
function bakeRoof(x0, w) {
  const hh = 216, c = mkC(w, hh), g = c.getContext("2d"), im = g.createImageData(w, hh), D = im.data, st = THEMES.flooded.st.map(hexRGB), lo = hexRGB(THEMES.flooded.lo), hi = hexRGB(THEMES.flooded.hi), ed = hexRGB(THEMES.flooded.edge), ms = hexRGB(THEMES.flooded.moss[1]);
  const M = 14, near = rocks.filter(k => k.x < x0 + w + 40 && k.x + k.w > x0 - 40), bot = new Float32Array(w + M * 2 + 8);
  for (let i = 0; i < bot.length; i++) { const x = x0 - M - 4 + i; let b = 0; for (const k of near) if (x >= k.x && x < k.x + k.w && k.h > b) b = k.h; bot[i] = b ? b + (hash01(x >> 1) * 2 | 0) + (hash01((x >> 2) + 900) < 0.12 ? 3 : 0) : 0; }
  const sol = (i, y) => y < bot[clamp(i + M + 4 + (Math.sin(y * 0.33 + x0) * 1.3 | 0), 0, bot.length - 1)];
  const S = 15, cell = {}, seed = (a, b) => cell[a + "," + b] || (cell[a + "," + b] = [(a + hash01(a * 7.3 + b * 131)) * S, (b + hash01(a * 17.1 + b * 57 + 9)) * S * 0.8, hash01(a * 3.7 + b * 91 + 4) * 4 | 0]);
  for (let y = 0; y < hh; y++) for (let i = 0; i < w; i++) {
    if (!sol(i, y)) continue; const X = x0 + i, ca = Math.floor(X / S), cb = Math.floor(y / (S * 0.8)); let d1 = 1e9, d2 = 1e9, n = null;
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const p = seed(ca + a, cb + b), d = (p[0] - X) * (p[0] - X) + (p[1] - y) * (p[1] - y) * 1.5; if (d < d1) { d2 = d1; d1 = d; n = p; } else if (d < d2) d2 = d; }
    const gap = Math.sqrt(d2) - Math.sqrt(d1); let C = st[n[2]], k = 1;
    const e1 = !sol(i, y + 1) || !sol(i - 1, y) || !sol(i + 1, y), e4 = e1 || !sol(i, y + 4) || !sol(i - 4, y) || !sol(i + 4, y), e10 = e4 || !sol(i, y + 11) || !sol(i - 11, y) || !sol(i + 11, y), e14 = e10 || !sol(i, y + 24);
    if (gap < 1.4) C = lo; else if (y < n[1] - 3 && gap < 3.2) C = hi; k = e4 ? 1 : e10 ? 0.74 : e14 ? 0.5 : 0.3;
    if (e4 && !e1 && hash01(X * 1.7 + y * 31) < 0.28) C = ms; if (e1) { C = ed; k = 0.72; }
    const q = (y * w + i) * 4; D[q] = C[0] * k; D[q + 1] = C[1] * k; D[q + 2] = C[2] * k; D[q + 3] = 255;
  }
  g.putImageData(im, 0, 0); return c;
}

function rockFill(g, w, h, x0, y0) {                 // te same głazy na brzegach i dnie
  const im = g.createImageData(w, h), D = im.data, st = TH.st.map(hexRGB), lo = hexRGB(TH.lo), hi = hexRGB(TH.hi), S = 15, cell = {}, seed = (a, b) => cell[a + "," + b] || (cell[a + "," + b] = [(a + hash01(a * 7.3 + b * 131)) * S, (b + hash01(a * 17.1 + b * 57 + 9)) * S * 0.8, hash01(a * 3.7 + b * 91 + 4) * 4 | 0]);
  for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) {
    const X = x0 + i, Y = y0 + y, ca = Math.floor(X / S), cb = Math.floor(Y / (S * 0.8)); let d1 = 1e9, d2 = 1e9, n = null;
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const p = seed(ca + a, cb + b), d = (p[0] - X) * (p[0] - X) + (p[1] - Y) * (p[1] - Y) * 1.5; if (d < d1) { d2 = d1; d1 = d; n = p; } else if (d < d2) d2 = d; }
    const gap = Math.sqrt(d2) - Math.sqrt(d1), C = gap < 1.4 ? lo : Y < n[1] - 3 && gap < 3.2 ? hi : st[n[2]], q = (y * w + i) * 4; D[q] = C[0]; D[q + 1] = C[1]; D[q + 2] = C[2]; D[q + 3] = 255;
  }
  const c = mkC(w, h); c.getContext("2d").putImageData(im, 0, 0); g.drawImage(c, 0, 0);
}

// ---------- PŁYWANIE ----------
function rockX() { for (const k of rocks) if (player.x + 12 > k.x && player.x < k.x + k.w && player.y < k.h - 8) { if (player.x + 6 < k.x + k.w / 2) player.x = k.x - 12; else player.x = k.x + k.w; player.vx = 0; } }
function rockY() { for (const k of rocks) if (player.x + 11 > k.x && player.x + 1 < k.x + k.w && player.y < k.h) { player.y = k.h; if (player.vy < 0) player.vy = 0; } }
function swimJump() {
  if (!player.swim || player.jumpBuf <= 0) return; const up = depthAt(player.x + 6, player.y + 9) < 11; player.jumpBuf = 0; player.coyote = 0; player.onGround = false; player.jumpsLeft = state.skills.doubleJump ? 1 : 0; player.squashX = 0.8; player.squashY = 1.2;
  if (up) { player.vy = -5.5; FLT.leap = 14; splash(player.x + 6, 10); } else { player.vy = -3.1; bubble(player.x + 6, player.y + 20, 4); play("swim"); }
}
function swimStep() {                                // true: woda zastępuje zwykłe ciążenie
  if (FLT.leap > 0) FLT.leap--; if (!player.swim || FLT.leap > 0) return false;
  const d = depthAt(player.x + 6, player.y + 9); player.vy += keys.down ? 0.25 : d > 0 ? -Math.min(0.12, d * 0.03) : 0.12; player.vy *= 0.9; return true;
}
// bąbelki: osobna lista, bo falują, zwalniają pod skałą i pękają na powierzchni
let bubs = []; const BUB = [];
function bubSpr(r) {                                 // 0 kropka ... 4 duży bąbel z połyskiem
  if (BUB[r]) return BUB[r]; const n = [2, 3, 5, 7, 9][r], c = mkC(n, n), g = c.getContext("2d"), m = (n - 1) / 2;
  if (r === 0) { R(g, "rgba(200,255,250,0.75)", 0, 0, 2, 2); R(g, "#ffffff", 0, 0); }
  else for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const d = Math.hypot(x - m, y - m); if (d > m + 0.35) continue; const edge = d > m - 0.75; g.fillStyle = edge ? (x + y < n - 1 ? "rgba(214,255,252,0.95)" : "rgba(96,204,214,0.85)") : "rgba(140,235,235,0.16)"; g.fillRect(x, y, 1, 1); }
  if (r > 1) R(g, "#ffffff", Math.floor(m / 2) + (r > 2 ? 1 : 0), Math.floor(m / 2) + (r > 2 ? 1 : 0), r > 3 ? 2 : 1, 1); if (r > 2) R(g, "#ffffff", 2, 3, 1, 1);
  return BUB[r] = c;
}
function bub(x, y, r, vx = 0, vy = -0.3) { if (bubs.length < (MOBILE ? 70 : 110)) bubs.push({ x, y, r, vx, vy, ph: Math.random() * 7, life: 260, pop: 0 }); }
const bubble = (x, y, n, big = 0) => { for (let i = 0; i < n; i++) bub(x + (Math.random() - 0.5) * 10, y + (Math.random() - 0.5) * 8, Math.min(4, (Math.random() * 3 | 0) + (Math.random() < big ? 2 : 0)), (Math.random() - 0.5) * 0.8, -0.2 - Math.random() * 0.4); };
function bubStep() {
  for (let i = bubs.length - 1; i >= 0; i--) {
    const b = bubs[i]; if (b.pop > 0) { if (--b.pop === 0) bubs.splice(i, 1); continue; }
    const p = poolAt(b.x); b.vy = Math.max(-0.55 - b.r * 0.17, b.vy - 0.03); b.vx *= 0.95; b.y += b.vy; b.x += b.vx + Math.sin(ticks * 0.09 + b.ph) * (0.14 + b.r * 0.05);
    if (!p || --b.life <= 0) { bubs.splice(i, 1); continue; } const top = p.y + (p.tun ? 2 : 0) + b.r;
    if (b.y <= top) { b.y = top; if (p.tun) { b.vy = 0; b.life -= 3; b.vx += b.ph > 3.5 ? 0.02 : -0.02; if (b.life < 8) b.pop = 7; } else { b.pop = 7; if (b.r > 2) spawnParticles(b.x, p.y - 2, "#dffcff", 2, 1, { g: 0.1 }); } }      // pod skałą bąbel się ślizga, na powierzchni pęka
  }
}
function breathe() {                                 // co wydech seria bąbli z ust, między wydechami pojedyncze
  const f = player.facing, mx = player.x + 6 + f * 5, my = player.y + 10, low = FLT.air < 150, T = low ? 46 : 92, k = ticks % T, sp = Math.abs(player.vx) + Math.abs(player.vy);
  if (k < 20 && k % 4 === 0) bub(mx + Math.random() * 2 * f, my, k === 8 ? 3 : 1 + (Math.random() * 2 | 0), f * (0.5 + Math.random() * 0.4) + player.vx * 0.3, -0.05);
  else if (k > 20 && k % 24 === 0) bub(mx, my, Math.random() * 2 | 0, f * 0.2);
  if (player.dashTimer > 0) { if (ticks % 2 === 0) bub(player.x + 6 - f * 6, player.y + 6 + Math.random() * 16, 1 + (Math.random() * 2.4 | 0), -f * 0.3, 0); }
  else if (sp > 1.2 && ticks % 9 === 0) bub(player.x + 6 - f * 5, player.y + 14 + Math.random() * 9, Math.random() * 2 | 0, -f * 0.2, 0);      // smuga za płaszczem
}
function drawBubs() {
  for (const b of bubs) if (onScr(b.x)) { const x = Math.round(b.x), y = Math.round(b.y); if (b.pop > 0) { const d = 3 + b.r - (b.pop >> 1); ctx.fillStyle = "rgba(220,255,252,0.8)"; for (const [a, c] of [[-d, 0], [d, 0], [0, -d], [-d + 1, -d + 1], [d - 1, -d + 1]]) ctx.fillRect(x + a, y + c, 1, 1); } else { const s = bubSpr(b.r); ctx.drawImage(s, x - (s.width >> 1), y - (s.height >> 1)); } }
}
function splash(x, n) { const p = poolAt(x); if (!p || p.tun) return; for (let i = 0; i < n; i++) particles.push({ x: x + (Math.random() - 0.5) * 12, y: p.y - 1, vx: (Math.random() - 0.5) * 2.4, vy: -1 - Math.random() * 2, life: 18 + Math.random() * 12, color: Math.random() < 0.5 ? "#dffcff" : "#74d8e0", size: Math.random() < 0.4 ? 2 : 1, g: 0.16 }); p.wave = 1; p.wx = x; play("splash"); }
function floodStep() {
  bubStep(); const cx = player.x + 6, was = player.swim; player.swim = depthAt(cx, player.y + 13) > 0;
  if (player.swim !== was && Math.abs(player.vy) > 1.2 && FLT.leap === 0) { splash(cx, 14); if (player.swim) for (let i = 0; i < 12; i++) bub(cx + (Math.random() - 0.5) * 16, player.y + 12 + Math.random() * 14, Math.random() * 4 | 0, (Math.random() - 0.5) * 1.2, 0.8 + Math.random()); } if (player.swim) player.coyote = 0;
  for (const p of pools) if (p.wave) { p.wave *= 0.965; if (p.wave < 0.03) p.wave = 0; }
  let air = depthAt(cx, player.y + 5) <= 0; const vent = vents.find(v => Math.abs(v.x - cx) < 15 && player.y + 24 > v.top);
  if (!air) breathe();
  if (air || vent) { if (FLT.air < 60 && air) play("gasp"); FLT.air = Math.min(AIR_MAX, FLT.air + (air ? 14 : 5)); FLT.choke = 0; }
  else if (FLT.air > 0) { FLT.air--; if (FLT.air < 150 && FLT.air % 45 === 0) play("lowair"); }
  else if (++FLT.choke % 75 === 1) { bubble(cx, player.y + 8, 14, 0.5); if (damagePlayer(1, 1)) return; }
  { const k = clamp(1 - FLT.air / (AIR_MAX / 2), 0, 1); FLT.dark += (k - FLT.dark) * (k > FLT.dark ? 0.05 : 0.07); if (FLT.dark < 0.004) FLT.dark = 0; }      // od trzech bąbli w dół robi się coraz ciemniej
  for (const v of vents) if (ticks % 6 === 0 && onScr(v.x, 40)) bubble(v.x, v.y - 5, 1, 0.45);
  for (const u of urchins) if (Math.abs(u.x - cx) < 11 && Math.abs(u.y - player.y - 12) < 16 && damagePlayer(1, 1, u.x)) return;
  const reach = getReach(), box = player.atkTimer > 0 ? player.pogoMode ? { x: player.x - 6, y: player.y + 18, w: 24, h: 20 } : { x: player.facing > 0 ? player.x + 8 : player.x + 2 - reach, y: player.y - 3, w: reach + 2, h: 28 } : null;
  for (let i = fish.length - 1; i >= 0; i--) {
    const f = fish[i], dx = cx - f.x, dy = player.y + 12 - f.y, see = player.swim && Math.abs(dx) < 90 && cx > f.x0 - 10 && cx < f.x1 + 10; if (f.flash > 0) f.flash--;
    if (f.k) { f.x += f.k; f.k *= 0.86; if (Math.abs(f.k) < 0.2) f.k = 0; } else { if (see && Math.abs(dx) > 6) f.dir = Math.sign(dx); f.x += f.dir * f.sp * (see ? 1.5 : 1) * D().sp; }
    const top = (poolAt(f.x) || { y: 160 }).y + 14; f.y = clamp(f.y + (see ? clamp(dy, -0.5, 0.5) : (f.by + Math.sin(ticks * 0.04 + f.ph) * 6 - f.y) * 0.04), top, FLOOR_Y - 10);
    if (f.x < f.x0) { f.x = f.x0; f.dir = 1; } if (f.x > f.x1) { f.x = f.x1; f.dir = -1; }
    if (f.flash === 0 && ((box && rectHit(box, { x: f.x - 9, y: f.y - 6, w: 18, h: 12 })) || waves.some(w => Math.abs(w.x - f.x) < 14 && Math.abs(w.y + 6 - f.y) < 14))) {
      f.hp -= getCurrentSword().dmg + state.swordLevel - 1; f.flash = 12; f.k = player.facing * 3; hitStop = 3; spawnParticles(f.x, f.y, "#ff8a7a", 9, 2); play("hit");
      if (f.hp <= 0) { bubble(f.x, f.y, 10); soulOrbs.push({ x: f.x, y: f.y }); coinsList.push({ x: f.x, y: f.y - 4, vy: 0, collected: false }); play("kill"); fish.splice(i, 1); continue; } }
    if (f.flash === 0 && Math.abs(dx) < 13 && Math.abs(dy) < 16 && damagePlayer(1, 1, f.x)) return;
  }
}
Object.assign(SFX, {
  swim: () => { hiss(0.14, 0.16, 500, 220); tone("sine", 240, 420, 0.12, 0.1); }, splash: () => { hiss(0.28, 0.34, 1500, 380); tone("sine", 320, 90, 0.16, 0.14); },
  gasp: () => hiss(0.3, 0.28, 700, 2200), lowair: () => { tone("sine", 520, 300, 0.1, 0.16); tone("sine", 380, 220, 0.12, 0.14, 0.12); }
});

// ---------- RYSOWANIE WODY ----------
function drawRoof() { roofImg.forEach((c, i) => { if (i * 240 < camX + W + 8 && i * 240 + 240 > camX - 8) ctx.drawImage(c, i * 240, 0); }); }
function drawFish(f) {
  const s = f.dir, X = Math.round(f.x), Y = Math.round(f.y), t = Math.round(Math.sin(time * 0.25 + f.ph) * 2), A = f.flash > 6 ? ["#fff", "#fff", "#fff"] : ["#5a1c2c", "#b5404a", "#f08a6a"];
  blob(ctx, "#04070c", X, Y, 10, 7); for (let k = 0; k < 6; k++) R(ctx, "#04070c", X - s * (9 + k) - (s > 0 ? 0 : 1), Y - 1 - k + t * k / 5, 2, 3 + k * 2);
  for (let k = 0; k < 5; k++) R(ctx, A[1], X - s * (9 + k), Y - k + t * k / 5, 1, 1 + k * 2); blob(ctx, A[0], X, Y, 8, 5); blob(ctx, A[1], X, Y - 1, 8, 4); blob(ctx, A[2], X - s, Y - 2, 5, 1.6);
  R(ctx, A[0], X - 3, Y - 8, 6, 3); R(ctx, "#fff", X + s * 4 - 1, Y - 3, 3, 3); R(ctx, "#04070c", X + s * 5 - (s < 0 ? 1 : 0), Y - 2, 2, 2); R(ctx, "#04070c", X + s * 5 - 2, Y + 2, 5, 1); R(ctx, "#fff", X + s * 6 - 1, Y + 2, 1, 2); R(ctx, "#fff", X + s * 4 - 1, Y + 2, 1, 2);
  light(f.x, f.y, 26, "255,150,120", 0.5);
}
function drawFloodLife() {
  for (const v of vents) if (onScr(v.x, 30)) { blob(ctx, "#04070c", v.x, v.y - 1, 10, 4); blob(ctx, "#2c464c", v.x, v.y - 1, 8, 3); R(ctx, "#04070c", v.x - 4, v.y - 4, 8, 2); light(v.x, v.y - 20, 46, "190,255,245", 0.7); }
  for (const u of urchins) if (onScr(u.x)) { for (let k = 0; k < 12; k++) { const a = k * 0.524 + Math.sin(time * 0.03 + u.ph) * 0.08, l = 8 + (k % 2) * 2; line(ctx, "#04070c", u.x, u.y, u.x + Math.cos(a) * l, u.y + Math.sin(a) * l, 2); line(ctx, k % 2 ? "#e06ad0" : "#a03aa8", u.x, u.y, u.x + Math.cos(a) * (l - 1), u.y + Math.sin(a) * (l - 1), 1); } blob(ctx, "#2a0f38", u.x, u.y, 5, 5); blob(ctx, "#6a2a80", u.x - 1, u.y - 1, 3, 3); R(ctx, "#ffc4f4", u.x - 2, u.y - 3, 2, 1); light(u.x, u.y, 28, "235,120,230", 0.6); }
  for (const f of fish) if (onScr(f.x)) drawFish(f);
}
function drawDark() {                                // zaćmienie z braku powietrza: krąg widzenia zaciska się wokół króla
  const k = FLT.dark; if (!k) return; const x = Math.round(player.x + 6 - camX), y = Math.round(player.y + 8), beat = k > 0.6 ? Math.sin(time * 0.13) * 5 * k : 0, r = 34 + (1 - k) * 150 + beat, a = Math.min(0.94, k * 1.15), g = view.createRadialGradient(x, y, r * 0.55, x, y, r + 120 - k * 45);
  g.addColorStop(0, `rgba(1,5,10,${(k * k * 0.22).toFixed(3)})`); g.addColorStop(0.45, `rgba(1,5,10,${(a * 0.6).toFixed(3)})`); g.addColorStop(1, `rgba(1,5,10,${a.toFixed(3)})`); view.fillStyle = g; view.fillRect(0, 0, W, H);
}
function drawWater() {
  if (!FLT.g) { FLT.g = ctx.createLinearGradient(0, 150, 0, H); FLT.g.addColorStop(0, "rgba(24,140,158,0.30)"); FLT.g.addColorStop(0.5, "rgba(10,84,112,0.44)"); FLT.g.addColorStop(1, "rgba(4,34,60,0.62)"); }
  const L = Math.floor(camX) - 6, Q = L + W + 12;
  for (const p of pools) {
    const a = Math.max(p.x, L), b = Math.min(p.x + p.w, Q); if (a >= b) continue; ctx.fillStyle = FLT.g; ctx.fillRect(a, p.y, b - a, H - p.y); if (p.tun) continue;
    const e = Math.ceil(b), hq = quality() < 2;
    if (hq) { ctx.fillStyle = "rgba(160,250,240,0.055)"; for (let k = 0; k < p.w / 38; k++) { const q = p.x + 14 + k * 38 + Math.sin(time * 0.012 + k * 1.9) * 7; for (let y = 0; y < 78; y += 6) { const X = q - y * 0.35 - 4, w = 9 + y * 0.08; if (X > p.x && X + w < p.x + p.w) ctx.fillRect(X | 0, p.y + 3 + y, w | 0, 6); } } }      // smugi światła
    for (let x = Math.floor(a / 3) * 3; x < e; x += 3) {
      const X = Math.max(x, a), w = Math.min(3, e - X), y = p.y + Math.round(Math.sin(x * 0.07 + time * 0.05) * 1.1 + Math.sin(x * 0.19 - time * 0.034) * 0.6 + (p.wave ? Math.sin(Math.abs(x - p.wx) * 0.22 - time * 0.4) * 4 * p.wave * Math.max(0, 1 - Math.abs(x - p.wx) / 90) : 0));
      ctx.fillStyle = "rgba(210,255,250,0.85)"; ctx.fillRect(X, y - 1, w, 1); ctx.fillStyle = "rgba(90,215,220,0.5)"; ctx.fillRect(X, y, w, 2);
    }
    for (let x = p.x + 24; x < p.x + p.w; x += 56) light(x, p.y + 6, 62, "110,235,230", 0.55);
  }
  drawBubs();
  if (FLT.air < AIR_MAX && !paused) {                // zapas powietrza nad głową
    const u = FLT.air / AIR_MAX * 6, low = FLT.air < 150, y = Math.max(50, Math.round(player.y) - 18), x0 = Math.round(player.x + 6) - 25;
    R(ctx, "#04070c", x0 - 8, y - 6, 67, 13); R(ctx, "#04070c", x0 - 7, y - 7, 65, 15); R(ctx, low && time % 24 < 12 ? "#d8503f" : "#3f7f86", x0 - 7, y - 6, 65, 13); R(ctx, "#0a1a22", x0 - 6, y - 5, 63, 11);
    for (let i = 0; i < 6; i++) {                    // każdy bąbel maleje i pęka, gdy kończy się jego część powietrza
      const q = clamp(u - i, 0, 1), x = x0 + i * 10, Y = y, s = bubSpr(q > 0.66 ? 4 : q > 0.33 ? 3 : 2);
      if (q === 0) { R(ctx, "#24434d", x, y, 2, 2); continue; }
      blob(ctx, low ? "#a83c34" : "#2a8f9e", x + 0.5, Y, s.width >> 1, (s.width >> 1) - 0.5); ctx.drawImage(s, x - (s.width >> 1), Y - (s.height >> 1));
    }
  }
}
