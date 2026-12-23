
// ---------- PRZECIWNICY ----------
// w,h: rozmiar; hp: życie na start; sp: prędkość
const FOE = {
  goblin:  { mass: 1, w: 16, h: 20, hp: 2, sp: 0.7 },        // biega z maczugą i skacze na gracza
  thrower: { mass: 0.9, w: 16, h: 20, hp: 2, sp: 0.5 },        // goblin w kapturze, rzuca kamieniami
  brute:   { mass: 3.2, w: 22, h: 25, hp: 5, sp: 0.4 },        // wielki goblin z tarczą: bij z tyłu albo z góry
  weaver:  { mass: 1.2, w: 20, h: 16, hp: 2, sp: 1.0 },        // pająk, goni gracza
  bat:     { mass: 0.45, w: 16, h: 12, hp: 1, sp: 0.8 },        // nietoperz, pikuje z powietrza
  slime:   { mass: 1.5, w: 18, h: 14, hp: 3, sp: 0 }           // szlam, skacze
};
function foePool(d) { const p = ["goblin", "weaver"]; if (d >= 1) p.push("slime"); if (d >= 2) p.push("thrower"); if (d >= 3) p.push("bat", "goblin"); if (d >= 5) p.push("brute"); if (d >= 8) p.push("brute", "thrower", "bat"); return p; }
function makeFoe(type, x, gy, minX, maxX, r) {
  const F = FOE[type], d = diff(), elite = r() < Math.min(0.25, (d - 3) * 0.028), hp = Math.max(1, Math.round((F.hp + d * 0.45) * (elite ? 1.8 : 1) * D().hp));
  const e = { type, x, w: F.w, h: F.h, gy: gy - F.h, hp, maxHp: hp, minX, maxX: maxX - F.w, dir: r() < 0.5 ? -1 : 1, vx: 0, vy: 0, cd: 30 + r() * 60 | 0, tele: 0, act: 0, flash: 0, burn: 0, chill: 0, elite, ph: r() * 6 };
  e.y = type === "bat" ? gy - 74 - r() * 22 : e.gy; e.baseY = e.y; e.x = clamp(e.x, e.minX, e.maxX); return e;
}
const SKIN = { green: ["#2f5a2c", "#5c9440", "#a3d05f"], red: ["#6e2b22", "#b4512f", "#f09a55"], blue: ["#2b4c78", "#4f84b8", "#a5dcf5"], void: ["#2a1f4a", "#584294", "#b8a3f2"], ice: ["#4a86b5", "#8fd0f0", "#e8fbff"] };
function goblinFrame(i, kind, P) {
  const c = mkC(40, 42), g = c.getContext("2d"), a = i / 4 * Math.PI * 2, s = i > 3 ? 0 : Math.round(Math.sin(a) * 2), atk = i === 4, b = i > 3 ? 1 : Math.round(Math.abs(Math.cos(a))), [d, m, h] = P, big = kind === "brute", k = big ? 1.25 : 1, X = 18, G = 40;
  const cloth = kind === "thrower" ? ["#3c2c4a", "#5d4670"] : big ? ["#3f4450", "#6d7686"] : ["#4d321f", "#7b5230"];
  // nogi i wielkie stopy
  line(g, d, X - 3, G - 8 * k, X - 4 + s, G - 2, 3); line(g, m, X + 2, G - 8 * k, X + 3 - s, G - 2, 3); R(g, d, X - 5 + s, G - 2, 6, 2); R(g, m, X + 2 - s, G - 2, 6, 2);
  // zgarbiony tułów + przepaska
  blob(g, d, X - 1, G - 12 * k + b, 5.5 * k, 5 * k); blob(g, m, X, G - 13 * k + b, 4.5 * k, 4 * k); blob(g, h, X + 2, G - 13 * k + b, 2 * k, 2 * k);
  R(g, cloth[0], X - 5 * k, G - 9 * k + b, 10 * k | 0, 4); R(g, cloth[1], X - 4 * k, G - 9 * k + b, 8 * k | 0, 2); R(g, "#d2a24a", X, G - 9 * k + b, 2, 2);
  if (big) { blob(g, cloth[0], X - 5, G - 18 + b, 4, 3); blob(g, cloth[1], X - 5, G - 19 + b, 3, 2); }
  const hy = Math.round(G - 20 * k + b), hx = X + 3;
  // ucho z tyłu, głowa, ucho z przodu
  for (let q = 0; q < 9; q++) R(g, q < 3 ? m : d, hx - 5 - q, hy - 1 - q * 0.55, 1, Math.max(1, 5 - q * 0.5)); for (let q = 1; q < 6; q++) R(g, "#b5606a", hx - 5 - q, hy + 1 - q * 0.55, 1, 1);
  blob(g, d, hx, hy + 1, 6.5, 5.2); blob(g, m, hx + 0.5, hy, 5.8, 4.4); blob(g, h, hx + 1, hy - 2.5, 3.4, 1.4);
  for (let q = 0; q < 5; q++) R(g, m, hx + 3 + q * 0.6, hy - 4 - q, Math.max(1, 3 - q * 0.6) | 0, 1);
  // brwi, oko, długi nos, zęby
  R(g, "#ffe14d", hx + 1, hy - 1, 3, 3); R(g, "#1a0d0a", hx + 3, hy, 1, 2); line(g, d, hx, hy - 2, hx + 4, hy - 1); R(g, h, hx + 5, hy, 3, 2); R(g, m, hx + 6, hy + 2, 3, 1); R(g, d, hx + 8, hy + 1, 1, 2);
  R(g, "#1a0d0a", hx, hy + 4, 6, 1); R(g, "#fff3da", hx + 1, hy + 3, 1, 1); R(g, "#fff3da", hx + 4, hy + 3, 1, 1);
  if (kind === "thrower") { for (let y = 0; y < 8; y++) { const w = 7 - Math.abs(y - 5) * 0.4; R(g, y < 3 ? cloth[1] : cloth[0], hx - w, hy - 7 + y, y < 4 ? w * 1.6 : 4, 1); } R(g, cloth[0], hx - 8, hy - 8, 3, 3); }
  if (big) { R(g, cloth[0], hx - 6, hy - 6, 12, 3); R(g, cloth[1], hx - 5, hy - 7, 9, 2); line(g, "#e9dfc0", hx - 5, hy - 7, hx - 8, hy - 11, 2); line(g, "#e9dfc0", hx + 4, hy - 7, hx + 7, hy - 11, 2); }
  // ręka i broń
  const ax = X + 5, ay = G - 13 * k + b;
  if (kind === "goblin") { if (atk) { line(g, m, ax, ay, ax + 4, ay - 8, 2); line(g, "#5a3a22", ax + 4, ay - 8, ax - 4, ay - 17, 2); blob(g, "#7b5230", ax - 5, ay - 18, 3.5, 3.5); R(g, "#d7dce6", ax - 8, ay - 20, 1, 2); R(g, "#d7dce6", ax - 4, ay - 22, 2, 1); } else { line(g, m, ax, ay, ax + 5, ay + 3, 2); line(g, "#5a3a22", ax + 4, ay + 4, ax + 10, ay - 5, 2); blob(g, "#7b5230", ax + 11, ay - 7, 3.5, 3.5); R(g, "#d7dce6", ax + 14, ay - 9, 1, 2); R(g, "#d7dce6", ax + 10, ay - 11, 2, 1); } }
  if (kind === "thrower") { const t = atk ? [ax - 2, ay - 12] : [ax + 5, ay + 1]; line(g, m, ax, ay, t[0], t[1], 2); blob(g, "#8b93a3", t[0] + 1, t[1] - 2, 3, 2.6); blob(g, "#b9c0cd", t[0], t[1] - 3, 1.5, 1); }
  if (big) { R(g, "#2c303c", X + 8, G - 22 + b, 7, 18); R(g, "#7b5230", X + 9, G - 21 + b, 5, 16); R(g, "#9c6a3e", X + 9, G - 21 + b, 2, 16); R(g, "#8b93a3", X + 8, G - 15 + b, 7, 2); blob(g, "#b9c0cd", X + 11.5, G - 13 + b, 2.2, 2.2); line(g, m, X - 4, G - 16 + b, atk ? X - 9 : X - 8, atk ? G - 26 : G - 8, 3); if (atk) { line(g, "#5a3a22", X - 9, G - 26, X - 2, G - 33, 2); R(g, "#b9c0cd", X - 3, G - 34, 7, 5); } }
  return finish(c, 18);
}
function weaverFrame2(i, P) {
  const c = mkC(40, 36), g = c.getContext("2d"), a = i / 4 * Math.PI * 2; g.translate(4, 11);
  for (let k = 0; k < 4; k++) { const s = Math.sin(a + k * 1.6) * 2, x = 11 + k * 3, o = k < 2 ? -1 : 1, e = k === 0 || k === 3 ? 9 : 5; line(g, "#231633", x, 12, x + o * e, 5 + k % 2 * 2 + s * 0.4, 1); line(g, P[0], x + o * e, 5 + k % 2 * 2 + s * 0.4, x + o * (e + 2) + s, 22, 1); }
  blob(g, P[0], 12, 12, 7.5, 6.5); blob(g, P[1], 12, 10.5, 5.5, 4.5); blob(g, P[2], 11, 8, 2.5, 1.2); R(g, "#f0e6c8", 10, 11, 4, 1); R(g, "#f0e6c8", 11, 9, 2, 5); R(g, P[0], 11, 11, 2, 1);
  blob(g, P[0], 21, 14, 4.5, 4); R(g, "#ff5d8f", 22, 12, 2, 2); R(g, "#ff5d8f", 20, 14); R(g, "#ff5d8f", 24, 15); line(g, "#f0e6c8", 24, 17, 25, 20); return finish(c, 20);
}
function batFrame(i, P) {
  const c = mkC(40, 36), g = c.getContext("2d"), f = [-7, -2, 5, -1][i % 4];
  [-1, 1].forEach(o => { for (let k = 0; k < 14; k++) { const t = k / 13, y = 22 + f * Math.sin(t * 2.2) - (t > 0.5 ? (t - 0.5) * 6 : 0), l = Math.round(7 * (1 - t) + 2 + (k % 5 === 4 ? 3 : 0)); R(g, o < 0 ? P[0] : P[1], 20 + o * (3 + k), y, 1, l); if (k % 5 === 0) R(g, P[2], 20 + o * (3 + k), y, 1, l); } });
  blob(g, P[0], 20, 24, 4.5, 5); blob(g, P[1], 20, 23, 3.5, 3.5); line(g, P[0], 17, 19, 16, 15, 2); line(g, P[1], 22, 19, 23, 15, 2); R(g, "#ffe14d", 20, 22, 2, 2); R(g, "#ffe14d", 23, 22, 1, 2); R(g, "#fff", 21, 26, 1, 2); R(g, "#fff", 23, 26, 1, 2); return finish(c, 18);
}
function slimeFrame(i, P) {
  const c = mkC(40, 36), g = c.getContext("2d"), q = [0, 1, 2, 1, -4][i], w = 9 + q * 0.8, h = 10 - q;
  blob(g, P[0], 20, 34 - h * 0.6, w + 1, h * 0.75); g.clearRect(0, 34, 40, 4); R(g, P[0], 20 - w - 1, 30, (w * 2 + 2) | 0, 4); blob(g, P[1], 20, 33 - h * 0.65, w - 1, h * 0.6); blob(g, P[2], 16, 30 - h * 0.9 + 2, 3, 1.6); R(g, "#fff", 14, 30 - h * 0.9 + 1, 2, 1);
  blob(g, P[0], 21, 30, 3, 2); R(g, "#f0e6c8", 19, 29, 4, 2);                          // kość w środku
  R(g, "#0d0a14", 21, 25 + q * 0.5, 2, 3); R(g, "#0d0a14", 26, 25 + q * 0.5, 2, 3); R(g, "#fff", 21, 25 + q * 0.5); R(g, "#fff", 26, 25 + q * 0.5);
  [[12, 3], [27, 2]].forEach(([x, l]) => R(g, P[1], x, 34, 2, l > 2 ? 1 : 1)); return finish(c, 26);
}
const foeCache = {};
function foeSprites(type, th) {
  if (th === "flooded") th = "blue"; const key = type + th; if (foeCache[key]) return foeCache[key];
  const P = SKIN[th], W = th === "ice" ? P : type === "weaver" ? { green: ["#3a2154", "#633a86", "#a877cf"], red: ["#4a1420", "#8d2a30", "#e0705a"], blue: ["#1d3a5c", "#39699a", "#9ad4f2"], void: ["#19122e", "#3f2e73", "#b89eff"] }[th] : type === "bat" ? { green: ["#26313a", "#4a5f63", "#8fb0a2"], red: ["#3a1a1c", "#6d3230", "#c26a4a"], blue: ["#222c4c", "#465a8c", "#9db4e4"], void: ["#1e1b33", "#463f70", "#c5b8f2"] }[th] : P;
  const f = [0, 1, 2, 3, 4].map(i => type === "weaver" ? weaverFrame2(i, W) : type === "bat" ? batFrame(i, W) : type === "slime" ? slimeFrame(i, W) : goblinFrame(i, type, W));
  return foeCache[key] = { f, w: f.map(white) };
}
function foeStep(e) {                                // zachowanie każdego rodzaju
  const F = FOE[e.type], d = diff(), slow = e.chill > 0 ? 0.45 : 1, sp = F.sp * (1 + Math.min(0.7, d * 0.035)) * (e.elite ? 1.2 : 1) * D().sp * slow, dx = player.x + 6 - e.x - e.w / 2, dy = player.y + 12 - e.y - e.h / 2, see = Math.abs(dx) < 140 && Math.abs(dy) < 75;
  if (e.cd > 0) e.cd--;
  if (Math.abs(e.kx || 0) > 0.15) { e.x = clamp(e.x + e.kx, e.minX, e.maxX); e.kx *= 0.84; if (ticks % 2 === 0 && Math.abs(e.kx) > 1) spawnParticles(e.x + e.w / 2, e.y + e.h, "#8b98a8", 1, 1); if (Math.abs(e.kx) > 1.2) { e.vy = Math.min(e.vy + 0.2, 4); if (e.type !== "bat") { e.y = Math.min(e.gy, e.y + e.vy); } return; } }      // odrzut: wróg leci i nie atakuje
  const wait = n => (Math.max(26, n - d * 3) + Math.random() * 20) * D().pause | 0, side = dx < 0 ? -1 : 1;
  if (e.type === "bat") {
    if (e.act > 0) { e.act--; e.x += e.vx * slow; e.y += e.vy * slow; e.vy *= 0.985; if (e.act === 0) e.cd = wait(80); }
    else { e.y += (e.baseY + Math.sin(ticks * 0.06 + e.ph) * 8 - e.y) * 0.05; e.x += e.dir * sp; if (see) e.dir = side; if (see && e.cd === 0 && Math.abs(dx) < 110) { if (e.tele === 0) { e.tele = 16; play("bat"); } else if (--e.tele === 1) { const l = Math.hypot(dx, dy) || 1, v = 2.4 + Math.min(1.2, d * 0.06); e.vx = dx / l * v; e.vy = dy / l * v; e.act = 46; e.tele = 0; } } }
  } else {
    const air = e.y < e.gy - 0.5;
    if (e.tele > 0) { if (--e.tele === 0) {
      if (e.type === "goblin") { e.vx = e.dir * (2.8 + Math.min(1, d * 0.05)); e.vy = -2.7; e.cd = wait(85); play("grunt"); }
      if (e.type === "thrower") { shots.push({ kind: "stone", x: e.x + 8, y: e.y, vx: clamp(dx / 43, -3.4, 3.4), vy: -3.5 + Math.min(0, dy * 0.012), g: 0.16, r: 4, life: 160 }); e.cd = wait(105); play("slash", 1); }
      if (e.type === "brute") { addShake(3); play("bossLand"); if (d > 6) shots.push({ kind: "quake", x: e.x + 11 + e.dir * 14, y: e.gy + e.h, fy: e.gy + e.h, vx: e.dir * 2.6, vy: 0, g: 0, r: 6, life: 34, solid: true }); e.hitT = 8; e.cd = wait(100); }
      if (e.type === "slime") { e.vy = -3.9; e.vx = (see ? side : e.dir) * 1.5; e.cd = wait(62); play("slime"); }
    } }
    else if (air || Math.abs(e.vx) > 0.2) { }
    else {
      const near = { goblin: 62, thrower: 165, brute: 40, slime: 999 }[e.type];
      if (near && e.cd === 0 && (e.type === "slime" || (see && Math.abs(dx) < near && Math.abs(dy) < 46))) { e.tele = { goblin: 18, thrower: 26, brute: 28, slime: 12 }[e.type]; if (see) e.dir = side; }
      else { if (see && e.type !== "slime" && Math.abs(dx) > 6 && (e.type !== "thrower" || Math.abs(dx) < 60)) e.dir = e.type === "thrower" ? -side : side; e.x += e.dir * sp * (see && e.type === "weaver" ? 1.3 : 1); }
      if (e.type === "thrower" && see && Math.abs(dx) >= 60) e.dir = side;
    }
    e.vy += 0.2; e.x += e.vx * slow; e.y += e.vy; if (e.y >= e.gy) { if (air && e.type === "slime") { play("slime"); spawnParticles(e.x + 9, e.gy + 13, SKIN[curL().theme][1], 6, 1.5); } e.y = e.gy; e.vy = 0; e.vx *= 0.7; if (Math.abs(e.vx) < 0.25) e.vx = 0; }
    if (e.hitT > 0) e.hitT--;
  }
  if (e.x < e.minX) { e.x = e.minX; if (!see || e.type === "weaver") e.dir = 1; } if (e.x > e.maxX) { e.x = e.maxX; if (!see || e.type === "weaver") e.dir = -1; }
}
function drawFoe(e) {
  const th = curL().theme, S = foeSprites(e.type, e.chill > 0 ? "ice" : th), air = e.y < e.gy - 1, cx = e.x + e.w / 2;
  const fr = e.tele > 0 || e.hitT > 0 || (e.type === "slime" && air) ? 4 : Math.floor(time / (e.type === "bat" ? 4 : 7)) % 4;
  if (e.type !== "bat") shadowAt(cx, e.gy + e.h - 1, e.w + 4);
  ctx.save(); ctx.translate(Math.round(cx) + (e.tele > 0 && time % 4 < 2 ? 1 : 0), Math.round(e.y + e.h + 1)); ctx.scale(e.dir, 1); ctx.drawImage((e.flash > 6 ? S.w : S.f)[fr], -20, e.type === "bat" ? -31 : S.f[0].height === 42 ? -41 : -35); ctx.restore();
  light(cx, e.y + 6, 36, "255,214,160", 0.55);
  if (e.elite) { light(cx, e.y + 8, 46, "255,60,90", 0.8); for (let k = 0; k < 3; k++) R(ctx, k % 2 ? "#ffd24a" : "#ff5d6e", cx - 5 + k * 5, e.y - 9 + Math.round(Math.sin(time * 0.1 + k)), 2, 3); R(ctx, "#ffd24a", cx - 6, e.y - 6, 13, 1); }
  if (e.tele > 0) { R(ctx, "#05060c", cx - 2, e.y - 17, 4, 10); R(ctx, "#ffe14d", cx - 1, e.y - 16, 2, 5); R(ctx, "#ffe14d", cx - 1, e.y - 10, 2, 2); }
  if (e.hp < e.maxHp) { R(ctx, "#05060c", cx - 9, e.y - 5, 18, 3); R(ctx, "#e2445c", cx - 8, e.y - 4, Math.max(0, 16 * e.hp / e.maxHp), 1); }
}

