
// ---------- POZIOMY TRUDNOŚCI ----------
const DIFFS = [
  { name: "Łatwy",    info: "+2 maski, spokojniejsi wrogowie",      add: -2, hp: 0.7,  sp: 0.85, foes: 0.6,  boss: 0.7,  pause: 1.45, mask: 2, hard: false, check: true,  c: "#8dffd0" },
  { name: "Normalny", info: "Tak, jak gra została zaplanowana",      add: 0,  hp: 1,    sp: 1,    foes: 1,    boss: 1,    pause: 1,    mask: 0, hard: false, check: true,  c: "#ffe27a" },
  { name: "Trudny",   info: "Mocne ciosy zabierają 2 maski",         add: 3,  hp: 1.3,  sp: 1.12, foes: 1.35, boss: 1.3,  pause: 0.8,  mask: 0, hard: true,  check: true,  c: "#ff9a5c" },
  { name: "Koszmar",  info: "2 maski za mocny cios, bez powrotu przed bossa", add: 6, hp: 1.6, sp: 1.25, foes: 1.7, boss: 1.6, pause: 0.62, mask: 0, hard: true, check: false, c: "#ff5d6e" }
];
const D = () => DIFFS[clamp(state.difficulty === undefined ? 1 : state.difficulty, 0, 3)];
const diff = () => Math.max(0, (custom ? (custom.map.pow - 1) * 3 : state.levelIdx + (state.ng || 0) * 8) + D().add);   // rośnie co rozdział
const maxMasks = () => (state.skills.extraMask ? 7 : 5) + D().mask;

