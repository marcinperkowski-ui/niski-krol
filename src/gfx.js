
// ---------- MIECZ: w pochwie na złotym pasku, w dłoni tylko podczas walki ----------
function sheathDraw(g, hx, hy, a, f, S, empty) {     // pochwa na dowolnym płótnie (gra i podgląd w Wygląd)
  const c = -Math.cos(a) * f, s = Math.sin(a), L = 12, P = (d, n) => [hx + c * d - s * n * f, hy + s * d + Math.abs(c) * n];
  const ln = (col, a0, a1, n, t) => { const p = P(a0, n), q = P(a1, n); line(g, col, p[0], p[1], q[0], q[1], t); };
  ln("#05060c", -1, L + 1, -1, 4); ln(S.body, 0, L, 0, 2); ln(S.mid, 0, L - 2, 0, 1); ln(S.m1, L - 2, L, 0, 2); ln(S.m2, 0, 1, 0, 2); ln(S.m1, 6, 6, 0, 2);
  if (S.kind === "q_orn") { ln(S.m1, 3, 3, 0, 2); ln(S.m2, 9, 9, 0, 1); } else if (S.kind === "q_bone") [2, 4, 8, 10].forEach(d => ln(S.m1, d, d, 1, 1)); else if (S.kind === "q_leath") ln(S.hi, 1, L - 3, -1, 1);
  if (!empty) { ln("#05060c", -7, -1, -1, 3); ln("#7b5230", -6, -2, 0, 1); ln("#ffe27a", -7, -7, 0, 2); const q = P(-1, -2), h = P(-1, 3); line(g, "#e8a92e", q[0], q[1], h[0], h[1]); const j = P(-2, 0); R(g, getAttackColor(), j[0], j[1]); return j; }
}
function drawSheath(empty) {                         // pochwa wisi na biodrze i buja się w biegu
  const f = player.facing, run = player.onGround && Math.abs(player.vx) > 0.5, sw = run ? Math.sin(player.run * 1.57) * 0.16 : Math.sin(time * 0.04) * 0.04, a = player.onGround ? 0.3 + sw : clamp(0.3 - player.vy * 0.09, -0.15, 0.8);
  const bob = Math.round((player.squashY - 1) * -6), j = sheathDraw(ctx, player.x + 6 + f * 3, player.y + 17 + bob, a, f, sheathStyle(), empty);
  if (j && player.drawn === 0 && (time % 190) < 6) R(ctx, "#fff", j[0] - 1, j[1], 3, 1);
  R(ctx, "#ffe27a", player.x + 5 + f, player.y + 17 + bob, 2, 2);                  // klamra
}

