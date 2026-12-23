
// ---------- 7. RYSOWANIE ----------
let aoA = mkC(120, 68), aoB = mkC(60, 34); const lm = mkC(240, 135), bl1 = mkC(120, 68), bl2 = mkC(60, 34);
const lmx = lm.getContext("2d"), lightCache = {};
function lightSprite(rgb) {
  if (!lightCache[rgb]) { const c = mkC(64, 64), g = c.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(0.35, `rgba(${rgb},0.5)`); gr.addColorStop(0.7, `rgba(${rgb},0.13)`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); lightCache[rgb] = c; }
  return lightCache[rgb];
}
let lights = [];
function light(x, y, r, rgb, a = 1) { if (x - camX > -r && x - camX < W + r) lights.push([x, y, r, rgb, a]); }
const fogSpr = (() => { const c = mkC(128, 48), g = c.getContext("2d"); for (let i = 0; i < 9; i++) { const x = 24 + i * 10, y = 24 + Math.sin(i * 2.1) * 6, gr = g.createRadialGradient(x, y, 0, x, y, 22); gr.addColorStop(0, "rgba(255,255,255,0.3)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 48); } return c; })();
const fogTint = {};
function getFog(t) { if (!fogTint[t]) { const c = mkC(128, 48), g = c.getContext("2d"); g.drawImage(fogSpr, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = `rgb(${THEMES[t].haze})`; g.fillRect(0, 0, 128, 48); fogTint[t] = c; } return fogTint[t]; }
const mkVig = (() => { const c = mkC(W, H), g = c.getContext("2d"), gr = g.createRadialGradient(W / 2, H / 2, 110, W / 2, H / 2, 300); gr.addColorStop(0, "rgba(0,0,4,0)"); gr.addColorStop(1, "rgba(0,0,4,0.85)"); g.fillStyle = gr; g.fillRect(0, 0, W, H); return c; });
const mkRed = (() => { const c = mkC(W, H), g = c.getContext("2d"), gr = g.createRadialGradient(W / 2, H / 2, 90, W / 2, H / 2, 290); gr.addColorStop(0, "rgba(200,10,30,0)"); gr.addColorStop(1, "rgba(200,10,30,0.8)"); g.fillStyle = gr; g.fillRect(0, 0, W, H); return c; });
const mkGrain = () => [0, 1, 2].map(() => { const c = mkC(W, H), g = c.getContext("2d"), im = g.createImageData(W, H); for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() < 0.5 ? 0 : 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = Math.random() * 7; } g.putImageData(im, 0, 0); return c; });
let vignette, redVig, grain;
function buildView() {                               // wszystko, co zależy od szerokości ekranu
  canvas.width = scene.width = W; canvas.height = scene.height = H; ctx.imageSmoothingEnabled = false; vignette = mkVig(); redVig = mkRed(); grain = MOBILE ? [] : mkGrain(); lm.width = W / 2; aoA = mkC(W / 4, 68); aoB = mkC(W / 8, 34); for (const t in bgCache) bgCache[t].sky = bgSky(t);
}
const onScr = (x, m = 30) => x > camX - m && x < camX + W + m;

const VPAL = [   // odcienie grzybów Pustki: fiolet, róż, turkus, błękit [trzon ciemny, trzon jasny, obwódka, światło, kopuła górna, kopuła dolna, krawędź, cień, rgb]
  ["#59527a", "#a89fd4", "#b89eff", "#f3ecff", "#2d2059", "#150f2b", "#dfd4ff", "#6e54b8", "185,145,255"],
  ["#6a3a68", "#d49fc8", "#ff8ad8", "#ffe6f6", "#5a1f55", "#2a0f2a", "#ffd0f0", "#b0409c", "255,130,215"],
  ["#2f5a70", "#8fd0e0", "#7fe8ff", "#e6fcff", "#134a63", "#0a2234", "#c8f6ff", "#2a8fb0", "120,225,255"],
  ["#3a4585", "#9aa8ec", "#8fa4ff", "#e8ecff", "#1f2a66", "#0e1233", "#d0d8ff", "#4057c8", "140,160,255"]];
const VSHROOM = [0, 1, 2, 3, 4, 5, 6, 7].map(v => {
  const k = v % 4, P = VPAL[[0, 1, 2, 3, 2, 3, 0, 1][v]];
  const c = mkC(32, 32), g = c.getContext("2d"), mr = [10, 12, 9, 11][k], sh = [14, 17, 12, 15][k], ln = [-2, 2.5, 1.5, -2.5][k], cy = 29 - sh;
  for (let i = 0; i < sh; i++) { const t = i / sh, sx = 16 + Math.sin(t * 2.4) * ln * 0.6 + (1 - t) * ln * 0.5, sw = t > 0.65 ? 4 : 3; R(g, P[0], sx - (sw >> 1), cy + i, sw, 2); R(g, P[1], sx - (sw >> 1), cy + i, Math.max(1, sw - 2), 2); }
  const cx = Math.round(16 + ln * 0.5);
  blob(g, P[2], cx, cy + 1, mr * 0.86, 2.6); blob(g, P[3], cx, cy + 1, mr * 0.55, 1.5);
  for (let q = -3; q <= 3; q++) line(g, P[5], cx + q * (mr * 0.22), cy + 1, cx + q * (mr * 0.1), cy + 3, 1);
  for (let dy = -Math.round(mr * 0.55); dy <= 0; dy++) { const t = 1 - Math.pow(dy / (mr * 0.58), 2); if (t <= 0) continue; const hw = Math.round(mr * Math.sqrt(t)); R(g, dy < -mr * 0.28 ? P[4] : P[5], cx - hw, cy + dy, hw * 2, 1); R(g, P[6], cx - hw, cy + dy, 2, 1); R(g, P[7], cx + hw - 2, cy + dy, 2, 1); }
  R(g, P[6], cx - Math.round(mr * 0.38), cy - Math.round(mr * 0.54), Math.round(mr * 0.76), 1);
  [[-0.42, -0.2, 2], [-0.08, -0.36, 2], [0.28, -0.22, 2], [0.1, -0.12, 1]].forEach(([ox, oy, w], j) => R(g, j % 2 ? P[6] : "#ffffff", cx + ox * mr, cy + oy * mr, w, 1));
  const f = finish(c, 14); f.rgb = P[8]; return f;
});
function drawPlant(p) {
  if (p.th) TH = p.th;
  const M = TH.moss, x = p.x, y = p.y, b = p.b;
  if (p.t === "blade") { ctx.fillStyle = M[p.c]; for (let i = 0; i < p.h; i++) { const q = i / Math.max(6, p.h); ctx.fillRect(Math.round(x + (p.lean + b) * q * q), y - 1 - i, i < p.h * 0.35 && p.h > 8 ? 2 : 1, 1); } if (p.c === 3 && p.h > 8 && !p.cut) R(ctx, flo(x)[0], x + (p.lean + b) * 0.9, y - p.h - 1); return; }
  if (p.t === "crystal") { const s = crysSpr(p.ct, p.cv); ctx.drawImage(s, Math.round(x - 15), y - 31); light(x, y - 10, 34, s.rgb, 0.55 + Math.sin(time * 0.04 + p.ph) * 0.08); return; }
  if (p.t === "vshroom") { const s = VSHROOM[p.v0 || 0]; ctx.drawImage(s, Math.round(x - 16 + b * 0.35), y - 29); light(x, y - 15, 34, s.rgb, 0.55); return; }
  if (p.cut) { R(ctx, M[1], x, y - 3, 2, 3); return; }
  if (p.t === "fern") for (let f = -2.5; f <= 2.5; f++) {      // pióropusz łukowatych liści
    const L = p.h * (1.25 - Math.abs(f) * 0.07), sd = f < 0 ? -1 : 1;
    for (let i = 0; i < L; i++) { const q = i / L, fx = x + f * 1.1 + sd * q * q * L * (0.25 + Math.abs(f) * 0.3) + b * q * q, fy = y - Math.sin(q * (1.5 + Math.abs(f) * 0.32)) * L * 0.95; R(ctx, M[1], fx, fy); if (q > 0.15 && i % 2 === 0) { const l = q < 0.6 ? 2 : 1; for (let k = 1; k <= l; k++) { R(ctx, M[k === 1 ? 2 : 1], fx - k, fy + k); R(ctx, M[k === 1 && sd > 0 ? 3 : 2], fx + k, fy + k); } } } }
  else if (p.t === "bell") { let tx = x, ty = y; for (let i = 0; i < p.h; i++) { const q = i / p.h; tx = x + (b + 3) * q * q; ty = y - i; R(ctx, M[2], tx, ty); if (i === (p.h * 0.4 | 0)) { R(ctx, M[2], tx - 3, ty, 3, 1); R(ctx, M[3], tx + 1, ty - 1, 3, 1); } } const F = flo(x); R(ctx, F[1], tx, ty, 4, 2); R(ctx, F[1], tx - 1, ty + 2, 6, 2); R(ctx, F[0], tx, ty + 4, 1, 1); R(ctx, F[0], tx + 3, ty + 4, 1, 1); R(ctx, "#fff", tx + 1, ty + 2, 2, 2); light(tx + 2, ty + 3, 30, F[2], 0.55 + Math.sin(time * 0.05 + p.ph) * 0.12); }
  else if (p.t === "shroom") { const vd = TH === THEMES.void, V = VPAL[((p.seed || 0) * 4 | 0) % 4], F = flo(x); [[0, 1], [5, 0.6], [-4, 0.45]].forEach(([o, s]) => { const h = Math.round(p.h * s) + 1, w = Math.round(4 * s) + 1; R(ctx, vd ? V[1] : "#cfc6b0", x + o, y - h, s > 0.9 ? 2 : 1, h); if (vd) { R(ctx, V[3], x + o - w + 1, y - h, w * 2 - 1, 1); R(ctx, V[5], x + o - w, y - h - 2, w * 2 + 1, 2); R(ctx, V[2], x + o - w + 1, y - h - 3, w * 2 - 1, 1); if (w >= 3) R(ctx, "#ffffff", x + o - 1, y - h - 2, 2, 1); } else { R(ctx, TH.moss[0], x + o - w, y - h, w * 2 + 1, 1); R(ctx, F[1], x + o - w, y - h - 1, w * 2 + 1, 1); R(ctx, F[0], x + o - w + 1, y - h - 2, w * 2 - 1, 1); } if (s > 0.9) light(x + o, y - h, 26, vd ? V[8] : F[2], 0.5); }); }
  else if (p.t === "reed") for (let k = -1; k <= 1; k++) { const h = p.h * (1 - Math.abs(k) * 0.22); for (let i = 0; i < h; i++) { const q = i / h; R(ctx, M[k === 0 ? 2 : 1], x + k * 3 + (b * 1.3 + k * 4) * q * q, y - i); } const tx = x + k * 3 + b * 1.3 + k * 4; R(ctx, "#6d4a30", tx - 0.5, y - h - 4, 2, 5); R(ctx, "#a87a4c", tx - 0.5, y - h - 4, 1, 4); }
  else { const s = b * 0.4, hh = p.h;                 // krzak z kępek liści
    [[-7, 0.35, 5], [6, 0.35, 6], [-1, 0.62, 7]].forEach(([o, u, w], n) => { const cx = x + o + s * u, cy = y - hh * u; blob(ctx, "#05080a", cx, cy, w + 1, hh * 0.42 + 1); blob(ctx, M[0], cx, cy, w, hh * 0.42); blob(ctx, M[1], cx - 1, cy - 1.5, w - 1.5, hh * 0.3); for (let k = 0; k < 6; k++) { const a = k * 2.4 + n * 2 + p.seed * 9, lx = cx + Math.cos(a) * w * 0.65, ly = cy - 1 + Math.sin(a) * hh * 0.24; R(ctx, M[k % 2 ? 3 : 2], lx, ly); R(ctx, M[2], lx + 1, ly + 1); R(ctx, M[2], lx - 1, ly + 1); } }); if (p.seed > 0.5) [[-6, 0.5], [2, 0.85], [8, 0.45]].forEach(([i, u]) => { R(ctx, flo(x)[1], x + i + s, y - hh * u, 2, 2); R(ctx, "#fff", x + i + s, y - hh * u); }); }
}
function drawVine(v) {
  if (v.th) TH = v.th;
  let ex = v.x, ey = v.y;
  for (let i = 0; i < v.len; i++) { const q = i / v.len; ex = v.x + v.b * 1.5 * q * q + Math.sin(i * 0.22 + v.ph) * 1.6 * q; ey = v.y + i; R(ctx, TH.moss[i < 4 ? 0 : 1], ex, ey); if (i % 5 === 2) { const s = i % 10 === 2; R(ctx, TH.moss[2], s ? ex - 2 : ex + 1, ey, 2, 1); R(ctx, TH.moss[s ? 3 : 1], s ? ex - 2 : ex + 2, ey + 1); } }
  if (v.bud && v.len > 16) { const F = flo(v.x); R(ctx, F[1], ex - 1, ey, 3, 3); R(ctx, "#fff", ex, ey + 1); light(ex, ey, 24, F[2], 0.5); }
}
function drawRope(b) {                               // most linowy: drewno w barwach krainy, kamienne słupy
  const n = Math.round(b.w / 8), W1 = mix("#6a4a30", TH.st[1], 0.45), W2 = mix("#573b28", TH.st[2], 0.45), WH = mix("#a07a4e", TH.edge, 0.35), RP = mix("#6b5436", TH.moss[1], 0.5);
  const post = (x, y) => { R(ctx, "#030509", x - 5, y - 23, 10, 24); R(ctx, TH.st[1], x - 4, y - 22, 8, 23); R(ctx, TH.st[3], x - 4, y - 22, 3, 23); R(ctx, TH.lo, x + 3, y - 22, 1, 23); R(ctx, TH.lo, x - 4, y - 14, 8, 1); R(ctx, TH.lo, x - 4, y - 6, 8, 1); R(ctx, TH.edge, x - 4, y - 22, 8, 1); R(ctx, TH.moss[1], x - 4, y - 21, 6, 2); R(ctx, TH.moss[2], x - 4, y - 19, 2, 2); R(ctx, RP, x - 4, y - 17, 8, 2); };
  for (let x = 0; x <= b.w; x++) { const t = x / b.w; R(ctx, RP, b.x + x, surf(b, b.x + x) * 0.75 + (b.y + (b.dy || 0) * t) * 0.25 - 16 + 12 * t * (1 - t)); }
  for (let i = 0; i <= n; i += 2) { const x = b.x + i / n * b.w, t = i / n, y = surf(b, x); R(ctx, RP, x, y - 15 + 8 * t * (1 - t), 1, 15); }
  for (let i = 0; i < n; i++) { const x = b.x + (i + 0.5) / n * b.w, y = surf(b, x); R(ctx, "#030509", x - 5, y - 1, 9, 6); R(ctx, W2, x - 4, y, 7, 4); R(ctx, i % 3 ? W1 : W2, x - 4, y, 7, 3); R(ctx, WH, x - 4, y, 7, 1); if (i % 3 === 1) { R(ctx, TH.moss[1], x - 4, y, 5, 2); R(ctx, TH.moss[2], x - 4, y, 4, 1); R(ctx, TH.moss[1], x - 3, y + 4, 1, 5); R(ctx, TH.moss[2], x, y + 4, 1, 3); } }
  post(b.x - 2, b.y); post(b.x + b.w + 2, b.y + (b.dy || 0));
}
function drawGate(x, y) {
  const open = !boss || boss.dead, c = open ? "110,255,200" : "255,70,80";
  for (let k = 0; k < 2; k++) { const px = x - 8 + k * 32; R(ctx, TH.lo, px - 1, y - 16, 10, 48); R(ctx, TH.st[1], px, y - 16, 8, 48); R(ctx, TH.hi, px, y - 16, 2, 48); for (let i = 0; i < 48; i += 8) R(ctx, TH.lo, px, y - 16 + i, 8, 1); R(ctx, TH.st[3], px - 2, y - 19, 12, 4); R(ctx, `rgb(${c})`, px + 3, y - 6 + Math.round(Math.sin(time * 0.05 + k)), 2, 4); }
  for (let i = 0; i < 20; i++) { const a = i / 19 * Math.PI, px = x + 12 - Math.cos(a) * 18, py = y - 18 - Math.sin(a) * 15; R(ctx, TH.st[i % 4], px - 3, py - 3, 7, 7); R(ctx, TH.hi, px - 3, py - 3, 6, 1); }
  for (let j = 0; j < 46; j++) { const hw = j < 13 ? Math.sqrt(169 - (13 - j) * (13 - j)) : 12; const wv = Math.sin(j * 0.35 - time * 0.08) * 0.14; ctx.fillStyle = `rgba(${c},${(open ? 0.42 : 0.16) + wv})`; ctx.fillRect(Math.round(x + 12 - hw), y - 14 + j, Math.round(hw * 2), 1); }
  if (!open) for (let i = 0; i < 4; i++) R(ctx, "#171b26", x + 1 + i * 6, y - 10, 2, 42);
  else if (time % 5 === 0) particles.push({ x: x + Math.random() * 24, y: y + 30, vx: 0, vy: -0.7, life: 45, color: "#a8ffe0", size: 1, g: 0, glow: 1 });
  light(x + 12, y + 8, 80, c, open ? 0.9 : 0.5);
}
function kingSprite() {
  if (player.lock > 4 && player.invuln > 0) return KING.hurt[0];
  if (player.dashTimer > 0) return KING.dash[0];
  if (player.atkTimer > 0) return player.pogoMode ? KING.pogo[0] : KING.atk[player.atkTimer > 6 ? 0 : player.atkTimer > 3 ? 1 : 2];
  if (!player.onGround) return player.vy < 0 ? KING.jump[0] : KING.fall[(time >> 2) % 2];
  if (Math.abs(player.vx) > 0.5) return KING.run[Math.floor(player.run) % 8];
  return KING.idle[[0,0,1,1,2,2,3,3,4,4,0,0,1,2,3,4,0,5][(time >> 3) % 18]];
}
function drawSword(a, len) {                       // ostrze w dłoni, kąt liczony od przodu
  const f = player.facing, hx = player.x + 6 + f * 5, hy = player.y + 17, c = Math.cos(a) * f, s = Math.sin(a), col = getAttackColor();
  const sh = getCurrentSword().shape; if (sh === "lance") len += 6; if (sh === "axe") len += 2;
  line(ctx, "#05060c", hx, hy + 1, hx + c * len, hy + 1 + s * len, 2);
  line(ctx, col, hx + c * 3, hy + s * 3, hx + c * (len - 5), hy + s * (len - 5), 2); line(ctx, "#ffffff", hx + c * 4, hy + s * 4, hx + c * len, hy + s * len);
  line(ctx, "#e8a92e", hx + c * 3 - s * 3, hy + s * 3 + c * f * 3 * f, hx + c * 3 + s * 3, hy + s * 3 - c * 3, 1); R(ctx, "#6b4527", hx, hy, 2, 2);
  if (sh === "axe") { const ax = hx + c * (len - 4), ay = hy + s * (len - 4); line(ctx, "#05060c", ax, ay, ax - s * f * 7, ay + c * f * 7, 4); line(ctx, col, ax, ay, ax - s * f * 6, ay + c * f * 6, 2); }
  else if (sh === "lantern") { blob(ctx, "#baffec", hx + c * 2, hy + s * 2, 1.6, 1.6); light(hx, hy, 26, "120,255,230", 0.5); }
  else if (sh === "flame" && time % 3 === 0) particles.push({ x: hx + c * len * Math.random(), y: hy + s * len * Math.random(), vx: 0, vy: -0.5, life: 10, color: "#ffb35c", size: 1, g: 0, glow: 1 });
}
function drawKing() {
  const spr = kingSprite(), cx = Math.floor(player.x + 6), cy = Math.floor(player.y + 24), q = 1 - player.atkTimer / 9;
  let a = 2.45, len = 18;
  if (player.atkTimer > 0) { len = 23; a = player.pogoMode ? 1.57 : player.combo === 2 ? 1.2 - q * 2.4 : -1.5 + q * (player.combo === 3 ? 3 : 2.5); }
  else if (player.dashTimer > 0) a = 2.9; else if (!player.onGround) a = player.vy < 0 ? 2.2 : 3.4; else if (Math.abs(player.vx) > 0.5) a = 2.75 + Math.sin(player.run * 0.8) * 0.12;
  const out = player.atkTimer > 0 || player.drawn > 8; if (player.atkTimer === 0 && out) { a = 0.75 + (48 - player.drawn) * 0.012; len = 20; }
  ctx.save(); ctx.translate(cx, cy); ctx.scale(player.facing * player.squashX, player.squashY); ctx.drawImage(spr, -16, -31 - KT); ctx.restore();
  drawSheath(out); if (out) drawSword(a, len);
}
function tintKing() { if (!tintCache) { const o = tintCache = mkC(32, 32 + KT), q = o.getContext("2d"); q.drawImage(KING.dash[0], 0, 0); q.globalCompositeOperation = "source-in"; q.fillStyle = "#c58cff"; q.fillRect(0, 0, 32, 32); } return tintCache; }
function drawSlash() {                              // pikselowy półksiężyc cięcia
  const q = 1 - player.atkTimer / 9, reach = getReach(), col = getAttackColor(), f = player.facing, big = player.combo === 3, pogo = player.pogoMode;
  const cx = player.x + 6, cy = player.y + (pogo ? 18 : 12), rad = pogo ? 19 : reach * 0.95, span = big ? 1.5 : 1.15, up = player.combo === 2 ? -1 : 1, th = (big ? 8 : 6) * (1 - q * 0.75);
  for (let a = -span; a <= span; a += 0.75 / rad) {
    const p = (a * up + span) / (2 * span); if (p > q * 1.9 + 0.2 || p < q * 1.5 - 0.75) continue;
    const t = th * Math.cos(a / span * 1.5), ang = pogo ? Math.PI / 2 + a : a;
    for (let k = 0; k < t; k++) R(ctx, k < 1 ? "#ffffff" : k < t * 0.45 ? "#f4fbff" : col, cx + Math.cos(ang) * (rad - k) * (pogo ? 1 : f), cy + Math.sin(ang) * (rad - k) * (pogo ? 1 : 0.8));
  }
  light(cx + (pogo ? 0 : f * reach * 0.7), cy + (pogo ? 14 : 0), 62, "235,245,255", 0.8 * (1 - q));
}
function shadowAt(x, y, w) { ctx.fillStyle = "rgba(2,4,8,0.42)"; ctx.fillRect(Math.round(x - w / 2), y, w, 2); ctx.fillRect(Math.round(x - w / 2 + 2), y + 2, w - 4, 1); }

const RAINC = [0.17, 0.23, 0.29, 0.35, 0.38].map(a => `rgba(170,205,250,${a})`);
function drawAO() {                                 // ambient occlusion: miękkie zaciemnienie wokół brył
  const g = aoA.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W / 4, 68); g.fillStyle = "#020409"; g.scale(0.25, 0.25); g.translate(-camX, 0);
  for (const p of platforms) if (p.x < camX + W + 30 && p.x + p.w > camX - 30) { if (p.kind === "rope") for (let x = 0; x < p.w; x += 8) g.fillRect(p.x + x, surf(p, p.x + x), 8, 5); else g.fillRect(p.x - 2, p.y, p.w + 4, p.kind === "stone" ? 14 : p.h); }
  for (const p of movingPlatforms) g.fillRect(p.x - 2, p.y, p.w + 4, p.h);
  for (const b of barrels) if (!b.broken) g.fillRect(b.x, b.y, 14, 16); for (const c of chests) g.fillRect(c.x, c.y, 18, 13); for (const e of enemies) g.fillRect(e.x, e.y, e.w, e.h); g.fillRect(gateX - 8, GROUND_BASE - 48, 40, 48); if (isCamp()) g.fillRect(forgeX - 4, GROUND_BASE - 46, 62, 46);
  if (boss && !boss.dead) g.fillRect(boss.x, boss.y, boss.w, boss.h); g.fillRect(player.x - 1, player.y + 2, 14, 22);
  const h = aoB.getContext("2d"); h.clearRect(0, 0, W / 8, 34); h.drawImage(aoA, 0, 0, W / 8, 34);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; ctx.globalAlpha = 0.3; if (MOBILE) { const c = drawAO.c && drawAO.c.width === aoB.width ? drawAO.c : (drawAO.c = mkC(aoB.width, 34)), q = c.getContext("2d"); q.globalAlpha = 1; q.clearRect(0, 0, c.width, 34); q.globalAlpha = 0.34; [[-0.6, 0], [0.6, 0], [0, 1.1], [0, -0.5]].forEach(([x, y]) => q.drawImage(aoB, x, y)); ctx.globalAlpha = 1; ctx.drawImage(c, 0, 0, W, 272); } else [[-5, 0], [5, 0], [0, 9], [0, -4]].forEach(([x, y]) => ctx.drawImage(aoB, x, y, W, 272)); ctx.restore();
}
function drawFall([wx, y0, y1, w], o, n) {           // wodospad (w czerwonych krainach: lawa)
  const red = themeName() === "red", C = red ? ["#6b2414", "#b5421c", "#ff9a3c"] : [mix(TH.far, TH.glow, 0.12), mix(TH.far, TH.glow, 0.28), mix(TH.far, TH.glow, 0.55)];
  for (const x of [wx - o, wx - o + BGW]) { if (x < -20 || x > W + 20) continue;
    for (let i = 0; i < w; i++) for (let y = y0; y < y1; y += 3) { const k = (y * 0.7 - time * (red ? 0.5 : 1.6) + i * 37 + (i * i * 13)) % 23; R(ctx, C[(k + 23) % 23 < 4 ? 2 : (k + 23) % 23 < 12 ? 1 : 0], x + i, y, 1, 3); }
    for (let k = 0; k < 7; k++) { const a = (time * 0.03 + k * 0.37) % 1; ctx.globalAlpha = (1 - a) * 0.5; R(ctx, C[2], x + w / 2 + Math.sin(k * 5) * (4 + a * 9), y1 - 4 - a * 7, 2, 1); } ctx.globalAlpha = 1;
    light(camX + x + w / 2, y1 - 8, red ? 58 : 34, red ? "255,120,50" : TH.glowRGB, red ? 0.6 : 0.3); }
}
function drawRays() {
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 2; i++) { const x = ((i * 390 - camX * 0.55) % 760 + 760) % 760 - 120, a = 0.035 + 0.02 * Math.sin(time * 0.009 + i * 2), w = 24 + (i * 17) % 30, gr = ctx.createLinearGradient(0, 0, 0, 235); gr.addColorStop(0, `rgba(${TH.haze},${a * (state.settings.bright ? 2 : 1.4)})`); gr.addColorStop(1, `rgba(${TH.haze},0)`); ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + w, 0); ctx.lineTo(x + w * 2 + 70, 235); ctx.lineTo(x + 50, 235); ctx.fill(); }
  ctx.globalCompositeOperation = "source-over";
}
// ---------- PRZEJŚCIE KRAIN: tło nowej krainy rysowane obok i wycinane miękką maską ----------
const bioC = {};
function bioCan(k, w, h) { let c = bioC[k]; if (!c || c.canvas.width !== w || c.canvas.height !== h) { const cv = mkC(w, h); c = bioC[k] = cv.getContext("2d"); c.imageSmoothingEnabled = false; } return c; }
function bgPass(t) {                                // niebo i 4 warstwy krainy t na osobnym płótnie
  const g = bioCan(0, W, H), B = getBG(t); g.globalCompositeOperation = "source-over"; g.drawImage(B.sky, 0, 0);
  for (let i = 0; i < 4; i++) { const l = B.l[i], o = Math.floor(camX * [0.08, 0.2, 0.38, 0.6][i]) % BGW; g.drawImage(l, -o, 0); if (o > BGW - W) g.drawImage(l, BGW - o, 0); }
  return g;
}
function bioMask(g, ex, inv, h = H) {                // zostawia nową krainę na prawo od granicy ex (inv: starą na lewo); pikselowe schodki co 4 px
  const gr = g.createLinearGradient(ex - BIO_EDGE, 0, ex + BIO_EDGE, 0); gr.addColorStop(0, inv ? "#000" : "rgba(0,0,0,0)"); gr.addColorStop(1, inv ? "rgba(0,0,0,0)" : "#000");
  g.globalCompositeOperation = "destination-in"; g.fillStyle = gr; g.fillRect(0, 0, W, h); g.globalCompositeOperation = "source-over";
}
function bioWipe(g, ex) { bioMask(g, ex, false); ctx.drawImage(g.canvas, 0, 0); }

// ---------- MGŁA PRZY ZIEMI: dwa pasy pikselowej mgły, z tyłu i przed światem ----------
const mistC = {};
function mistStrip(t) {                             // pas mgły w barwie krainy: rysowany w 1/4 rozdzielczości i powiększany bez wygładzania
  if (mistC[t]) return mistC[t]; const w = BGW / 4, h = 26, s = mkC(w, h), g = s.getContext("2d"), r = rng(t.length * 97 + 5), c = THEMES[t].haze;
  for (let i = 0; i < 60; i++) { const x = r() * w, y = 10 + r() * 12, rx = 7 + r() * 18, gr = g.createRadialGradient(x, y, 0, x, y, rx); gr.addColorStop(0, `rgba(${c},${0.26 + r() * 0.16})`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; for (const dx of [-w, 0, w]) { g.save(); g.translate(dx, 0); g.fillRect(x - rx, y - rx, rx * 2, rx * 2); g.restore(); } }
  const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, "rgba(0,0,0,0)"); k.addColorStop(0.45, "#000"); g.globalCompositeOperation = "destination-in"; g.fillStyle = k; g.fillRect(0, 0, w, h);
  const o = mkC(BGW, h * 4), q = o.getContext("2d"); q.imageSmoothingEnabled = false; q.drawImage(s, 0, 0, BGW, h * 4); return mistC[t] = o;
}
function drawMist(front) {
  if (!state.settings.weather) return; const m = biomeMix(), lvl = curL(), sets = bioOn() ? [[lvl.theme, 1 - m], [lvl.theme2, m]] : [[lvl.theme, 1]];
  const par = front ? 1.25 : 0.7, drift = time * (front ? 0.35 : 0.18), y = front ? H - 70 : H - 120, a = front ? 0.6 : 1, o = Math.floor((camX * par + drift) % BGW);
  for (const [t, k] of sets) { if (k < 0.02) continue; const s = mistStrip(t); ctx.globalAlpha = a * k * (0.85 + Math.sin(time * 0.01 + (front ? 2 : 0)) * 0.15); ctx.drawImage(s, -o, y); if (o > BGW - W) ctx.drawImage(s, BGW - o, y); }
  ctx.globalAlpha = 1;
}
function drawFog(near) {
  if (!state.settings.weather) return;
  const s = getFog(themeName()); ctx.imageSmoothingEnabled = true;
  for (const f of fogClouds) if (f.par > 0.7 === near) { const x = ((f.x - camX * f.par) % (W + 290) + W + 290) % (W + 290) - 280; ctx.globalAlpha = f.a * (near ? 0.45 : 0.8); ctx.drawImage(s, x, f.y, f.w, f.h); }
  ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false;
}

function draw() {
  const lvl = curL(), fx = state.settings.fx; lights = []; TH = THEMES[themeName()];
  const ex = bioOn() ? biomeEdge() : 1e9, T1 = ex < -BIO_EDGE ? lvl.theme2 : lvl.theme, wipe = bioOn() && ex > -BIO_EDGE && ex < W + BIO_EDGE;      // wipe: granica krain jest na ekranie
  ctx.drawImage(getBG(T1).sky, 0, 0);
  if (flash > 0.02) { ctx.fillStyle = `rgba(190,215,255,${flash * 0.3})`; ctx.fillRect(0, 0, W, H); }
  for (let i = 0; i < 4; i++) { const l = getBG(T1).l[i], pr = [0.08, 0.2, 0.38, 0.6][i], o = Math.floor(camX * pr) % BGW; ctx.drawImage(l, -o, 0); if (o > BGW - W) ctx.drawImage(l, BGW - o, 0); l.falls.forEach(f => drawFall(f, o, i)); if (i === 2 && !wipe) { drawRays(); drawFog(false); } }
  if (wipe) { bioWipe(bgPass(lvl.theme2), ex); drawRays(); drawFog(false); }          // całe tło nowej krainy na wierzch, z miękką maską: zero prześwitów
  if (!flood) drawMist(false);

  ctx.save();
  ctx.translate(-Math.floor(camX) + Math.round((Math.random() - 0.5) * shake), Math.round((Math.random() - 0.5) * shake));
  for (const p of props) if (onScr(p.x, 40)) { if (p.t === "col") ctx.drawImage(p.c, Math.round(p.x - 27), p.y - p.c.height + 5); else { ctx.drawImage(SPR.lamp, Math.round(p.x - 7), p.y - 43); const fl = Math.sin(time * 0.13 + p.x) * 0.06 + Math.sin(time * 0.37 + p.x) * 0.04; light(p.x + 9, p.y - 28, 78, TH.key, 0.85 + fl); } }
  if (fx && quality() < 2) drawAO();
  for (const p of platforms) if (p.kind === "slab" && !p.ledge && p.x < camX + W && p.x + p.w > camX) [8, p.w - 11].forEach(o => drawChain(p.x + o, 0, p.y + 1));
  for (const s of saws) if (s.hang && onScr(s.x)) drawChain(s.x - 1, 0, s.y - 2);
  if (isCamp()) drawForge(forgeX, GROUND_BASE - 28); drawGate(gateX, GROUND_BASE - 32);
  for (const v of vines) if (onScr(v.x)) drawVine(v); TH = THEMES[themeName()];
  { const x0 = Math.floor(camX / BGW) * BGW; if (flood) {} else if (!wipe) { const cl = getBG(T1).ceil; ctx.drawImage(cl, x0, -1); ctx.drawImage(cl, x0 + BGW, -1); }
    else { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); for (const [t, inv] of [[lvl.theme, true], [lvl.theme2, false]]) { const g = bioCan(1 + (inv ? 1 : 0), W, 66), cl = getBG(t).ceil, o = x0 - Math.floor(camX); g.clearRect(0, 0, W, 66); g.drawImage(cl, o, -1); g.drawImage(cl, o + BGW, -1); bioMask(g, ex, inv, 66); ctx.drawImage(g.canvas, 0, 0); } ctx.restore(); } }      // strop
  for (const p of plants) if (!p.front && onScr(p.x)) drawPlant(p); TH = THEMES[themeName()];
  if (flood) drawRoof();
  for (const p of platforms) if (p.img && !p.off && p.x < camX + W + 10 && p.x + p.w > camX - 10) { ctx.drawImage(p.img, Math.round(p.x) - PAD + (p.cr ? (time >> 1) % 2 : 0), p.y - PAD + (p.cr > 20 ? 1 : 0)); if (p.kind === "crumble") { R(ctx, "#05060c", p.x + 10, p.y + 2, 1, 7); R(ctx, "#05060c", p.x + 11, p.y + 6, 4, 1); R(ctx, "#05060c", p.x + 24, p.y + 3, 1, 8); R(ctx, "#05060c", p.x + 20, p.y + 5, 4, 1); } }
  for (const s of springs) if (onScr(s.x)) drawSpring(s);
  for (const b of bridges) if (b.kind === "rope" && b.x < camX + W + 10 && b.x + b.w > camX - 10) drawRope(b);
  for (const p of movingPlatforms) if (onScr(p.x, 60)) { ctx.drawImage(p.img, Math.round(p.x) - PAD, Math.round(p.y) - PAD); light(p.x + 25, p.y + 8, 44, TH.glowRGB, 0.6); }

  for (const b of barrels) if (!b.broken && onScr(b.x)) { shadowAt(b.x + 7, b.y + 15, 18); ctx.drawImage(SPR.barrel, Math.round(b.x - 2), b.y - 2); }
  for (const s of spawners) if (onScr(s.x)) drawSpawner(s);
  for (const c of chests) if (onScr(c.x)) { shadowAt(c.x + 9, c.y + 12, 22); ctx.drawImage(SPR.chest[c.opened ? 1 : 0], Math.round(c.x - 3), c.y - 7); light(c.x + 9, c.y + 3, c.opened ? 40 : 24, "255,210,110", 0.6); }
  for (const c of coinsList) if (!c.collected && onScr(c.x)) { const bob = c.vy ? 0 : Math.sin(time * 0.08 + c.x) * 1.5; ctx.drawImage(SPR.coin[(time + Math.floor(c.x) >> 3) % 4], Math.round(c.x - 4), Math.round(c.y - 4 + bob)); light(c.x, c.y, 15, "255,215,110", 0.45); }
  drawLoot(); drawGearPops();
  for (const o of soulOrbs) { liquidBlob(ctx, Math.round(o.x), Math.round(o.y), 6, time + o.x * 0.1, LIQ_SOUL); light(o.x, o.y, 46, "190,255,235", 1); }
  for (const s of saws) if (onScr(s.x)) { if (!s.hang) shadowAt(s.x, s.y + 7, 26); ctx.drawImage(SPR.saw[Math.floor(s.angle) % 3], Math.round(s.x - 15), Math.round(s.y - 15)); light(s.x, s.y - 4, 34, "225,235,255", 0.7); }
  for (const z of hazards) if (onScr(z.x, 60)) drawHazard(z);
  for (const e of enemies) if (onScr(e.x)) drawFoe(e);
  if (flood) drawFloodLife();
  if (boss && !boss.dead) drawBoss(boss);
  for (const s of shots) if (onScr(s.x, 60)) drawShot(s);
  for (const a of player.afterimages) { ctx.globalAlpha = a.life * 0.055; ctx.save(); ctx.translate(Math.floor(a.x + 6), Math.floor(a.y + 24)); ctx.scale(a.facing, 1); ctx.drawImage(tintKing(), -16, -31 - KT); ctx.restore(); ctx.globalAlpha = 1; }
  light(player.x + 6, player.y + 10, 96, "235,228,205", 0.62);
  drawGhost();
  if (player.onGround) shadowAt(player.x + 6, Math.round(player.y + 23), 18);
  if (player.invuln === 0 || player.invuln % 6 < 4) drawKing();
  if (player.atkTimer > 0) drawSlash();
  for (const w of waves) { for (let y = -9; y <= 9; y++) { const k = Math.sqrt(1 - y * y / 90) * 8 * Math.sign(w.vx); R(ctx, w.color, w.x + 6 + Math.min(k, k - 5 * Math.sign(w.vx)), w.y + 6 + y, 5, 1); R(ctx, "#fff", w.x + 6 + k, w.y + 6 + y, 2, 1); } light(w.x + 6, w.y + 6, 60, "225,240,255", 0.9); }
  for (const p of plants) if (p.front && onScr(p.x)) drawPlant(p); TH = THEMES[themeName()];
  for (const p of particles) { R(ctx, p.color, p.x, p.y, p.size, p.size); if (p.glow && p.size === 2) light(p.x, p.y, 13, "255,235,200", 0.4); }
  if (flood) drawWater();
  ctx.restore();

  if (quality() < 1 && !flood) drawFog(true);
  if (quality() < 2 && !flood) drawMist(true);
  for (const m of motes) { const x = ((m.x - camX * m.z * 0.6) % W + W) % W, a = 0.35 + Math.sin(time * 0.04 + m.ph) * 0.3; if (a > 0.1) { ctx.globalAlpha = a; R(ctx, TH.mote, x, m.y, m.z > 1.15 ? 2 : 1, m.z > 1.15 ? 2 : 1); } } ctx.globalAlpha = 1;
  if (state.settings.weather && lvl.rain) for (const d of rainDrops) { ctx.fillStyle = RAINC[d.z * 4 | 0]; const l = 4 + d.z * 5 | 0; ctx.fillRect(d.x | 0, d.y | 0, 1, l); ctx.fillRect((d.x | 0) + 1, (d.y | 0) - l, 1, l); }
  compose(fx);
  if (activeModal === "editorModal") { drawEditor(); if (toastT > 0) text(toastMsg, W / 2, 60, 10, toastCol, clamp(toastT / 30, 0, 1), "center"); } else if (activeModal !== "startModal" && activeModal !== "mapsModal" && !(activeModal === "look" && lookFrom === "startModal")) { drawKetchup(); drawHud(lvl); drawHitboxes(); }
}