// ---------- POCISKI I PUŁAPKI ----------
let shots = [], hazards = [];
function hazard(x, w, h, delay, life, kind) { hazards.push({ x, w, h, t: delay, life, max: life, kind, seed: Math.random() * 9 }); }
function shotsStep(atk) {                            // zwraca true, gdy gracz zginął
  const px = player.x, py = player.y;
  for (let i = shots.length - 1; i >= 0; i--) {
    const s = shots[i];
    if (s.wait > 0) { s.wait--; if (s.wait === 0) play("slash", 1); continue; }
    if (s.home) { const a = Math.atan2(py + 12 - s.y, px + 6 - s.x); s.vx = clamp(s.vx + Math.cos(a) * s.home, -2.3, 2.3); s.vy = clamp(s.vy + Math.sin(a) * s.home, -2.3, 2.3); }
    s.vy += s.g || 0; s.x += s.vx; s.y += s.vy; s.life--;
    const fl = s.fy !== undefined ? s.fy : s.g || s.kind === "spear" ? floorAt(s.x, s.y - 4) : GROUND_BASE + (s.kind === "stone" ? 30 : 2);
    let dead = s.life <= 0; if (!s.solid && s.y > fl - 2) { dead = true; if (s.kind === "fire") hazards.push({ x: s.x, w: 16, h: 13, t: 0, life: 70, max: 70, kind: "fire", seed: s.x }); spawnParticles(s.x, fl - 3, SHOT_COL[s.kind] || "#b9c0cd", 8, 2, { glow: 1 }); }
    const box = s.solid ? { x: s.x - s.r, y: s.y - (s.hh || 15), w: s.r * 2, h: s.hh || 15 } : { x: s.x - s.r, y: s.y - s.r, w: s.r * 2, h: s.r * 2 };
    if (s.friend) {
      const D2 = getCurrentSword().dmg + state.swordLevel + 1, e = enemies.find(e => rectHit(box, e)); if (e) { e.hp -= D2; e.flash = 10; dead = true; } else if (boss && !boss.dead && boss.alpha > 0.6 && rectHit(box, boss)) { boss.hp -= D2; boss.flash = 10; dead = true; }
      if (dead) { play("hit"); spawnParticles(s.x, s.y, "#ffffff", 14, 2.8, { glow: 1 }); shots.splice(i, 1); } else if (s.life <= 0) shots.splice(i, 1); continue;
    }
    if (!dead && !s.solid && atk && state.skills.reflect && !player.pogoMode && rectHit(atk, box)) { s.friend = true; s.vx = player.facing * 4.6; s.vy = -0.4; s.g = 0.02; s.home = 0; s.life = 90; s.fy = undefined; play("clang"); hitStop = 2; spawnParticles(s.x, s.y, "#ffe27a", 10, 2.6, { glow: 1 }); continue; }
    if (!dead && !s.solid && atk && rectHit(atk, box)) { dead = true; play("clang"); spawnParticles(s.x, s.y, "#ffffff", 10, 2.6, { glow: 1 }); if (player.pogoMode) pogoBounce(-5.2); }
    else if (!dead && player.dashTimer === 0 && rectHit({ x: px + 2, y: py + 3, w: 8, h: 20 }, box)) { if (s.kind === "web") { player.slow = 110; play("slime"); dead = true; } else { if (!s.solid) dead = true; if (player.invuln === 0 && damagePlayer(1, s.solid || s.kind === "crescent" || s.kind === "spear" ? 2 : 1, s.x)) return true; } }
    if (dead) shots.splice(i, 1);
  }
  for (let i = hazards.length - 1; i >= 0; i--) {
    const z = hazards[i]; if (z.t > 0) { if (--z.t === 0 && z.kind !== "fire") { play(z.kind === "slash" ? "slash" : "erupt", 3); addShake(2.5); spawnParticles(z.x, GROUND_BASE - 4, HZ_COL[z.kind], 10, 3, { glow: 1 }); } continue; }
    if (--z.life <= 0) { hazards.splice(i, 1); continue; }
    if (z.life > z.max * 0.2 && player.dashTimer === 0 && player.invuln === 0 && rectHit({ x: px + 2, y: py + 3, w: 8, h: 21 }, { x: z.x - z.w / 2 + 2, y: GROUND_BASE - z.h + 3, w: z.w - 4, h: z.h }) && damagePlayer(1, z.kind === "fire" ? 1 : 2, z.x)) return true;
  }
  return false;
}
const SHOT_COL = { stone: "#b9c0cd", fire: "#ff9a3c", ice: "#c9f6ff", web: "#f0f3ff", water: "#7fe0e0", ember: "#ffb35c", void: "#c9a2ff", spear: "#bfeaff", crescent: "#eaf4ff", quake: "#b7a98c", tide: "#7fe0e0" };
const HZ_COL = { root: "#7fbf5a", lava: "#ff9a3c", crystal: "#c9f6ff", fire: "#ff9a3c", slash: "#ffffff", myc: "#c5a8ff" };
function drawShot(s) {
  const c = SHOT_COL[s.kind], x = s.x, y = s.y;
  if (s.wait > 0) { ctx.globalAlpha = 0.25 + 0.25 * Math.sin(time * 0.5); R(ctx, c, x, 0, 1, GROUND_BASE); ctx.globalAlpha = 1; R(ctx, c, x - 4, GROUND_BASE - 2, 9, 1); light(x, GROUND_BASE - 4, 24, "255,120,130", 0.6); return; }
  if (s.kind === "stone") { blob(ctx, "#05060c", x, y, 5, 5); blob(ctx, "#7a8291", x, y, 4, 4); blob(ctx, "#b9c0cd", x - 1, y - 1, 2, 2); }
  else if (s.kind === "spear") { R(ctx, "#05060c", x - 2, y - 26, 4, 28); R(ctx, "#8fb6dc", x - 1, y - 26, 2, 22); R(ctx, "#fff", x - 1, y - 6, 2, 8); R(ctx, c, x - 3, y - 8, 6, 2); }
  else if (s.kind === "crescent") { for (let k = -9; k <= 9; k++) { const q = Math.sqrt(1 - k * k / 90) * 8, o = Math.sign(s.vx); R(ctx, s.col || c, x + o * q - 3, y + k, 5, 1); R(ctx, "#fff", x + o * q, y + k, 2, 1); } }
  else if (s.kind === "quake" || s.kind === "tide") { const hh = s.hh || 15, dir = Math.sign(s.vx), t = s.kind === "tide"; for (let k = -10; k <= 10; k++) { const h = Math.round(hh * Math.pow(1 - Math.abs(k * dir - 4) / 15, 1.4) * (0.85 + Math.sin(time * 0.5 + k) * 0.15)); if (h < 1) continue; R(ctx, t ? "#1f5f80" : TH.st[1], x + k, y - h, 1, h); R(ctx, t ? "#4fb4c8" : TH.st[3], x + k, y - h, 1, h * 0.5 | 0); R(ctx, t ? "#eafcff" : TH.edge, x + k, y - h, 1, 2); } if (time % 2 === 0) particles.push({ x: x - dir * 6, y: y - 4, vx: -dir * Math.random(), vy: -1.4, life: 14, color: t ? "#c9f6ff" : "#8b98a8", size: 2, g: 0.1 }); }
  else if (s.kind === "web") { blob(ctx, "#8d94ab", x, y, 5, 5); for (let k = 0; k < 4; k++) { const a = k * 0.785 + time * 0.1; line(ctx, "#f0f3ff", x - Math.cos(a) * 6, y - Math.sin(a) * 6, x + Math.cos(a) * 6, y + Math.sin(a) * 6); } }
  else if (s.kind === "water") liquidBlob(ctx, x, y, 6, time + s.r * 9, LIQ_BLUE);
  else { const a = Math.atan2(s.vy, s.vx), r = s.r; for (let k = 5; k > 0; k--) blob(ctx, s.kind === "ice" ? "#4b93bd" : s.kind === "void" ? "#4a2a78" : "#b5321c", x - Math.cos(a) * k * 2.4, y - Math.sin(a) * k * 2.4, r * (1 - k / 7), r * (1 - k / 7)); blob(ctx, c, x, y, r, r); blob(ctx, "#fffbe8", x, y, r * 0.5, r * 0.5); }
  light(x, y - (s.solid ? 8 : 0), 34, { fire: "255,130,50", ember: "255,140,60", void: "180,120,255", web: "200,205,230", stone: "200,200,210" }[s.kind] || "150,220,255", 0.85);
}
function drawHazard(z) {
  const gy = GROUND_BASE, c = HZ_COL[z.kind], x0 = Math.round(z.x - z.w / 2);
  if (z.t > 0) { if (z.kind === "slash") return; const p = 0.5 + Math.sin(time * 0.6) * 0.5; ctx.globalAlpha = 0.35 + p * 0.5; R(ctx, c, x0, gy - 1, z.w, 2); R(ctx, "#ff5d6e", x0, gy - 3, 2, 2); R(ctx, "#ff5d6e", x0 + z.w - 2, gy - 3, 2, 2); ctx.globalAlpha = 1; if (time % 3 === 0) particles.push({ x: x0 + Math.random() * z.w, y: gy - 2, vx: 0, vy: -1, life: 16, color: c, size: 1, g: 0, glow: 1 }); light(z.x, gy, z.w + 12, z.kind === "lava" ? "255,120,50" : TH.glowRGB, 0.7); return; }
  const q = Math.min(1, (z.max - z.life) / 5) * Math.min(1, z.life / 6), h = z.h * q;
  if (z.kind === "root") for (let k = -1; k <= 1; k++) { const hh = h * (1 - Math.abs(k) * 0.3); for (let y = 0; y < hh; y++) { const t = y / z.h, w = Math.max(1, Math.round(5 * (1 - t))), x = z.x + k * 5 + Math.sin(y * 0.16 + z.seed + k) * 3 * t + k * t * 5; R(ctx, "#2a1c14", x - w / 2 - 1, gy - y, w + 2, 1); R(ctx, "#6b4a2c", x - w / 2, gy - y, w, 1); R(ctx, "#a37a48", x - w / 2, gy - y, 1, 1); if (y % 8 === 5) R(ctx, "#7fbf5a", x + (k || 1) * 3, gy - y, 3, 2); } }
  else if (z.kind === "myc") [[-5, 0.65, 6], [5, 0.72, 6], [0, 1, 9]].forEach(([o, s, cw]) => { const hh = Math.max(2, h * s); R(ctx, "#5b527a", z.x + o - 2, gy - hh, 4, hh); R(ctx, "#b8a3f2", z.x + o - 1, gy - hh, 2, hh); blob(ctx, "#f0e8ff", z.x + o, gy - hh + 1, cw * 0.85, 2); blob(ctx, "#1b1336", z.x + o, gy - hh - 1, cw, 3.5); R(ctx, "#dfd4ff", z.x + o - cw * 0.6, gy - hh - 4, cw * 1.2, 1); R(ctx, "#ffffff", z.x + o - 2, gy - hh - 2, 2, 1); });
  else if (z.kind === "crystal") [[-4, 0.65, 5], [4, 0.75, 5], [0, 1, 7]].forEach(([o, s, w]) => { const hh = h * s; for (let y = 0; y < hh; y++) { const ww = Math.max(1, Math.round(w * (1 - y / hh))); R(ctx, "#0c1a2c", z.x + o - ww / 2 - 1, gy - y, ww + 2, 1); R(ctx, "#4b93bd", z.x + o - ww / 2, gy - y, ww, 1); R(ctx, "#e8fbff", z.x + o - ww / 2, gy - y, Math.max(1, ww * 0.4 | 0), 1); } });
  else if (z.kind === "slash") { for (let a = -1.5; a < 1.5; a += 0.03) { const r = z.w * 0.55, t = 9 * Math.cos(a) * q; for (let k = 0; k < t; k++) R(ctx, k < 4 ? "#fff" : "#ff8a96", z.x - (z.dir || 1) * z.w * 0.2 + (z.dir || 1) * Math.cos(a) * (r - k), gy - z.h * 0.5 + Math.sin(a) * (z.h * 0.6 - k)); } }
  else for (let x = 0; x < z.w; x++) { const e = 1 - Math.abs(x / z.w - 0.5) * 1.5, hh = h * e * (0.8 + Math.sin(time * 0.5 + x * 0.9 + z.seed) * 0.2); R(ctx, "#b5321c", x0 + x, gy - hh, 1, hh); R(ctx, "#ff7a2c", x0 + x, gy - hh * 0.75, 1, hh * 0.75); R(ctx, "#ffe27a", x0 + x, gy - hh * 0.45 * e, 1, hh * 0.45 * e); }
  light(z.x, gy - h / 2, z.h + 22, z.kind === "lava" || z.kind === "fire" ? "255,130,50" : z.kind === "slash" ? "255,230,230" : TH.glowRGB, 0.8);
}