// ---------- KUŹNIA W ŚWIECIE ----------
const smithFrame = i => { const c = mkC(36, 36), g = c.getContext("2d"), up = [0, 1, 0.5, 0][i], K = ["#8a5540", "#b97a58", "#d99a74"], A = ["#3a2414", "#5a3a22", "#7b5230"], B = ["#9c4420", "#c95f2e", "#e8904e"];      // krępy kowal z zaplecioną brodą, twarzą w prawo
  R(g, "#1c1622", 9, 31, 7, 4); R(g, "#1c1622", 18, 31, 7, 4); R(g, "#3a2f3c", 10, 31, 5, 1); R(g, "#3a2f3c", 19, 31, 5, 1);                 // buty
  R(g, "#2e2838", 11, 26, 5, 5); R(g, "#2e2838", 18, 26, 5, 5); R(g, "#463e52", 11, 26, 2, 5);                                                   // spodnie
  blob(g, K[0], 9, 19, 3, 5); blob(g, K[1], 9, 18, 2, 3); R(g, A[0], 7, 22, 5, 2); blob(g, K[0], 9, 25, 2.5, 2);                                  // tylna ręka z karwaszem
  blob(g, K[0], 17, 18, 8, 6); blob(g, K[1], 16, 16, 6, 4);                                                                                       // barki
  R(g, A[1], 11, 16, 13, 13); R(g, A[2], 11, 16, 3, 13); R(g, A[0], 22, 16, 2, 13); R(g, A[0], 13, 22, 6, 4); R(g, A[2], 13, 22, 6, 1); R(g, "#c9d3e4", 14, 23, 1, 3);     // fartuch z kieszenią i dłutem
  R(g, "#1a0f0c", 10, 25, 15, 2); R(g, "#e0a43a", 16, 25, 3, 2); R(g, "#ffe27a", 16, 25, 1, 1);                                                  // pas ze sprzączką
  blob(g, K[1], 19, 9, 5.5, 5.5); blob(g, K[2], 18, 7, 3.5, 2.5); R(g, "#ffffff", 17, 5, 2, 1); R(g, K[0], 14, 9, 2, 3);                          // łysa głowa
  R(g, "#8d2038", 13, 6, 12, 2); R(g, "#b32742", 13, 6, 10, 1); R(g, "#8d2038", 11, 7, 3, 4); R(g, "#b32742", 11, 7, 1, 3);                      // przepaska
  R(g, "#5a2a18", 20, 8, 4, 1); R(g, "#1a0f10", 21, 9, 2, 2); R(g, "#fff", 22, 9, 1, 1); R(g, K[2], 24, 10, 2, 2); R(g, K[0], 24, 12, 1, 1);    // brew, oko, nos
  for (let y = 0; y < 10; y++) { const w = Math.max(2, 9 - y * 0.75); for (let x = 0; x < w; x++) R(g, B[(x + y + (y > 5 ? 1 : 0)) % 3], 16 + y * 0.35 + x, 12 + y, 1, 1); } R(g, B[0], 15, 12, 2, 4);      // broda
  R(g, "#e0a43a", 19, 22, 3, 1); R(g, B[1], 19, 23, 2, 3); R(g, B[2], 20, 23, 1, 2);                                                              // zaplot z obręczą
  const hx = 27 - up * 4, hy = 21 - up * 16, ex = 23 - up, ey = 18 - up * 6;                                                                        // przednia ręka i młot
  line(g, K[0], 20, 16, ex, ey, 4); line(g, K[1], 20, 15, ex, ey - 1, 2); line(g, K[0], ex, ey, hx, hy, 3); R(g, A[0], (ex + hx) / 2 - 1, (ey + hy) / 2 - 1, 3, 3); blob(g, K[1], hx, hy, 2, 2);
  const tx = hx + 4 - up * 5, ty = hy - 2 - up * 4; line(g, A[2], hx, hy, tx, ty, 2); R(g, "#3b4459", tx - 1, ty - 4, 5, 8); R(g, "#8b97ad", tx - 1, ty - 4, 2, 8); R(g, "#c9d3e4", tx - 1, ty - 4, 1, 8); R(g, "#1d222e", tx + 3, ty - 4, 1, 8);
  return finish(c, 16); };