// post-processing: światło, bloom, korekcja barw, winieta, ziarno
function compose(fx) {
  if (MOBILE && fx && !TOUCH.slowRead) { fastCompose(); } else {
  view.globalCompositeOperation = "source-over"; view.globalAlpha = 1; view.imageSmoothingEnabled = false;
  view.drawImage(scene, 0, 0);
  if (fx) {
    const k = (custom && custom.edit ? 2 : state.settings.bright ? 1.6 : 1) + flash * 0.5, m = biomeMix(), amb = parkour ? THEMES[curL().theme].amb.map((v, i) => v + (THEMES[curL().theme2].amb[i] - v) * m) : TH.amb, A = amb.map(v => Math.min(255, Math.round(v * k)));
    lmx.globalCompositeOperation = "source-over"; lmx.globalAlpha = 1; lmx.fillStyle = `rgb(${A})`; lmx.fillRect(0, 0, W / 2, 135); lmx.globalCompositeOperation = "lighter";
    for (const [x, y, r, rgb, a] of lights) { lmx.globalAlpha = clamp(a, 0, 1); lmx.drawImage(lightSprite(rgb), (x - Math.floor(camX) - r) / 2, (y - r) / 2, r, r); }
    view.imageSmoothingEnabled = true; view.globalCompositeOperation = "multiply"; view.drawImage(lm, 0, 0, W, H);
    if (quality() < 2) {
    // bloom: tylko najjaśniejsze miejsca, rozmyte
    const g = bl1.getContext("2d"); g.globalCompositeOperation = "copy"; g.drawImage(canvas, 0, 0, 120, 68); g.globalCompositeOperation = "multiply"; g.drawImage(bl1, 0, 0); g.drawImage(bl1, 0, 0);
    const h = bl2.getContext("2d"); h.globalCompositeOperation = "copy"; h.drawImage(bl1, 0, 0, 60, 34);
    view.globalCompositeOperation = "lighter"; view.globalAlpha = 0.36; view.drawImage(bl1, 0, 0, W, 272); view.globalAlpha = MOBILE ? 0.4 : 0.17; (MOBILE ? [[0, 0]] : [[-6, 0], [6, 0], [0, 6], [0, -6]]).forEach(([x, y]) => view.drawImage(bl2, x, y, W, 272));
    }
    view.globalAlpha = 1; view.globalCompositeOperation = "soft-light"; view.fillStyle = TH.tint; view.fillRect(0, 0, W, H);
    view.globalCompositeOperation = "source-over"; view.drawImage(vignette, 0, 0); if (grain.length) view.drawImage(grain[(time >> 2) % 3], 0, 0); view.imageSmoothingEnabled = false;
  }
  }
  gradeView();
  if (flood && activeModal !== "startModal") drawDark();
  const low = activeModal === "startModal" ? 0 : player.hp === 1 ? 0.22 + Math.sin(time * 0.06) * 0.08 : 0, hv = Math.max(low, hurtT / 34 * 0.25);
  if (hv > 0) { view.globalAlpha = hv; view.drawImage(redVig, 0, 0); view.globalAlpha = 1; }
  if (fade > 0) { view.fillStyle = `rgba(3,5,8,${fade})`; view.fillRect(0, 0, W, H); }
}
function drawHud(lvl) {
  view.save(); view.translate(Math.round(TOUCH.safe), 0);
  if (MOBILE) { if (!drawHud.c || time % 3 === 0) { const c = drawHud.c || (drawHud.c = mkC(42, 42)), q = c.getContext("2d"); q.clearRect(0, 0, 42, 42); drawVial(q, 21, 21, 15); } view.drawImage(drawHud.c, 2, 2); } else drawVial(view, 23, 23, 15);
  for (let i = 0; i < player.maxHp; i++) view.drawImage(SPR.mask[i < player.hp ? 1 : 0], 46 + i * 14, 8);
  view.drawImage(SPR.coin[0], 47, 26); text(custom ? custom.got + "/" + custom.total : String(state.coins), 58, 34, 10, "#ffe27a"); view.restore();
  if (boss && !boss.dead && Math.abs(player.x - boss.x) < 320) { text(boss.name.toUpperCase() + ", " + boss.title, W / 2, 246, 9, "#f3ead2", 1, "center"); R(view, "#05070b", W / 2 - 132, 250, 264, 9); R(view, "#8f6a2a", W / 2 - 131, 251, 262, 7); R(view, "#1a0d14", W / 2 - 130, 252, 260, 5); const w = Math.max(0, Math.round(boss.hp / boss.maxHp * 260)); R(view, "#b3203c", W / 2 - 130, 252, w, 5); R(view, "#ff6a7a", W / 2 - 130, 252, w, 1); }
  if (boss && !boss.dead && boss.intro > 0 && !paused) {      // przedstawienie bossa
    const a = clamp(Math.min((170 - boss.intro) / 18, boss.intro / 40), 0, 1); view.globalAlpha = a * 0.55; R(view, "#020308", 0, 66, W, 50); view.globalAlpha = a; R(view, "#b3203c", 0, 66, W, 1); R(view, "#b3203c", 0, 115, W, 1);
    text(boss.name.toUpperCase(), W / 2, 95, 24, "#fff3da", a, "center"); text(boss.title, W / 2, 109, 9, "#ff8a96", a, "center"); }
  if (parkour) { const s = runT / 60; text(s.toFixed(1) + " s", W / 2, 16, 11, s < 32 ? "#ffd24a" : s < 48 ? "#dfe7f2" : "#d08a52", 1, "center"); }
  if (!paused && atGate()) {                         // podpowiedź nad portalem
    const x = clamp(gateX + 12 - camX, 70, W - 70), y = GROUND_BASE - 78 + Math.round(Math.sin(time * 0.08)); R(view, "#05070b", x - 50, y - 12, 100, 17); R(view, "#3f7a5e", x - 49, y - 11, 98, 15); R(view, "#0e1a18", x - 48, y - 10, 96, 13);
    R(view, "#05070b", x - 43, y - 9, 9, 11); R(view, "#dfe9e3", x - 42, y - 8, 7, 9); R(view, "#8dffd0", x - 42, y - 8, 3, 4); R(view, "#05070b", x - 39, y - 8, 1, 4); R(view, "#05070b", x - 42, y - 4, 7, 1);      // myszka z lewym przyciskiem
    text(MOBILE ? "Atak: Wejdź" : "lub E: Wejdź", x + 8, y + 1, 9, "#eafff5", 1, "center"); }
  if (custom) text((runT / 60).toFixed(1) + " s" + (custom.from === null ? "   " + Math.min(3, custom.map.wins) + "/3" : "   test"), W / 2, 16, 11, "#f5efdc", 1, "center");
  if (toastT > 0) text(toastMsg, W / 2, 46, 11, toastCol, clamp(toastT / 30, 0, 1), "center");
  if (titleT > 0 && !paused) { const a = clamp(Math.min((190 - titleT) / 30, titleT / 45), 0, 1), n = lvl.name.split(". "); text((state.ng ? "NOWA GRA +" + state.ng + " · " : "") + (custom ? "TWOJA MAPA" : parkour ? "PRZEPRAWA" : flood ? "ZALANE JASKINIE" : "ROZDZIAŁ " + n[0]), W / 2, 78, 10, TH.glow, a, "center"); text(n[1], W / 2, 98, 20, "#f5efdc", a, "center"); view.globalAlpha = a; R(view, "#c98a2b", W / 2 - 60 * a, 106, 120 * a | 0, 1); R(view, "#ffe27a", W / 2 - 2, 105, 4, 3); if (flood) text(MOBILE ? "Nurkuj gałką w dół, wypływaj skokiem. Pilnuj powietrza." : "Nurkuj klawiszem S, wypływaj skokiem. Pilnuj powietrza.", W / 2, 124, 9, "#f5efdc", a, "center"); if (parkour) text("Im szybciej, tym więcej monet. Upadek nie zabiera życia.", W / 2, 124, 9, "#f5efdc", a, "center"); const sk = parkour || flood ? 0 : clamp(1 + Math.floor(diff() / 3), 1, 5); if (!flood && !parkour) for (let k = 0; k < 5; k++) { const x = W / 2 - 27 + k * 11, c = k < sk ? "#f3ead2" : "#2b2f3c"; R(view, c, x, 114, 8, 5); R(view, c, x + 1, 113, 6, 1); R(view, c, x + 2, 119, 4, 2); R(view, "#0a0d14", x + 1, 115, 2, 2); R(view, "#0a0d14", x + 5, 115, 2, 2); } view.globalAlpha = 1; }
}

// ---------- 8. INTERFEJS ----------