// ---------- PŁYNNE DUSZE: shader liczony piksel po pikselu ----------
const LIQ_SOUL = ["#0f3b46", "#1d6b74", "#37a89f", "#7fe6cf", "#e9fff8"], LIQ_BLUE = ["#123a5c", "#1f6690", "#3f9fc4", "#8fe0f0", "#f0fdff"];
const flow = (x, y, t) => Math.sin(x * 0.42 + t * 0.05 + Math.sin(y * 0.33 - t * 0.031) * 1.9) + Math.sin(y * 0.55 - t * 0.043 + Math.sin(x * 0.29 + t * 0.027) * 2.1);
function liquidBlob(g, x, y, r, t, P) {              // krople zlewające się w jedną (metaballs)
  const D = [0, 1, 2].map(k => [Math.cos(t * 0.07 + k * 2.1) * r * 0.75, Math.sin(t * 0.09 + k * 2.1) * r * 0.75, r * (0.3 + k * 0.05)]), m = Math.ceil(r * 1.6);
  for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) {
    let f = r * r * 0.5 / (i * i + j * j + 0.5); for (const [a, b, q] of D) f += q * q / ((i - a) * (i - a) + (j - b) * (j - b) + 0.5); if (f < 1) continue;
    const n = flow(i * 1.6 + x * 0.3, j * 1.6, t * 1.6); R(g, f < 1.3 ? P[1] : i + j < -r * 0.6 && f < 2.6 ? P[4] : n > 0.9 ? P[4] : n > 0 ? P[3] : n > -0.9 ? P[2] : P[1], x + i, y + j);
  }
}
const vial = { lvl: 0, tilt: 0, tv: 0, amp: 0, bub: Array.from({ length: 6 }, (v, i) => ({ x: i * 3.7 - 9, y: i * 5, s: 0.12 + i * 0.03 })) };
function vialStep() { vial.lvl += (state.soul / 100 - vial.lvl) * 0.06; const ax = player.vx - (vial.pv || 0); vial.pv = player.vx; if (!paused) { vial.tv -= ax * 0.05; vial.amp = Math.max(vial.amp, Math.min(1, Math.abs(ax) * 0.25 + Math.abs(player.vy) * 0.04)); } vial.tv -= vial.tilt * 0.035; vial.tv *= 0.95; vial.tilt = clamp(vial.tilt + vial.tv, -0.7, 0.7); vial.amp *= 0.975; for (const b of vial.bub) { b.y -= b.s; if (b.y < -14) { b.y = 13; b.x = Math.random() * 18 - 9; } } }
function drawVial(g, cx, cy, r) {
  blob(g, "#05070b", cx, cy, r + 3, r + 3); blob(g, "#8d5a1a", cx, cy, r + 2, r + 2); blob(g, "#e0a43a", cx - 0.5, cy - 0.5, r + 1.3, r + 1.3); blob(g, "#05070b", cx, cy, r + 0.5, r + 0.5);
  const P = LIQ_SOUL, full = state.soul >= 100;
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
    const d = Math.sqrt(i * i + j * j); if (d > r) continue;
    const surf = r - vial.lvl * r * 1.86 + i * vial.tilt + Math.sin(i * 0.6 + time * 0.12) * (0.5 + vial.amp * 1.8) + Math.sin(i * 0.31 - time * 0.083) * (0.4 + vial.amp); let c;
    if (j < surf || vial.lvl < 0.015) c = d > r - 1.5 ? "#1a2430" : "#0d131b";
    else { const dep = j - surf, n = flow(i, j, time) + (full ? 0.5 + Math.sin(time * 0.08) * 0.4 : 0) - dep * 0.045, k = n > 1.35 ? 4 : n > 0.45 ? 3 : n > -0.6 ? 2 : 1; c = dep < 1.2 ? P[4] : dep < 2.6 ? P[3] : d > r - 1.5 ? P[Math.max(0, k - 2)] : P[k]; for (const b of vial.bub) if (Math.abs(i - b.x) < 0.8 && Math.abs(j - b.y) < 0.8 && dep > 2) c = P[4]; }
    g.fillStyle = c; g.fillRect(cx + i, cy + j, 1, 1);
  }
  R(g, "rgba(255,255,255,0.65)", cx - r * 0.55, cy - r * 0.62, 4, 1); R(g, "rgba(255,255,255,0.5)", cx - r * 0.68, cy - r * 0.48, 1, 4); R(g, "rgba(255,255,255,0.25)", cx + r * 0.5, cy + r * 0.5, 2, 1);
  [[0, -r - 3], [0, r + 2], [-r - 3, 0], [r + 2, 0]].forEach(([x, y]) => { R(g, "#ffe27a", cx + x - 1, cy + y - 1, 3, 3); R(g, "#e2445c", cx + x, cy + y, 1, 1); });
}