const SMITH = [0, 1, 2, 3].map(i => smithFrame(i));
let forgeBake = null, forgeTheme = null;
function drawForge(x, y) {                           // x: lewy bok chaty, y: ziemia - 28
  const G = y + 28;
  if (forgeTheme !== TH) { forgeTheme = TH; const c = mkC(84, 86), g = c.getContext("2d"), r = rng(12); g.translate(6, 30);
    for (let yy = 0; yy < 5; yy++) for (let k = -1; k < 6; k++) { const bx = k * 12 + (yy % 2) * 6, x0 = Math.max(2, bx), x1 = Math.min(56, bx + 11); if (x1 > x0) { R(g, pick(r, TH.st), x0, 14 + yy * 8, x1 - x0, 7); g.globalAlpha = 0.5; R(g, TH.hi, x0, 14 + yy * 8, x1 - x0, 1); g.globalAlpha = 1; } R(g, TH.lo, 2, 21 + yy * 8, 54, 1); }
    R(g, "#3c2416", 1, 12, 4, 42); R(g, "#6b4527", 1, 12, 2, 42); R(g, "#3c2416", 53, 12, 4, 42); R(g, "#6b4527", 53, 12, 2, 42);
    for (let k = 0; k < 7; k++) for (let q = -1; q < 11; q++) { const w = 70 - k * 5, x0 = -6 + k * 2.5 + q * 7 + (k % 2) * 3; if (x0 < -6 + k * 2.5 || x0 > -6 + k * 2.5 + w - 5) continue; R(g, ["#7a3f2a", "#8f4d32", "#683424"][(q + k * 2 + 9) % 3], x0, 12 - k * 2, 6, 3); R(g, "#b36a45", x0, 12 - k * 2, 5, 1); }
    R(g, TH.st[2], 38, -26, 12, 28); for (let k = 0; k < 4; k++) R(g, TH.lo, 38, -20 + k * 6, 12, 1); R(g, TH.st[3], 36, -28, 16, 4); R(g, TH.hi, 36, -28, 16, 1); R(g, TH.st[3], 38, -24, 3, 24);
    for (let k = 0; k < 12; k++) R(g, TH.moss[1 + k % 2], -5 + r() * 60, 10 - r() * 10, 3 + r() * 4, 1);
    for (let i = 0; i < 24; i++) { const a = Math.PI * i / 23; R(g, i % 2 ? "#6f6a72" : "#8a8590", 19 - Math.cos(a) * 14, 34 - Math.sin(a) * 12, 4, 4); } R(g, "#6f6a72", 5, 36, 4, 18); R(g, "#6f6a72", 33, 36, 4, 18);
    g.fillStyle = "#0b0709"; for (let yy = 24; yy < 54; yy++) { const hw = yy < 36 ? Math.sqrt(Math.max(0, 144 - (36 - yy) ** 2)) : 12; g.fillRect(21 - hw | 0, yy, hw * 2 | 0, 1); }
    R(g, "#2a1912", 41, 26, 11, 14); R(g, "#ffcf6e", 42, 27, 9, 12); R(g, "#2a1912", 46, 27, 1, 12); R(g, "#2a1912", 42, 32, 9, 1);      // okno
    g.setTransform(1, 0, 0, 1, 0, 0); forgeBake = finish(c, 12); }
  ctx.drawImage(forgeBake, x - 6, G - 84);
  const fl = Math.sin(time * 0.3); for (let i = 0; i < 22; i++) { const h = (13 + Math.sin(i * 0.9 + time * 0.25) * 3 + Math.sin(i * 0.4 - time * 0.17) * 4) * (1 - Math.abs(i - 11) / 14); R(ctx, "#b5321c", x + 10 + i, G - h * 1.3, 1, h * 1.3); R(ctx, "#ff7a2c", x + 10 + i, G - h, 1, h); R(ctx, "#ffe27a", x + 10 + i, G - h * 0.5, 1, h * 0.5); }
  if (time % 12 === 0) particles.push({ x: x + 44, y: G - 84, vx: 0.2, vy: -0.45, life: 70, color: "#59606e", size: 2, g: -0.004 }); if (time % 9 === 0) particles.push({ x: x + 20 + Math.random() * 6, y: G - 16, vx: (Math.random() - 0.3) * 0.8, vy: -1.1, life: 34, color: "#ffb35c", size: 1, g: -0.01, glow: 1 });
  // szyld na łańcuchach
  const sw = Math.round(Math.sin(time * 0.03) * 1); R(ctx, "#3c2416", x - 22, G - 42, 18, 2); R(ctx, "#8b97ad", x - 17 + sw, G - 40, 1, 4); R(ctx, "#8b97ad", x - 8 + sw, G - 40, 1, 4); R(ctx, "#05060c", x - 21 + sw, G - 37, 18, 12); R(ctx, "#6b4527", x - 20 + sw, G - 36, 16, 10); R(ctx, "#9c6a3e", x - 20 + sw, G - 36, 16, 1); R(ctx, "#dfe7f2", x - 16 + sw, G - 34, 7, 3); R(ctx, "#e0a43a", x - 13 + sw, G - 31, 2, 4);
  // kowal przy kowadle
  const t = time % 60, fr = t < 30 ? 2 : t < 44 ? 1 : 0, hit = t > 43 && t < 49; R(ctx, "#05060c", x + 79, G - 10, 11, 10); R(ctx, "#5a3a22", x + 80, G - 9, 9, 9); R(ctx, "#7b5230", x + 80, G - 9, 3, 9); R(ctx, "#05060c", x + 75, G - 17, 20, 8); R(ctx, "#59637a", x + 76, G - 16, 18, 6); R(ctx, "#c9d3e4", x + 76, G - 16, 18, 1); R(ctx, "#59637a", x + 94, G - 15, 4, 2); R(ctx, hit ? "#fff" : "#ff8a2c", x + 79, G - 18, 14, 2); R(ctx, "#ffe27a", x + 81, G - 18, 8, 1);
  ctx.drawImage(SMITH[fr], x + 50, G - 35); if (t === 44) { for (let k = 0; k < 9; k++) particles.push({ x: x + 84, y: G - 19, vx: (Math.random() - 0.5) * 3, vy: -1 - Math.random() * 2, life: 18, color: k % 2 ? "#ffe27a" : "#ff9a3c", size: 1, g: 0.14, glow: 1 }); if (!paused && Math.abs(player.x - x - 60) < 170) tone("square", 1500, 1300, 0.06, 0.025); }
  light(x + 20, G - 12, 84 + fl * 4, "255,130,50", 1); light(x + 46, G - 24, 34, "255,200,110", 0.7); light(x + 85, G - 18, hit ? 60 : 34, "255,170,80", hit ? 1 : 0.6);
}

