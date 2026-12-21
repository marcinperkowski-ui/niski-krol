// ---------- DRZEWKO UMIEJĘTNOŚCI: 3 gałęzie po 5 ----------
// need: co trzeba mieć wcześniej. Pozycje w pikselach płótna 320x190.
const SKILLS = [
  { key: "doubleJump", b: 0, x: 62,  y: 126, name: "Podwójny Skok", desc: "Drugi skok w powietrzu", cost: 10 },
  { key: "masterDash", b: 0, x: 30,  y: 80,  need: "doubleJump", name: "Mistrzowski Zryw", desc: "Dłuższy zryw, który szybciej wraca", cost: 12 },
  { key: "swift",      b: 0, x: 94,  y: 80,  need: "doubleJump", name: "Lekkie Nogi", desc: "Biegasz o 15% szybciej", cost: 18 },
  { key: "shadowDash", b: 0, x: 30,  y: 32,  need: "masterDash", name: "Zryw Cienia", desc: "Zryw rani wrogów, przez których przelatujesz", cost: 32 },
  { key: "wallJump",   b: 0, x: 94,  y: 32,  need: "swift", name: "Skok od Ściany", desc: "Zsuwasz się po ścianach i odbijasz od nich", cost: 26 },
  { key: "heavy",      b: 1, x: 160, y: 120, name: "Ciężka Ręka", desc: "Ciosy odrzucają wrogów o 40% mocniej", cost: 12 },
  { key: "soulWave",   b: 1, x: 128, y: 72,  need: "heavy", name: "Fala Dusz", desc: "3. cios kombo wystrzeliwuje falę energii", cost: 18 },
  { key: "pogoPlus",   b: 1, x: 192, y: 72,  need: "heavy", name: "Ostre Pogo", desc: "Pogo rani o 50% mocniej i odbija wyżej", cost: 16 },
  { key: "fury",       b: 1, x: 128, y: 24,  need: "soulWave", name: "Szał Króla", desc: "3. cios kombo zadaje podwójne obrażenia", cost: 34 },
  { key: "reflect",    b: 1, x: 192, y: 24,  need: "pogoPlus", name: "Riposta", desc: "Miecz odbija pociski z powrotem we wrogów", cost: 28 },
  { key: "magnet",     b: 2, x: 258, y: 126, name: "Magnes", desc: "Przyciągasz monety z daleka", cost: 8 },
  { key: "soulHeal",   b: 2, x: 226, y: 80,  need: "magnet", name: "Dar Dusz", desc: "Pełna kula duszy sama leczy 1 maskę", cost: 15 },
  { key: "extraMask",  b: 2, x: 290, y: 80,  need: "magnet", name: "Korona Życia", desc: "Masz o 2 maski więcej", cost: 20 },
  { key: "secondChance", b: 2, x: 226, y: 32, need: "soulHeal", name: "Druga Szansa", desc: "Raz na rozdział przeżywasz śmiertelny cios", cost: 40 },
  { key: "tough",      b: 2, x: 290, y: 32,  need: "extraMask", name: "Twarda Skóra", desc: "Po trafieniu dłużej nie można Cię zranić", cost: 24 }
];
const BRANCH = [{ name: "RUCH", c: "#7fc4ff" }, { name: "WALKA", c: "#ff8f6b" }, { name: "DUSZA", c: "#8dffd0" }];
const skillBy = k => SKILLS.find(s => s.key === k);
const skillOpen = s => !s.need || !!state.skills[s.need];      // czy gałąź już tu dotarła
let skillSel = 0;
function skillKey(code) {                            // strzałki: najbliższa umiejętność w danym kierunku, Enter kupuje
  const v = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] }[code], s = SKILLS[skillSel];
  if (v) { let best = -1, bd = 1e9; SKILLS.forEach((k, i) => { const dx = k.x - s.x, dy = k.y - s.y, al = dx * v[0] + dy * v[1], off = Math.abs(dx * v[1]) + Math.abs(dy * v[0]); if (al > 6 && al + off * 2 < bd) { bd = al + off * 2; best = i; } }); if (best >= 0) { skillSel = best; play("click"); renderDrawerModal("skills"); } return true; }
  if (code === "Enter") { if (skillOpen(s)) buySkill(s.key, s.cost); return true; }
  return false;
}
const SKILL_ICON = (() => {
  const mk = f => { const c = mkC(20, 20); f(c.getContext("2d")); return finish(c, 16); }, o = {}, chev = (g, x, y, c) => { line(g, c, x, y, x - 5, y + 5, 2); line(g, c, x, y, x + 5, y + 5, 2); };
  o.doubleJump = mk(g => { chev(g, 9, 3, "#e6fff4"); chev(g, 9, 9, "#57c99a"); });
  o.masterDash = mk(g => { [[1, 5], [3, 9], [1, 13]].forEach(([x, y]) => R(g, "#4b86c4", x, y, 7, 2)); line(g, "#7fc4ff", 10, 3, 16, 9, 3); line(g, "#7fc4ff", 10, 15, 16, 9, 3); });
  o.swift = mk(g => { R(g, "#8d5a3a", 6, 4, 5, 8); R(g, "#b0764c", 6, 4, 2, 8); R(g, "#8d5a3a", 6, 11, 10, 4); R(g, "#e8d9b0", 6, 15, 11, 2); for (let k = 0; k < 3; k++) line(g, "#f2fcff", 5, 5 + k * 3, 1, 3 + k * 3, 1); R(g, "#e0a43a", 6, 4, 5, 1); });
  o.shadowDash = mk(g => { [[3, 0.35], [7, 0.6], [12, 1]].forEach(([x, a], i) => { const c = ["#4a2a78", "#7d4cc0", "#e7a6ff"][i]; blob(g, c, x + 1, 6, 3, 3); for (let y = 0; y < 8; y++) R(g, c, x - 2 - y * 0.2, 9 + y, 6, 1); }); R(g, "#fff", 13, 5, 1, 2); R(g, "#fff", 15, 5, 1, 2); });
  o.wallJump = mk(g => { for (let y = 0; y < 5; y++) { R(g, "#59637a", 14, 2 + y * 3, 4, 2); R(g, "#8b97ad", 14, 2 + y * 3, 4, 1); } line(g, "#8dffd0", 12, 14, 7, 10, 2); line(g, "#8dffd0", 7, 10, 10, 4, 2); line(g, "#e6fff4", 10, 3, 6, 4, 2); line(g, "#e6fff4", 10, 3, 12, 7, 2); });
  o.heavy = mk(g => { R(g, "#b97a58", 4, 6, 10, 8); R(g, "#d99a74", 4, 6, 10, 2); [6, 9, 12].forEach(x => R(g, "#8a5540", x, 6, 1, 4)); R(g, "#b97a58", 2, 9, 3, 4); R(g, "#8b97ad", 5, 14, 8, 3); [[16, 4], [17, 9], [16, 14]].forEach(([x, y]) => R(g, "#ffe27a", x, y, 2, 1)); });
  o.soulWave = mk(g => { for (let y = -7; y <= 7; y++) { const k = Math.sqrt(49 - y * y); R(g, "#c58cff", 6 + k * 1.1, 9 + y, Math.max(2, 6 - Math.abs(y) * 0.5) | 0, 1); } [[2, 6], [1, 9], [3, 12]].forEach(([x, y]) => R(g, "#8d5cc9", x, y, 5, 1)); });
  o.pogoPlus = mk(g => { R(g, "#e8a92e", 5, 4, 9, 2); R(g, "#7b5230", 8, 1, 3, 3); for (let y = 0; y < 8; y++) R(g, "#dfe7f2", 8 + y * 0.12, 6 + y, 3 - y * 0.25, 1); R(g, "#fff", 8, 6, 1, 6); [[3, 16], [6, 17], [12, 17], [15, 16]].forEach(([x, y]) => R(g, "#ffe27a", x, y, 2, 1)); line(g, "#ff8f6b", 2, 14, 1, 11); line(g, "#ff8f6b", 17, 14, 18, 11); });
  o.fury = mk(g => { for (let k = -5; k <= 5; k++) { const h = 14 - Math.abs(k) * 1.8 + (k % 2) * 2; R(g, "#b5321c", 9 + k, 17 - h, 1, h); R(g, "#ff8a2c", 9 + k, 17 - h * 0.65, 1, h * 0.65); } R(g, "#1a0709", 6, 10, 3, 2); R(g, "#1a0709", 11, 10, 3, 2); R(g, "#fff3c0", 7, 14, 6, 1); });
  o.reflect = mk(g => { line(g, "#dfe7f2", 9, 2, 5, 16, 2); line(g, "#fff", 9, 2, 6, 14); R(g, "#e8a92e", 3, 13, 6, 2); blob(g, "#ff9a3c", 15, 12, 2.5, 2.5); line(g, "#ffe27a", 14, 10, 11, 7); line(g, "#ffe27a", 11, 7, 17, 3); R(g, "#ffe27a", 15, 2, 3, 1); R(g, "#ffe27a", 17, 2, 1, 3); });
  o.magnet = mk(g => { for (let a = 0; a <= 3.15; a += 0.1) R(g, "#d1405c", 8.5 + Math.cos(a) * 5.5, 9 + Math.sin(a) * 6, 3, 3); R(g, "#d1405c", 3, 4, 3, 6); R(g, "#d1405c", 14, 4, 3, 6); R(g, "#f0f3ff", 3, 2, 3, 3); R(g, "#f0f3ff", 14, 2, 3, 3); blob(g, "#ffd24a", 10, 5, 2, 2); });
  o.soulHeal = mk(g => { blob(g, "#d1405c", 6.5, 7, 4, 4); blob(g, "#d1405c", 12.5, 7, 4, 4); for (let y = 0; y < 8; y++) R(g, "#d1405c", 2 + y, 8 + y, 15 - y * 2, 1); R(g, "#ffb3c0", 4, 5, 3, 2); R(g, "#fff", 9, 6, 2, 7); R(g, "#fff", 7, 8, 6, 2); });
  o.extraMask = mk(g => { R(g, "#e8a92e", 3, 4, 13, 3); [3, 9, 14].forEach(x => R(g, "#ffe27a", x, 2, 2, 3)); R(g, "#f3ead2", 4, 7, 11, 6); R(g, "#f3ead2", 5, 13, 9, 2); R(g, "#c9b98f", 8, 15, 3, 2); R(g, "#12101a", 6, 8, 2, 4); R(g, "#12101a", 11, 8, 2, 4); });
  o.secondChance = mk(g => { liquidBlob(g, 10, 12, 4, 30, LIQ_SOUL); for (let k = 0; k < 4; k++) { R(g, "#e9fff8", 1 + k, 6 + k, 4, 1); R(g, "#e9fff8", 15 - k, 6 + k, 4, 1); } for (let a = 0; a < 6.3; a += 0.3) R(g, "#ffe27a", 9.5 + Math.cos(a) * 4, 3 + Math.sin(a) * 1.4); });
  o.tough = mk(g => { for (let y = 0; y < 15; y++) { const w = y < 8 ? 7 : 7 - (y - 8); R(g, "#59637a", 10 - w, 2 + y, w * 2, 1); R(g, "#8b97ad", 10 - w, 2 + y, w, 1); } R(g, "#dfe7f2", 5, 3, 9, 1); R(g, "#8dffd0", 9, 5, 2, 8); R(g, "#8dffd0", 6, 8, 8, 2); });
  return o;
})();
const DIGROWS = ["111101101101111", "010110010010111", "111001111100111", "111001111001111", "101101111001001", "111100111001111", "111100111101111", "111001001010010", "111101111101111", "111101111001111"];
function digits(g, n, x, y, c) { String(n).split("").forEach((d, i) => { for (let k = 0; k < 15; k++) if (DIGROWS[d][k] === "1") R(g, c, x + i * 4 + k % 3, y + (k / 3 | 0)); }); }
const curve = (a, b, t, k) => { const mx = (a[0] + b[0]) / 2 + k, my = (a[1] + b[1]) / 2 + 4; return [(1 - t) * (1 - t) * a[0] + 2 * t * (1 - t) * mx + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * t * (1 - t) * my + t * t * b[1]]; };
const limb = s => { const p = s.need ? skillBy(s.need) : null; return p ? [[p.x, p.y - 6], [s.x, s.y + 6], (s.x - p.x) * 0.35] : [[160 + (s.b - 1) * 7, 172], [s.x, s.y + 8], (s.b - 1) * -26]; };
const treeBase = (() => {
  const c = mkC(320, 190), g = c.getContext("2d"), r = rng(77), N = noise2(31);
  for (let y = 0; y < 190; y++) for (let x = 0; x < 320; x++) { const d = Math.hypot((x - 160) / 210, (y - 90) / 130), h0 = N(x, y, 30, 18), L = 0.8 + (N(x + 2, y, 30, 18) - h0) * 2 + (N(x, y + 2, 30, 18) - h0) * 3, k = Math.max(0.18, 1.15 - d) * Math.floor((L + (BAYER[(x & 3) + (y & 3) * 4] / 16 - 0.5) * 0.15) * 6) / 6; g.fillStyle = `rgb(${15 * k | 0},${29 * k | 0},${35 * k | 0})`; g.fillRect(x, y, 1, 1); }
  for (let x = 0; x < 320; x++) { const h = 10 + Math.sin(x * 0.05) * 2 + Math.sin(x * 0.17) * 1.5 | 0; R(g, "#0a1216", x, 190 - h, 1, h); R(g, "#2f7042", x, 189 - h, 1, 2); if (r() < 0.4) R(g, "#57a354", x, 187 - h - r() * 4, 1, 4); }
  const t = mkC(320, 190), q = t.getContext("2d"), seg = (s, w0, w1) => { const [a, b, k] = limb(s); for (let i = 0; i <= 60; i++) { const u = i / 60, p = curve(a, b, u, k), w = w0 + (w1 - w0) * u; R(q, "#2a222b", p[0] - w / 2, p[1] - 1, Math.round(w), 3); R(q, "#4a3b42", p[0] - w / 2, p[1] - 1, Math.max(1, Math.round(w * 0.6)), 3); R(q, "#6f5c5c", p[0] - w / 2 + 1, p[1] - 1, Math.max(1, Math.round(w * 0.2)), 3); } };
  for (let y = 140; y < 184; y++) { const w = 12 + Math.pow((y - 140) / 44, 2.6) * 20 + Math.sin(y * 0.35); for (let x = -w; x < w; x++) { const rib = Math.sin(x * 0.7 + y * 0.06); R(q, x < -w * 0.5 ? "#6f5c5c" : rib > 0.4 ? "#57474c" : rib < -0.6 ? "#2a222b" : "#3f333a", 160 + x, y); } }
  [[-1, 52], [1, 56], [-1, 30], [1, 34]].forEach(([s, l], k) => { for (let i = 0; i < l; i++) R(q, i % 7 < 2 ? "#57474c" : "#3f333a", 160 + s * (22 + i), 176 + i * 0.14 + Math.sin(i * 0.3 + k) * 1.5, 1, Math.max(1, 7 - i / 9 | 0)); });
  SKILLS.forEach(s => s.need ? seg(s, skillBy(s.need).need ? 5 : 7, 3) : seg(s, 13, 7)); blob(q, "#0b0a10", 160, 162, 5, 8); finish(t, 10); g.drawImage(t, 0, 0);
  for (const s of SKILLS) for (let k = 0; k < (s.need ? 26 : 12); k++) { const a = r() * 6.28, d = 13 + r() * 8, L = ["#1d4a34", "#2f7042", "#57a354"]; const x = s.x + Math.cos(a) * d * 1.1, y = s.y + 1 + Math.sin(a) * d * 0.9; R(g, L[r() * 3 | 0], x, y, 3, 1); R(g, L[r() * 2 | 0], x + 1, y + 1, 1, 1); }
  return c;
})();
function drawSkillTree() {
  const cv = document.getElementById("skillCanvas"); if (!cv) return; const g = cv.getContext("2d"); g.imageSmoothingEnabled = false; g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.drawImage(treeBase, 0, 0);
  const glow = (x, y, r, rgb, a) => { g.globalCompositeOperation = "lighter"; g.globalAlpha = a; g.drawImage(lightSprite(rgb), x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; };
  const cnt = SKILLS.filter(s => state.skills[s.key]).length; glow(160, 160, 26 + cnt * 2, "120,255,205", 0.15 + cnt * 0.035); if (cnt) blob(g, cnt === SKILLS.length ? "#ffe27a" : "#8dffd0", 160, 162, 3, 5);
  for (const s of SKILLS) if (state.skills[s.key] && skillOpen(s)) { const [a, b, k] = limb(s), c = BRANCH[s.b].c; for (let i = 0; i <= 44; i++) { const p = curve(a, b, i / 44, k); R(g, c, p[0], p[1], 1, 2); } for (let q = 0; q < 2; q++) { const p = curve(a, b, (time * 0.009 + q / 2 + s.x * 0.01) % 1, k); R(g, "#ffffff", p[0] - 1, p[1] - 1, 2, 2); } }
  SKILLS.forEach((s, i) => {
    const own = !!state.skills[s.key], open = skillOpen(s), can = !own && open && state.coins >= s.cost, sel = i === skillSel, c = BRANCH[s.b].c, y = s.y + (sel ? Math.round(Math.sin(time * 0.07)) : 0);
    if (own || can) glow(s.x, y, 26, hexRGB(c).join(","), own ? 0.55 : 0.2 + Math.sin(time * 0.06) * 0.1);
    blob(g, "#05070b", s.x, y, 14, 14); blob(g, own ? "#e8a92e" : open ? (can ? c : "#5d6b6a") : "#2b3438", s.x, y, 13, 13); blob(g, own ? "#8d5a1a" : "#1c2427", s.x, y, 11.7, 11.7); blob(g, own ? mix(c, "#0a1014", 0.74) : "#0f1518", s.x, y, 11, 11);
    g.globalAlpha = own ? 1 : can ? 0.9 : open ? 0.55 : 0.2; g.drawImage(SKILL_ICON[s.key], s.x - 10, y - 10); g.globalAlpha = 1;
    if (!own && open) { const w = 9 + String(s.cost).length * 4; R(g, "#05070b", s.x - w / 2 - 1, y + 10, w + 2, 9); R(g, "#1c2426", s.x - w / 2, y + 11, w, 7); R(g, "#e8a92e", s.x - w / 2 + 2, y + 12, 3, 5); R(g, "#ffe27a", s.x - w / 2 + 2, y + 13, 1, 3); digits(g, s.cost, s.x - w / 2 + 7, y + 12, can ? "#ffe27a" : "#8a9490"); }
    if (!own && !open) { R(g, "#59637a", s.x - 2, y + 9, 5, 1); R(g, "#59637a", s.x - 3, y + 10, 1, 3); R(g, "#59637a", s.x + 3, y + 10, 1, 3); R(g, "#8d6a2a", s.x - 4, y + 12, 9, 6); R(g, "#1a0f10", s.x, y + 14, 1, 2); }
    if (sel) [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { const cx = s.x + a * 16, cy = y + b * 16; R(g, "#fff3da", a > 0 ? cx - 4 : cx, cy, 5, 1); R(g, "#fff3da", cx, b > 0 ? cy - 4 : cy, 1, 5); });
  });
  for (let k = 0; k < 14; k++) { const a = 0.4 + Math.sin(time * 0.04 + k * 2) * 0.4; g.globalAlpha = Math.max(0, a); R(g, "#a8ffe0", (k * 53 + Math.sin(time * 0.01 + k) * 9) % 320, 176 - (time * 0.12 + k * 31) % 176); } g.globalAlpha = 1;
}