// ---------- LOSOWOŚĆ I PARKOUR ----------
// Nowe wejście do rozdziału = nowe ziarno. Po śmierci i restarcie układ zostaje ten sam.
let lvlSeed = 1, parkour = null, flood = null, springs = [], runT = 0;
const curL = () => custom ? customLvl(custom.map) : parkour || flood || LEVELS[state.levelIdx];
function newRun(idx) { lvlSeed = 1 + Math.floor(Math.random() * 99999); parkour = null; custom = null; flood = null; splats = []; dim = 0; initLevel(idx); }
function startParkour(idx) {                         // przejście między krainami po co trzecim rozdziale
  const a = LEVELS[idx], b = LEVELS[idx + 1], N = { green: "Mchy", red: "Żar", blue: "Głębiny", void: "Pustka" };
  lvlSeed = 1 + Math.floor(Math.random() * 99999); parkour = { name: "Przeprawa. " + N[a.theme] + " → " + N[b.theme], theme: a.theme, theme2: b.theme, rain: false, length: 2300, boss: false, parkour: true }; splats = []; dim = 0; initLevel(idx);
}
const hasParkour = idx => idx % 3 === 2 && idx + 1 < LEVELS.length;
// Przejście między krainami to przesuwający się front: na lewo od środka przeprawy stara kraina, na prawo nowa.
// Tło przenika się miękką granicą (BIO_EDGE), a platformy i rośliny w pasie ±BIO_ZONE mieszają się losowo, coraz gęściej.
const BIO_ZONE = 220, BIO_EDGE = 150, smooth01 = t => (t = clamp(t, 0, 1), t * t * (3 - 2 * t));
const bioMid = () => parkour.length * 0.5, bioOn = () => !!parkour && parkour.theme !== parkour.theme2;
const hash01 = x => { const s = Math.sin(x * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };
const themeAt = x => !bioOn() ? THEMES[curL().theme] : THEMES[hash01(Math.round(x)) < smooth01((x - bioMid() + BIO_ZONE) / (2 * BIO_ZONE)) ? parkour.theme2 : parkour.theme];
const biomeEdge = () => bioOn() ? bioMid() - camX : 1e9;                    // położenie granicy na ekranie
const biomeMix = () => bioOn() ? smooth01((W / 2 - biomeEdge()) / (W * 0.9) + 0.5) : 0;      // ile ekranu zajmuje już nowa kraina (światło, barwa)
const themeName = () => parkour && biomeMix() > 0.5 ? parkour.theme2 : curL().theme;

function addSlab(x, y, w, r, o = {}) { const p = { kind: "slab", x, y, w, h: 14, seed: 3 + r() * 9999 | 0, ...o }; platforms.push(p); if (o.kind !== "crumble") growPlants(x + 2, x + w - 2, y, r() * 99, true); for (let vx = x + 6; vx < x + w - 4; vx += 8 + r() * 10) addVine(vx, y + 10, 8 + r() * 20, r() * 9); return p; }
const addCoin = (x, y) => coinsList.push({ x, y, vy: 0, collected: false });

function genLevel(r, lvl, idx) {
  let cx = 0, seg = 0, gy = GROUND_BASE, last = ""; const end = gateX - 150, d = diff(), vd = lvl.theme === "void";
  while (cx < end - 40) {
    const sx = cx; let w = seg === 0 ? 205 : 150 + Math.floor(r() * 150); if (sx + w > end - 40) { w = end - sx; }
    const inside = sx + w < end - 30, lower = gy > 244; if (!inside) gy = GROUND_BASE;
    platforms.push({ kind: "ground", x: sx, y: gy, w, h: H - gy + 12, seed: r() * 9999 | 0 }); growPlants(sx + 3, sx + w - 3, gy, r() * 99);
    const sawX = seg > 0 && inside && w > 190 && r() < 0.5 ? sx + w * (0.4 + r() * 0.2) : 0;
    if (sawX) saws.push({ x: sawX, bx: sawX, rx: d >= 4 && r() < 0.5 ? Math.min(w * 0.25, 20 + d * 3) : 0, sp: 0.018 + Math.min(0.02, d * 0.0012), y: gy - 8, r: 11, angle: 0 });
    if (seg > 0 && inside && r() < (vd ? 0.9 : 0.8)) {            // półka z monetami, w Pustce częściej wysoka z grzybem-trampoliną
      const high = r() < (vd ? 0.58 : 0.35), pw = 62 + Math.floor(r() * 46), px = sx + 20 + r() * Math.max(1, w - pw - 40), py = gy - (high ? 84 : 50) - Math.floor(r() * 4);
      addSlab(px, py, pw, r); for (let mx = px + 8; mx < px + pw - 6; mx += 16) addCoin(mx, py - 10);
      if (high) { const bx = px - 26 > sx + 10 ? px - 26 : px + pw + 14; if (bx < sx + w - 155 && Math.abs(bx - sawX) > 30) springs.push({ x: bx, y: gy, s: 0 }); }
    }
    if (r() < 0.7) props.push({ t: "col", x: sx + w * (0.25 + r() * 0.5), y: gy, seed: r() * 999 });
    if (r() < 0.3 && seg) props.push({ t: "lamp", x: sx + w * 0.85, y: gy }); if (seg === 0) props.push({ t: "lamp", x: 22, y: gy });
    if (inside && seg > 0) {
      if (r() < 0.42 || seg === 1) barrels.push({ x: sx + w - 34 - r() * 16, y: gy - 16, broken: false });
      if (r() < 0.36 || seg === 2) chests.push({ x: sx + w * (0.14 + r() * 0.12), y: gy - 13, opened: false });
      const pool = foePool(d), n = Math.max(r() < 0.75 ? 1 : 0, Math.round((1 + (r() < Math.min(0.55, (d - 1) * 0.07) ? 1 : 0) + (d > 9 && r() < 0.18 ? 1 : 0)) * D().foes + (r() - 0.5) * 0.4));
      for (let k = 0; k < Math.min(4, n); k++) enemies.push(makeFoe(pick(r, pool), sx + w * (0.72 - k * 0.2), gy, sx + 8, sx + w - 8, r));
    }
    // przejście dalej: losowe, ale nigdy dwa takie same pod rząd
    if (inside) {
      let t = seg === 0 ? "stone" : pick(r, (vd ? ["stone", "rope", "lift", "gap", "mushGap", "step"] : ["stone", "rope", "lift", "gap", "gap", "step"]).filter(q => q !== last)); let gap = { stone: 92, rope: 110 + Math.floor(r() * 4) * 8, lift: 96, gap: 24 + Math.floor(r() * 26), mushGap: 108, step: 22 }[t], ny = gy;
      if (t === "gap" || t === "step" || t === "lift" || t === "mushGap") ny = clamp(gy + pick(r, [-28, -14, 0, 14, 28]), 210, 252);
      if (sx + w + gap > end - 20) { gap = 0; ny = GROUND_BASE; t = ""; }
      if (t === "stone") { const b = { kind: "stone", x: sx + w - 2, y: gy, w: gap + 4, h: 8, seed: r() * 999 | 0 }; platforms.push(b); bridges.push(b); }
      if (t === "rope") { const b = { kind: "rope", x: sx + w - 2, y: gy, w: gap + 4, h: 4, sag: 12, dip: 0, dipX: 0 }; platforms.push(b); bridges.push(b); for (let k = 1; k < 6; k++) { const mx = b.x + b.w * k / 6; addCoin(mx, surf(b, mx) - 13 - Math.sin(k / 6 * Math.PI) * 18); } }
      if (t === "lift") { const ly = gy - 6; movingPlatforms.push({ kind: "lift", w: 50, h: 11, seed: r() * 999 | 0, startX: sx + w + 23, startY: ly, x: 0, y: ly, rangeX: 30, rangeY: r() < 0.5 ? 6 : 18, speed: 0.025 + Math.min(0.02, d * 0.0015), phase: r() * 6 }); }
      if (t === "mushGap") { const mx = sx + w + 36, my = Math.max(gy, ny) - 4; addSlab(mx, my, 36, r); springs.push({ x: mx + 18, y: my, s: 0 }); for (let k = 0; k < 3; k++) addCoin(mx + 18 + (k - 1) * 18, my - 52 - (k === 1 ? 14 : 0)); }
      last = t; cx = sx + w + gap; gy = ny;
    } else cx = sx + w;
    seg++;
  }
  platforms.push({ kind: "ground", arena: true, x: cx, y: GROUND_BASE, w: gateX + 170 - cx, h: 58, seed: 999 + idx }); growPlants(cx + 3, gateX + 160, GROUND_BASE, 77 + r() * 9);
}

// Tor przeszkód: skoki, kruszące się półki, windy, grzyby-trampoliny i piły do odbijania (pogo)
function genParkour(r, lvl, idx) {
  const hard = Math.min(1, idx / 12), end = gateX - 130, hasV = lvl.theme === "void" || lvl.theme2 === "void"; let x = 190, y = 200, last = ""; TH = themeAt(0);
  platforms.push({ kind: "ground", x: 0, y: GROUND_BASE, w: 190, h: 58, seed: lvlSeed % 999, safe: true }); growPlants(3, 187, GROUND_BASE, 5); y = GROUND_BASE;
  const ny = (dy, lo = 112, hi = 212) => y = clamp(y + dy, lo, hi), J = () => 34 + Math.floor(r() * (12 + hard * 8));
  while (x < end - 330) {
    const t = pick(r, (hasV ? ["hop", "crumble", "lift", "spring", "pogo", "mush", "mush"] : ["hop", "crumble", "lift", "spring", "pogo"]).filter(q => q !== last)); last = t;
    if (t === "hop") for (let k = 0; k < 3 + (r() < 0.5 ? 1 : 0); k++) { x += J() + 4; ny(pick(r, [-24, -18, -10, 10, 20, 28])); const w = 36 + r() * 14 | 0; addSlab(x, y, w, r); if (k % 2) addCoin(x + w / 2, y - 12); if (hard > 0.3 && k === 1 && r() < 0.5) saws.push({ x: x + w + 20, bx: x + w + 20, rx: 0, sp: 0, y: y + 34, r: 11, angle: 0, hang: true }); x += w; }
    if (t === "crumble") for (let k = 0; k < 4; k++) { x += J(); ny(pick(r, [-16, -8, 0, 8, 16])); addSlab(x, y, 36, r, { kind: "crumble", cr: 0 }); addCoin(x + 18, y - 12); x += 36; }
    if (t === "lift") { const v = r() < 0.5; ny(0, 140, 200); movingPlatforms.push({ kind: "lift", w: 50, h: 11, seed: r() * 999 | 0, startX: x + (v ? 48 : 60), startY: y - 6, x: 0, y, rangeX: v ? 6 : 38, rangeY: v ? 34 : 4, speed: 0.024 + hard * 0.008, phase: r() * 6 }); addCoin(x + 87, y - 50); addCoin(x + 75, y - 44); addCoin(x + 99, y - 44); x += 150; }
    if (t === "spring") { x += 34; ny(30, 186, 212); addSlab(x, y, 52, r); springs.push({ x: x + 34, y, s: 0 }); for (let k = 0; k < 4; k++) addCoin(x + 44 + k * 9, y - 46 - k * 14); x += 52 + 30; y = Math.max(112, y - 78); addSlab(x, y, 48, r); x += 48; }
    if (t === "mush") { const cnt = 2 + (hard > 0.35 ? 1 : 0); for (let k = 0; k < cnt; k++) { x += k ? 42 : 32; ny(k % 2 ? -18 : 22, 168, 214); addSlab(x, y, 36, r); springs.push({ x: x + 18, y, s: 0 }); addCoin(x + 36, y - 58); addCoin(x + 52, y - 68); x += 36; } x += 38; y = clamp(y - 54, 118, 176); addSlab(x, y, 48, r); x += 48; }
    if (t === "pogo") { ny(0, 150, 190); for (let k = 0; k < (hard > 0.5 ? 2 : 1); k++) { saws.push({ x: x + 62, bx: x + 62, rx: 0, sp: 0, y: y + 10, r: 11, angle: 0, hang: true }); addCoin(x + 62, y - 44); addCoin(x + 78, y - 38); x += 66; } x += 56; }
    x += t === "lift" || t === "pogo" ? 0 : J(); ny(pick(r, [-10, 0, 14])); addSlab(x, y, 84, r, { safe: true }); props.push({ t: "lamp", x: x + 66, y }); x += 84;      // bezpieczna półka: punkt powrotu
  }
  while (x < end - 60) { x += 44; y = clamp(y + 18, 112, GROUND_BASE); addSlab(x, y, 52, r, { safe: true }); x += 52; }
  const gx = x + 40; gateX = Math.max(gateX, gx + 110); lvl.length = gateX + 110;
  platforms.push({ kind: "ground", arena: true, x: gx, y: GROUND_BASE, w: gateX + 170 - gx, h: 58, seed: 7, safe: true }); growPlants(gx + 3, gateX + 160, GROUND_BASE, 9);
}

function initLevel(idx) {
  state.levelIdx = idx; const lvl = curL(), r = rng(idx * 101 + lvlSeed * 7 + (parkour ? 5000 : 0));
  TH = THEMES[lvl.theme]; getBG(lvl.theme); if (lvl.theme2) getBG(lvl.theme2);
  gateX = (parkour ? 2300 : lvl.length) - 110; spawners = [];
  Object.assign(player, { x: 55, y: GROUND_BASE - 24, vx: 0, vy: 0, invuln: 0, dashTimer: 0, atkTimer: 0, combo: 0, afterimages: [], safeX: 55, safeY: GROUND_BASE - 24, facing: 1, slow: 0, lock: 0, wall: 0, saved: false, drawn: 0, ground: null });
  player.maxHp = maxMasks(); player.hp = player.maxHp;
  platforms = []; movingPlatforms = []; bridges = []; saws = []; enemies = []; barrels = []; chests = []; springs = [];
  coinsList = []; soulOrbs = []; waves = []; particles = []; plants = []; vines = []; props = []; shots = []; hazards = []; loot = []; gearPops = [];
  boss = null; wantGate = false; camX = 0; camLook = 32; titleT = 190; fade = 1; runT = 0;
  (custom ? genCustom : flood ? genFlood : parkour ? genParkour : genLevel)(r, lvl, idx);
  if (isCamp()) props.push({ t: "col", x: gateX - 120, y: GROUND_BASE, seed: idx + 500 }, { t: "col", x: gateX + 62, y: GROUND_BASE, seed: idx + 600 }); props.push({ t: "lamp", x: gateX - 26, y: GROUND_BASE });
  const joins = (a, q) => q !== a && (q.kind === "stone" || (q.kind === "ground" && q.y === a.y)) && q.y === a.y;
  for (const p of platforms) if (p.kind === "ground") { p.joinL = p.x === 0 || platforms.some(q => joins(p, q) && Math.abs(q.x + q.w - p.x) < 5); p.joinR = platforms.some(q => joins(p, q) && Math.abs(q.x - p.x - p.w) < 5); }
  for (const p of platforms.concat(movingPlatforms)) if (p.kind !== "rope") { TH = themeAt(p.startX || p.x); p.img = bakeFor(p, p.kind === "crumble" ? "slab" : p.kind); }
  for (const p of props) if (p.t === "col") { TH = themeAt(p.x); p.c = bakeColumn(p.seed); }
  if (!flood) for (let x = 20; x < lvl.length; x += 24 + r() * 60) if (!custom || r() < 2) addVine(x, 0, 18 + r() * 46, r() * 9);
  if (parkour) for (const a of [plants, vines]) for (const p of a) p.th = themeAt(p.x);
  else if (isCamp()) plants = plants.filter(p => p.t === "blade" || Math.abs(p.x - forgeX - 46) > 62);
  for (const s of springs) plants = plants.filter(p => Math.abs(p.x - s.x) > 13 || Math.abs(p.y - s.y) > 4);
  TH = THEMES[lvl.theme]; if (lvl.boss) boss = makeBoss(lvl);
  if (custom) { player.y = player.safeY = custom.map.g[2] - 24; if (custom.from) { player.x = player.safeX = custom.from; const f = floorAt(custom.from + 6, 0); player.y = player.safeY = f - 24; camX = clamp(player.x - W * 0.42, 0, lvl.length - W); } }
  if (custom && custom.edit && custom.ready) { updateUI(); return; } if (custom) custom.ready = true;
  fogClouds = []; for (let i = 0; i < 16; i++) fogClouds.push({ x: Math.random() * (W + 260), y: 150 + Math.random() * 95, w: 130 + Math.random() * 150, h: 34 + Math.random() * 34, speed: 0.08 + Math.random() * 0.22, par: 0.3 + (i % 4) * 0.3, a: 0.10 + Math.random() * 0.14 });
  rainDrops = []; for (let i = 0; i < (MOBILE ? 70 : 130); i++) { const z = Math.random(); rainDrops.push({ x: Math.random() * (W + 60), y: Math.random() * H, z, speed: 5 + z * 4, gy: 190 + z * 60 }); }
  if (MOBILE) plants = plants.filter((p, i) => p.t !== "blade" || i % 3);
  motes = []; for (let i = 0; i < (MOBILE ? 26 : 46); i++) motes.push({ x: Math.random() * W, y: Math.random() * H, z: 0.4 + Math.random(), ph: Math.random() * 7 });
  updateUI(); audioMix();
}

// ---------- KETCHUP NA EKRANIE ----------
let splats = [], dim = 0, punch = 0;
function ketchup(power, side) {                      // siła 1: kilka plam, 2: porządny chlust
  const n = Math.round(1 + power * 3);
  for (let k = 0; k < n; k++) {
    const e = Math.random(), big = Math.random() < 0.35; let x, y;
    if (e < 0.42) { x = Math.random() * W; y = -2; } else if (e < 0.84) { x = (side ? side < 0 : Math.random() < 0.5) ? -2 : W + 2; y = Math.random() * H * 0.8; } else { x = Math.random() * W; y = H + 2; }
    const r = (big ? 7 : 4) * (0.7 + Math.random() * 0.6) * (0.75 + power * 0.25), m = 45 + Math.random() * 25 + power * 15;
    splats.push({ x, y, r, life: m, max: m, drips: Array.from({ length: 1 + Math.random() * 3 | 0 }, () => ({ o: (Math.random() - 0.5) * r * 1.3, l: 0, v: 0.1 + Math.random() * 0.35, w: 1 + Math.random() * 2, m: 5 + Math.random() * 9 * power })), bits: Array.from({ length: 4 }, () => [(Math.random() - 0.5) * r * 3.4, (Math.random() - 0.5) * r * 3.4, 1 + Math.random() * 2]) });
  }
  if (splats.length > 14) splats.splice(0, splats.length - 14); dim = Math.max(dim, 0.06 + power * 0.1); punch = power * 5;
}
function ketchupStep() { dim *= 0.92; if (punch > 0) punch *= 0.85; for (let i = splats.length - 1; i >= 0; i--) { const s = splats[i]; for (const d of s.drips) if (d.l < d.m) d.l += d.v * (1 - d.l / d.m * 0.7); if (--s.life <= 0) splats.splice(i, 1); } }
function drawKetchup() {
  if (dim > 0.02) { view.fillStyle = `rgba(4,0,2,${Math.min(0.72, dim)})`; view.fillRect(0, 0, W, H); }
  const pass = (c, dr, ox, oy) => { for (const s of splats) { const q = Math.min(1, s.life / 50), r = s.r * Math.min(1, (s.max - s.life + 2) / 5) * (0.35 + q * 0.65) - dr; if (r > 0.4) { blob(view, c, s.x + ox, s.y + oy, r * 1.15, r); for (const [a, b, z] of s.bits) if (z * q - dr * 0.5 > 0.4) blob(view, c, s.x + a, s.y + b, z * q, z * q); } for (const d of s.drips) { const w = Math.round(d.w * q + 1 - dr * 0.6); if (w > 0 && d.l > 1) { view.fillStyle = c; view.fillRect(Math.round(s.x + d.o - w / 2 + ox), Math.round(s.y), w, Math.round(d.l + s.r * 0.6)); blob(view, c, s.x + d.o + ox, s.y + d.l + s.r * 0.6, w * 0.5 + 1 - dr * 0.4, w * 0.5 + 1.4 - dr * 0.4); } } } };
  if (splats.length) { view.globalAlpha = 0.7; pass("#5c0a10", 0, 0, 0); pass("#b5151f", 1.3, 0, 0); pass("#dc2f2c", 3.4, -0.6, -0.8); for (const s of splats) if (s.r > 8 && s.life > 60) { R(view, "#ff8f7a", clamp(s.x, 3, W - 6) - 1, clamp(s.y, 3, H - 6) - s.r * 0.3 | 0, 3, 1); } view.globalAlpha = 1; }
}