// ---------- GRZYB-TRAMPOLINA, KRUSZĄCE SIĘ PÓŁKI, ŁAŃCUCHY ----------
// kapelusz trampoliny w barwach krainy: [trzon, cień trzonu, kapelusz, połysk, pas, kropki, światło]
const SPRING_PAL = { void: ["#b9b0db", "#7a70a3", "#24194a", "#5c44a8", "#efe8ff", "#ffffff", "185,145,255"], green: ["#d8cfb8", "#a89c84", "#a3344a", "#d8566a", "#f0e6c8", "#fff0d8", "255,150,170"],
  red: ["#d8c4a8", "#a08a70", "#8a2e12", "#e0682c", "#ffe0b8", "#ffd27a", "255,150,80"], blue: ["#c8d8e8", "#8aa0b8", "#17406e", "#3f8fd0", "#e0f2ff", "#c9f6ff", "130,195,255"] };
function drawSpring(s) { const th = parkour && bioOn() ? (s.x < bioMid() ? parkour.theme : parkour.theme2) : themeKey(TH), P = SPRING_PAL[th] || SPRING_PAL.green, vd = th === "void", q = s.s * 6 * Math.cos(time * 0.9), h = Math.round(11 - q), w = Math.round(13 + q * 0.6), y = s.y;      // trampolina bierze barwy swojej strony przeprawy, bez losowania
  R(ctx, "#05060c", s.x - 5, y - h, 10, h); R(ctx, P[0], s.x - 4, y - h, 8, h); R(ctx, P[1], s.x + 1, y - h, 3, h); blob(ctx, "#05060c", s.x, y - h, w + 1, 6); blob(ctx, P[2], s.x, y - h - 1, w, 5); R(ctx, "#05060c", s.x - w, y - h + 2, w * 2, 3); R(ctx, P[4], s.x - w + 1, y - h + 1, w * 2 - 2, 2); blob(ctx, P[3], s.x - 2, y - h - 3, w * 0.6, 2);
  if (vd) R(ctx, "#dfd4ff", s.x - Math.round(w * 0.55), y - h - 5, Math.round(w * 1.1), 1); [[-7, -2], [1, -4], [7, -1]].forEach(([a, b]) => R(ctx, P[5], s.x + a, y - h + b, 3, 2)); light(s.x, y - 12, 38, P[6], 0.65); }
function drawChain(x, y0, y1) { for (let y = y1 - 5; y > y0 - 5; y -= 5) { const k = ((y1 - y) / 5 | 0) % 2; if (k) { R(ctx, "#0a0d14", x, y, 3, 6); R(ctx, "#7b8698", x + 1, y, 1, 5); } else { R(ctx, "#0a0d14", x - 1, y - 1, 5, 7); R(ctx, "#59637a", x, y, 3, 5); R(ctx, "#0a0d14", x + 1, y + 1, 1, 3); R(ctx, "#a8b4ca", x, y, 1, 2); } } }

// ---------- OSTRY PIKSELOWY TEKST ----------
const txtCache = new Map();
function text(s, x, y, size, col, a = 1, align = "left") {
  const key = s + "|" + size + "|" + col; let o = txtCache.get(key);
  if (!o) {
    const m = mkC(4, 4).getContext("2d"), f = `${size > 11 ? "900" : "bold"} ${size}px ${size > 11 ? "Georgia, 'Times New Roman', serif" : "Verdana, 'DejaVu Sans', sans-serif"}`; m.font = f; const w = Math.ceil(m.measureText(s).width) + 4, h = size + 8, c = mkC(w, h), g = c.getContext("2d"); g.font = f; g.fillStyle = "#fff"; g.fillText(s, 2, size + 2);
    const im = g.getImageData(0, 0, w, h), d = im.data, S = new Uint8Array(w * h), C = hexRGB(col), hi = C.map(v => Math.min(255, v + 45)), lo = C.map(v => v * 0.72); for (let i = 0; i < S.length; i++) S[i] = d[i * 4 + 3] > 105 ? 1 : 0;
    for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) { const i = yy * w + xx, on = S[i], nb = (xx && S[i - 1]) || (xx < w - 1 && S[i + 1]) || (yy && S[i - w]) || (yy < h - 1 && S[i + w]) || (yy > 1 && S[i - w * 2]); const k = size > 11 ? (yy < size * 0.55 ? hi : yy > size * 0.85 ? lo : C) : C; d[i * 4] = on ? k[0] : 4; d[i * 4 + 1] = on ? k[1] : 5; d[i * 4 + 2] = on ? k[2] : 9; d[i * 4 + 3] = on ? 255 : nb ? 235 : 0; }
    g.putImageData(im, 0, 0); if (txtCache.size > 260) txtCache.clear(); txtCache.set(key, o = c);
  }
  view.globalAlpha = a; view.imageSmoothingEnabled = false; view.drawImage(o, Math.round(x - (align === "center" ? o.width / 2 : align === "right" ? o.width : 2)), Math.round(y - size - 2)); view.globalAlpha = 1;
}

// ---------- DEBUG ----------
const DBG = { f: 0, t0: 0, fps: 0, up: 0, dr: 0 };
function debugTick(now, up, dr) {
  DBG.f++; DBG.up += (up - DBG.up) * 0.08; DBG.dr += (dr - DBG.dr) * 0.08; if (now - DBG.t0 < 250) return; DBG.fps = DBG.f * 1000 / (now - DBG.t0); DBG.f = 0; DBG.t0 = now;
  const el = document.getElementById("debugHud"); if (el.hidden !== !state.settings.debug) el.hidden = !state.settings.debug; if (el.hidden) return;
  const p = player, n = v => v.toFixed(1), b = boss && !boss.dead, rows = [
    ["FPS", `${DBG.fps.toFixed(0)}  logika ${n(DBG.up)} ms  obraz ${n(DBG.dr)} ms`], ["poziom", `${state.levelIdx + 1}${parkour ? " PARKOUR" : ""}  ziarno ${lvlSeed}${state.ng ? "  NG+" + state.ng : ""}`], ["trudność", `${D().name}  skala ${diff()}`],
    ["pozycja", `${n(p.x)}, ${n(p.y)}`], ["prędkość", `${n(p.vx)}, ${n(p.vy)}`], ["stan", `${p.onGround ? "ziemia:" + (p.ground ? p.ground.kind : "") : "powietrze"}${p.wall ? " ściana" : ""}${p.dashTimer ? " zryw" : ""}${p.pogoMode && p.atkTimer ? " pogo" : ""}${p.invuln ? " niewr." + p.invuln : ""}`],
    ["kombo", `${p.combo}  skoki ${p.jumpsLeft}  coyote ${p.coyote}`], ["miecz", `siła ${swordForce().toFixed(2)}  zasięg ${getReach()}`], ["kamera", n(camX)], ["obiekty", `wrogowie ${enemies.length}  pociski ${shots.length}  pułapki ${hazards.length}`], ["efekty", `cząstki ${particles.length}  światła ${lights.length}  rośliny ${plants.length}`],
    ...(b ? [["boss", `${Math.ceil(boss.hp)}/${boss.maxHp}  ${boss.st}:${boss.t}${boss.rage ? " SZAŁ" : ""}${boss.stun ? " ogłuszony" : ""}`]] : []), ["dźwięk", AU.ac ? AU.ac.state + "  " + AU.key : "czeka na klik"]];
  el.innerHTML = `<b>DEBUG</b> <i>F3 ukryj · F4 hitboxy</i><table>${rows.map(([a, b]) => `<tr><th>${a}</th><td>${b}</td></tr>`).join("")}</table>`;
}
function drawHitboxes() {
  if (!state.settings.hitbox || !state.settings.debug) return; const o = -Math.floor(camX), B = (x, y, w, h, c) => { view.strokeStyle = c; view.lineWidth = 1; view.strokeRect(Math.round(x + o) + 0.5, Math.round(y) + 0.5, Math.round(w) - 1, Math.round(h) - 1); };
  for (const p of platforms.concat(movingPlatforms)) if (p.x + p.w > camX && p.x < camX + W && !p.off) B(p.x, p.y, p.w, p.kind === "ground" ? 46 : 4, p.safe ? "#8dffd0" : "#4f84b8"); for (const e of enemies) { B(e.x, e.y, e.w, e.h, "#ff5d6e"); B(e.minX, e.gy + e.h, e.maxX - e.minX + e.w, 2, "#7a4a35"); } if (boss && !boss.dead) B(boss.x, boss.y, boss.w, boss.h, "#ff5d6e");
  for (const s of shots) B(s.x - s.r, s.solid ? s.y - (s.hh || 15) : s.y - s.r, s.r * 2, s.solid ? s.hh || 15 : s.r * 2, "#ffb35c"); for (const z of hazards) B(z.x - z.w / 2, GROUND_BASE - z.h, z.w, z.h, z.t > 0 ? "#8a6a3c" : "#ffb35c"); for (const s of saws) B(s.x - s.r, s.y - s.r, s.r * 2, s.r * 2, "#ffb35c");
  B(player.x, player.y, player.w, player.h, "#ffffff"); if (player.atkTimer > 0) { const r = getReach(); player.pogoMode ? B(player.x - 6, player.y + 18, 24, 20, "#ffe27a") : B(player.facing > 0 ? player.x + 8 : player.x + 2 - r, player.y - 3, r + 2, 28, "#ffe27a"); }
}
