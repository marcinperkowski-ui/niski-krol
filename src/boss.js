
// ---------- BOSSOWIE: ataki i zachowanie (wygląd jest w bossart.js) ----------
const BOSS = {
  "Mszarnik":      { w: 44, h: 44, sp: 0.75, light: "170,255,130", moves: ["slam", "roots", "slam"] },
  "Ignaroth":      { w: 30, h: 56, sp: 0.9,  light: "255,130,50",  moves: ["balls", "pillars", "leap"] },
  "Lamentor":      { w: 24, h: 56, sp: 1.2,  light: "150,205,255", moves: ["charge", "spears", "thrust"] },
  "Szronogrom":    { w: 54, h: 42, sp: 0.6,  light: "170,235,255", moves: ["spikes", "ram", "shards"] },
  "Nićmora":       { w: 46, h: 40, sp: 1.35, light: "220,130,255", moves: ["webs", "ceiling", "brood"] },
  "Topielnik":     { w: 28, h: 48, sp: 0.9,  light: "120,255,230", moves: ["orbs", "dive", "tide"], fly: true },
  "Błyskomór":     { w: 50, h: 60, sp: 0.9,  light: "170,240,230", moves: ["spores", "myc", "bounce"] },
  "Popiołomir":    { w: 30, h: 58, sp: 1.0,  light: "255,140,70",  moves: ["ring", "axe", "blasts"] },
  "Wszebór Pusty": { w: 26, h: 60, sp: 1.1,  light: "190,130,255", moves: ["combo", "swords", "blink", "void"] }
};
function makeBoss(lvl) {
  const B = BOSS[lvl.bossName], hp = Math.round((40 + (custom ? custom.map.pow * 3 - 1 : state.levelIdx) * 11 + (state.ng || 0) * 60) * D().boss);
  return { name: lvl.bossName, title: lvl.bossTitle, intro: -1, w: B.w, h: B.h, x: gateX - 60, y: GROUND_BASE - B.h - (B.fly ? 34 : 0), vx: 0, vy: 0, hp, maxHp: hp, dir: -1, flash: 0, chill: 0, burn: 0, dead: false, st: "idle", t: 0, n: 0, pose: 0, alpha: 1, rage: false, stun: 0 };
}
const A0 = () => gateX - 146, A1 = () => gateX + 150;  // granice areny
const BOSS_MOVES = {
  // --- Mszarnik ---
  slam(b, t, P) { if (t < 30) { b.pose = 1; return; } if (t === 30) { b.vy = -5.6; b.vx = clamp((P.x - P.c) / 46, -3, 3); play("bossJump"); } if (t > 32 && b.ground) { b.vx = 0; b.pose = 0; if (!b.k) { b.k = 1; quake(b, 2.5, 60); if (b.rage) setTimeoutTicks(b, 14, () => quake(b, 3.4, 60)); } return t > 110; } },
  roots(b, t, P) { b.pose = t < 70 ? 1 : 0; if (t % 20 === 12 && t < (b.rage ? 95 : 70)) hazard(clamp(P.x + P.v * 12, A0(), A1()), 24, 46, 30, 26, "root"); return t > 120; },
  // --- Ignaroth ---
  balls(b, t, P) { b.pose = t > 12 && t < 70 ? 1 : 0; const n = b.rage ? 6 : 4; if (t >= 26 && (t - 26) % 9 === 0 && (t - 26) / 9 < n) { const k = (t - 26) / 9; shots.push({ kind: "fire", x: P.c + b.dir * 20, y: b.y + 4, vx: clamp((P.x - P.c) / 48, -3.4, 3.4) + (k - n / 2) * 0.35, vy: -4.1 - Math.random() * 0.5, g: 0.17, r: 5, life: 160 }); play("dash"); } return t > 112; },
  pillars(b, t) { b.pose = t < 50 ? 1 : 0; for (const o of b.rage ? [-1, 1] : [b.dir]) if (t >= 14 && (t - 14) % 9 === 0 && (t - 14) / 9 < 6) hazard(b.x + b.w / 2 + o * (36 + (t - 14) / 9 * 34), 24, 62, 30, 22, "lava"); return t > 118; },
  leap(b, t, P) { if (t < 22) { b.pose = 1; return; } if (t === 22) { b.vy = -6.2; b.vx = clamp((P.x - P.c) / 46, -3.6, 3.6); play("bossJump"); } if (t > 24 && b.ground) { b.vx = 0; b.pose = 0; if (!b.k) { b.k = 1; addShake(6); play("bossLand"); for (let k = -2; k <= 2; k++) if (k || b.rage) shots.push({ kind: "fire", x: P.c, y: b.y + 30, vx: k * 1.1, vy: -3.4, g: 0.17, r: 4, life: 120 }); } return t > 104; } },
  // --- Lamentor ---
  charge(b, t, P) { if (t < 30) { b.pose = 1; face(b, P); if (t % 4 === 0) spawnParticles(P.c - b.dir * 10, GROUND_BASE - 3, "#9cc4ee", 2, 1.5); return; } if (t === 30) { b.vx = b.dir * 5.4; play("dash"); } if (t > 30 && b.vx) { b.pose = 1; if (t % 3 === 0) particles.push({ x: P.c, y: b.y + 30 + Math.random() * 20, vx: 0, vy: 0, life: 16, color: "#bfeaff", size: 2, g: 0, glow: 1 }); if (b.x <= A0() + 2 || b.x >= A1() - b.w - 2 || t > 76) { b.vx = 0; addShake(4); if (b.rage && !b.k) { b.k = 1; b.t = 8; } } return; } b.pose = 0; return t > 112; },
  spears(b, t, P) { b.pose = t < 60 ? 1 : 0; const n = b.rage ? 8 : 5; if (t % 11 === 10 && t / 11 < n) shots.push({ kind: "spear", x: clamp(P.x + (t % 22 === 10 ? 0 : (Math.random() - 0.5) * 110), A0(), A1()), y: 0, vx: 0, vy: 6.8, g: 0, r: 4, life: 90, wait: 26 }); return t > 125; },
  thrust(b, t, P) { b.pose = t % 22 > 10 && t < 70 ? 1 : 0; if (t % 22 === 14 && t < (b.rage ? 90 : 66)) { face(b, P); shots.push({ kind: "crescent", x: P.c + b.dir * 20, y: 208, vx: b.dir * 3.9, vy: 0, g: 0, r: 7, life: 80 }); play("slash", 3); } return t > 112; },
  // --- Szronogrom ---
  spikes(b, t) { b.pose = t < 30 ? 1 : 0; for (const o of b.rage ? [-1, 1] : [b.dir]) if (t >= 22 && (t - 22) % 5 === 0 && (t - 22) / 5 < 9) { const k = (t - 22) / 5; hazard(b.x + b.w / 2 + o * (42 + k * 22), 18, 24 + k * 3, 18, 24, "crystal"); } return t > 118; },
  ram(b, t, P) { if (t < 32) { b.pose = 1; face(b, P); if (t % 5 === 0) spawnParticles(P.c - b.dir * 24, GROUND_BASE - 3, "#c9f6ff", 4, 2); return; } if (t === 32) b.vx = b.dir * (b.rage ? 5 : 4.2); if (b.vx) { b.pose = 1; if (b.x <= A0() + 2 || b.x >= A1() - b.w - 2) { b.vx = 0; b.stun = 70; addShake(7); play("bossLand"); for (let k = 0; k < 3; k++) shots.push({ kind: "ice", x: P.c + (Math.random() - 0.5) * 120, y: 4, vx: 0, vy: 1, g: 0.1, r: 4, life: 120 }); } return t > 180; } b.pose = 0; return b.stun === 0; },
  shards(b, t, P) { b.pose = t < 44 ? 1 : 0; if (t === 28 || (b.rage && t === 50)) { for (let k = -3; k <= 3; k++) shots.push({ kind: "ice", x: P.c, y: b.y - 10, vx: k * 0.95, vy: -4.6 + Math.abs(k) * 0.25, g: 0.15, r: 4, life: 160 }); play("clang"); addShake(3); } return t > 108; },
  // --- Nićmora ---
  webs(b, t, P) { b.pose = t < 60 ? 1 : 0; if (t % 16 === 15 && t < (b.rage ? 82 : 50)) { const a = Math.atan2(P.y - b.y - 12, P.x - P.c), v = 3.1; shots.push({ kind: "web", x: P.c + b.dir * 16, y: b.y + 12, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0, r: 5, life: 110 }); play("slime"); } return t > 105; },
  ceiling(b, t, P) { if (t < 36) { b.fly = true; b.y += (12 - b.y) * 0.12; b.thread = true; return; } if (t < 100) { b.fly = true; b.x += clamp(P.x - P.c, -2.7, 2.7); b.y = 12 + Math.sin(t * 0.2) * 2; if (b.rage && t % 22 === 0) shots.push({ kind: "web", x: P.c, y: b.y + 36, vx: 0, vy: 2.6, g: 0, r: 5, life: 110 }); return; } if (t < 114) { b.pose = 1; return; } b.fly = false; b.thread = false; if (t === 114) b.vy = 6; if (b.ground) { b.pose = 0; if (!b.k) { b.k = 1; quake(b, 2.7, 55); b.stun = 34; } return t > 175; } },
  brood(b, t, P) { b.pose = t < 40 ? 1 : 0; if (t === 26) { const near = enemies.filter(e => e.brood).length; for (let k = near; k < (b.rage ? 3 : 2); k++) { const e = makeFoe("weaver", P.c + (k % 2 ? 40 : -40), GROUND_BASE, A0(), A1(), () => 0.99); e.hp = e.maxHp = 3; e.brood = true; enemies.push(e); spawnParticles(e.x + 10, e.y + 8, "#f0f3ff", 14, 2.2); } play("slime"); } return t > 84; },
  // --- Topielnik ---
  orbs(b, t, P) { b.pose = t < 70 ? 1 : 0; if (t % 16 === 15 && t < (b.rage ? 82 : 50)) { shots.push({ kind: "water", x: P.c + b.dir * 26, y: b.y + 18, vx: b.dir * 1.4, vy: -1.6, home: 0.055, g: 0, r: 5, life: 210 }); play("orb"); } return t > 125; },
  dive(b, t, P) { if (t < 22) { b.alpha = 1 - t / 22; if (t === 1) play("blink"); return; } if (t === 22) { b.x = clamp(P.x - b.w / 2, A0(), A1() - b.w); b.y = 62; } if (t < 50) { b.alpha = Math.min(1, (t - 22) / 16); b.pose = 1; return; } if (b.y < GROUND_BASE - b.h) { b.y = Math.min(GROUND_BASE - b.h, b.y + 5.5); if (b.y >= GROUND_BASE - b.h) { b.pose = 0; b.stun = b.rage ? 45 : 65; quake(b, 2.4, 45, "tide"); } return; } return b.stun === 0; },
  tide(b, t, P) { if (t < 22) { b.alpha = 1 - t / 22; if (t === 1) play("blink"); return; } if (t === 22) { b.k = P.x > gateX ? 1 : -1; b.x = b.k > 0 ? A0() : A1() - b.w; b.y = 132; b.dir = b.k; } b.alpha = Math.min(1, (t - 22) / 16); b.pose = t < 66 ? 1 : 0; if (t === 56 || (b.rage && t === 92)) { shots.push({ kind: "tide", x: b.k > 0 ? A0() - 4 : A1() + 4, y: GROUND_BASE, fy: GROUND_BASE, hh: 24, vx: b.k * 3, vy: 0, g: 0, r: 9, life: 108, solid: true }); play("erupt"); } return t > 150; },
  // --- Popiołomir ---
  ring(b, t) { b.pose = t < 52 ? 1 : 0; if (t === 28 || t === 48 || (b.rage && t === 68)) { const n = b.rage ? 14 : 11; for (let k = 0; k < n; k++) { const a = k / n * 6.283 + t * 0.1; shots.push({ kind: "ember", x: b.x + b.w / 2, y: b.y + 24, vx: Math.cos(a) * 1.9, vy: Math.sin(a) * 1.9, g: 0, r: 3, life: 130 }); } play("erupt"); addShake(3); } return t > 120; },
  axe(b, t, P) { if (t < 30) { b.pose = 1; face(b, P); if (Math.abs(P.x - P.c) > 46) b.x += b.dir * 1.6; return; } b.pose = 0; if (t === 30) { hazard(P.c + b.dir * 36, 66, 46, 1, 12, "slash"); hazards[hazards.length - 1].dir = b.dir; shots.push({ kind: "crescent", col: "#ff9a5c", x: P.c + b.dir * 30, y: 206, vx: b.dir * 4.3, vy: 0, g: 0, r: 8, life: 70 }); } if (b.rage && t === 52) { b.k = 1; hazard(P.c + b.dir * 60, 26, 56, 18, 20, "lava"); } return t > 94; },
  blasts(b, t, P) { b.pose = t < 64 ? 1 : 0; if (t % 17 === 12 && t < (b.rage ? 98 : 64)) hazard(clamp(P.x + P.v * 10, A0(), A1()), 34, 54, 32, 18, "lava"); return t > 130; },
  // --- Błyskomór ---
  spores(b, t, P) { b.pose = t < 68 ? 1 : 0; if (t % 15 === 14 && t < (b.rage ? 80 : 52)) { face(b, P); const k = (t / 15 | 0) - 1; shots.push({ kind: "void", x: P.c + b.dir * 14, y: b.y + 4, vx: b.dir * 1.5, vy: -1.4 + k * 0.45, home: 0.036, g: 0, r: 4, life: 190 }); spawnParticles(P.c + b.dir * 14, b.y + 4, "#bff8ea", 8, 2, { glow: 1, g: 0 }); play("orb"); } return t > 118; },
  myc(b, t, P) { b.pose = t < 62 ? 1 : 0; if (t % 16 === 12 && t < (b.rage ? 96 : 64)) hazard(clamp(P.x + P.v * 11, A0(), A1()), 24, 48, 26, 24, "myc"); return t > 122; },
  bounce(b, t, P) { if (t < 24) { b.pose = 1; face(b, P); return; } if (t === 24) { b.vy = -6.0; b.vx = clamp((P.x - P.c) / 44, -3.5, 3.5); play("spring"); } if (t > 26 && b.ground) { b.vx = 0; b.pose = 0; if (!b.k) { b.k = 1; quake(b, 2.6, 52); for (const k of [-1.8, -0.7, 0.7, 1.8]) shots.push({ kind: "void", x: P.c, y: b.y + 20, vx: k, vy: -3.5 - Math.abs(k) * 0.2, g: 0.13, r: 4, life: 130 }); if (b.rage) { b.k = 2; setTimeoutTicks(b, 16, () => { if (!b.dead) { b.vy = -5.4; b.vx = clamp((player.x + 6 - (b.x + b.w / 2)) / 40, -3.4, 3.4); b.k = 3; play("spring"); } }); } } else if (b.k === 3) { b.k = 4; quake(b, 3.1, 54); } return t > (b.rage ? 142 : 104); } },
  // --- Wszebór Pusty ---
  combo(b, t, P) { const k = Math.floor(t / 34), q = t % 34, n = b.rage ? 4 : 3; if (k >= n) { b.vx = 0; b.pose = 0; return t > n * 34 + 44; } if (q < 15) { b.pose = 1; b.vx = 0; face(b, P); } else if (q === 15) { b.vx = b.dir * 4.8; b.pose = 0; hazard(P.c + b.dir * 34, 56, 52, 1, 10, "slash"); hazards[hazards.length - 1].dir = b.dir; if (k === n - 1) shots.push({ kind: "crescent", col: "#c9a2ff", x: P.c + b.dir * 26, y: 206, vx: b.dir * 4.4, vy: 0, g: 0, r: 8, life: 75 }); } else if (q > 25) b.vx = 0; },
  swords(b, t, P) { b.pose = t < 60 ? 1 : 0; if (t === 24 || (b.rage && t === 70)) { const safe = P.x + (Math.random() - 0.5) * 120; for (let x = A0() + 6; x < A1(); x += 24) if (Math.abs(x - clamp(safe, A0() + 30, A1() - 30)) > 30) shots.push({ kind: "spear", x, y: 0, vx: 0, vy: 7, g: 0, r: 4, life: 90, wait: 44 }); play("blink"); } return t > 132; },
  blink(b, t, P) { if (t < 16) { b.alpha = 1 - t / 16; if (t === 1) play("blink"); return; } if (t === 16) { const o = player.facing; b.x = clamp(P.x - o * 46 - b.w / 2, A0(), A1() - b.w); face(b, { x: P.x, c: b.x + b.w / 2 }); spawnParticles(b.x + 13, b.y + 30, "#c9a2ff", 18, 2.6, { glow: 1, g: 0 }); } b.alpha = Math.min(1, (t - 16) / 8); if (t < 42) { b.pose = 1; return; } b.pose = 0; if (t === 42) { hazard(b.x + 13 + b.dir * 36, 60, 54, 1, 11, "slash"); hazards[hazards.length - 1].dir = b.dir; } if (b.rage && !b.k && t > 58) { b.k = 1; b.t = 0; } return t > 92; },
  void(b, t) { b.pose = t < 80 ? 1 : 0; if (t > 20 && t < (b.rage ? 92 : 64) && t % 4 === 0) { const a = t * 0.21; for (const o of [0, Math.PI]) shots.push({ kind: "void", x: b.x + 13, y: b.y + 26, vx: Math.cos(a + o) * 1.8, vy: Math.sin(a + o) * 1.8, g: 0, r: 3, life: 140 }); if (t % 12 === 0) play("blink"); } return t > 130; }
};
function face(b, P) { if (Math.abs(P.x - P.c) > 5) b.dir = P.x < P.c ? -1 : 1; }
function quake(b, v, life, kind = "quake") { addShake(6); play("bossLand"); for (const o of [-1, 1]) { shots.push({ kind, x: b.x + b.w / 2 + o * b.w * 0.5, y: GROUND_BASE, fy: GROUND_BASE, hh: 16, vx: o * v, vy: 0, g: 0, r: 7, life, solid: true }); spawnParticles(b.x + b.w / 2 + o * 18, GROUND_BASE - 2, "#8b98a8", 10, 2.6); } }
function setTimeoutTicks(b, n, f) { (b.later = b.later || []).push([n, f]); }
function bossStep(b, atk, dmg, struck, enchant) {     // zwraca true, gdy gracz zginął
  const B = BOSS[b.name], P = { x: player.x + 6, y: player.y + 12, v: player.vx, c: b.x + b.w / 2 }, near = Math.abs(P.x - P.c) < 270, gy = GROUND_BASE - b.h;
  if (b.flash > 0) b.flash--; if (b.chill > 0) b.chill--; if (b.burn > 0 && --b.burn % 25 === 0) { b.hp--; spawnParticles(P.c, b.y + 16, "#fb923c", 6, 1.6, { glow: 1 }); }
  if (b.intro < 0 && Math.abs(P.x - P.c) < 230) { b.intro = 170; titleT = 0; addShake(5); play("roar"); }
  if (b.intro > 0) b.intro--;
  if (b.later) { for (const l of b.later) if (--l[0] === 0) l[1](); b.later = b.later.filter(l => l[0] > 0); }
  if (!b.rage && b.hp < b.maxHp * 0.5) { b.rage = true; addShake(8); play("roar"); spawnParticles(P.c, b.y + b.h / 2, "#ff5d6e", 40, 3.8, { glow: 1, g: 0 }); }
  const wasAir = b.y < gy - 1, fly = B.fly || b.fly; b.ground = b.y >= gy - 0.5;
  if (b.stun > 0) { b.stun--; b.vx = 0; if (b.stun % 12 === 0) spawnParticles(P.c, b.y + 2, "#ffe27a", 2, 1.2, { g: 0, glow: 1 }); if (b.st !== "idle") { b.t++; } }
  else if (b.intro > 110) b.pose = b.intro % 8 < 4 ? 1 : 0;
  else if (b.st === "idle") {
    b.t++; b.pose = 0; b.alpha = 1;
    if (near) {
      face(b, P); const v = B.sp * (b.rage ? 1.35 : 1) * (b.chill > 0 ? 0.5 : 1);
      if (B.fly) { b.x += clamp(P.x - b.dir * 62 - P.c, -v, v); b.y += (GROUND_BASE - b.h - 30 + Math.sin(ticks * 0.05) * 10 - b.y) * 0.05; } else if (Math.abs(P.x - P.c) > 26) b.x += b.dir * v;
      if (b.t > Math.max(18, ((b.rage ? 34 : 62) - diff() * 1.2) * D().pause)) { b.st = B.moves[b.n++ % B.moves.length]; b.t = 0; b.k = 0; b.vx = 0; }
    }
  }
  if (b.st !== "idle" && b.stun === 0) { b.t++; if (BOSS_MOVES[b.st](b, b.t, { ...P, c: b.x + b.w / 2 })) { b.st = "idle"; b.t = 0; b.vx = 0; b.fly = false; b.alpha = 1; } }
  b.x = clamp(b.x + b.vx, A0(), A1() - b.w);
  if (!fly) { b.vy += 0.24; b.y += b.vy; if (b.y >= gy) { b.y = gy; b.vy = 0; b.ground = true; } else b.ground = false; }
  const solid = b.alpha > 0.6;
  if (solid && struck(b)(b)) { b.x = clamp(b.x + player.facing * knock(b.h * b.w / 190), A0(), A1() - b.w); b.hp -= dmg * (b.stun > 0 ? 1.5 : 1); b.flash = 10; addShake(4); hitStop = 4; enchant(b); play("hit"); if (player.pogoMode && atk) pogoBounce(-5.5); spawnParticles(P.c, b.y + b.h * 0.4, getAttackColor(), 18, 3.2, { glow: 1 }); }
  if (b.hp <= 0) { b.dead = true; shots = []; hazards = []; enemies.filter(e => e.brood).forEach(e => e.hp = 0); addShake(9); hitStop = 12; play("bossDie"); spawnParticles(P.c, b.y + b.h / 2, "#ffd24a", 60, 4.6, { glow: 1 }); spawnParticles(P.c, b.y + b.h / 2, TH.glow, 40, 3.2, { glow: 1, g: -0.02 }); for (let k = 0; k < 14; k++) coinsList.push({ x: P.c, y: b.y + 14, vx: (Math.random() - 0.5) * 4.5, vy: -3 - Math.random() * 2, collected: false }); for (let k = 0; k < 4; k++) soulOrbs.push({ x: P.c + k * 8 - 12, y: b.y + 10 }); dropBossSword(b, P.c); return false; }
  return solid && b.stun === 0 && player.dashTimer === 0 && rectHit(player, { x: b.x + b.w * 0.18, y: b.y + 8, w: b.w * 0.64, h: b.h - 8 }) && damagePlayer(1, 2, P.c);
}
function bossEyes(b, E, cx, fy) {                    // wzrok płynnie idzie za graczem, najwyżej o pół piksela w każdą stronę
  const tx = clamp((player.x + 6 - cx) * b.dir / 60, -0.5, 0.5), ty = clamp((player.y + 12 - (b.y + b.h * 0.3)) * fy / 50, -0.5, 0.5);
  b.ex = (b.ex || 0) + (tx - (b.ex || 0)) * 0.16; b.ey = (b.ey || 0) + (ty - (b.ey || 0)) * 0.16;
  for (let k = 0; k < 2; k++) for (const [x, y, w, h, c] of E) {      // dwa przebiegi, żeby połówka piksela nie gasiła blasku
    ctx.fillStyle = c; ctx.fillRect(x + b.ex, y + b.ey, w, h); }
}
function drawBoss(b) {
  const S = bossSprites(b.name), B = BOSS[b.name], cx = b.x + b.w / 2, fr = b.pose ? 4 + (time >> 3) % 2 : (time >> (b.rage ? 2 : 3)) % 4;
  if (b.thread) R(ctx, "#e9e4f4", cx, 0, 1, b.y + 6);
  ctx.globalAlpha = b.alpha * 0.8; shadowAt(cx, GROUND_BASE - 1, b.w + 12); ctx.globalAlpha = b.alpha;
  const sh = b.pose && b.stun === 0 ? (time % 4 < 2 ? 1 : 0) : 0; ctx.save(); ctx.translate(Math.round(cx) + sh, Math.round(b.y + b.h + 2)); const fy = b.thread && b.st === "ceiling" && b.t < 114 ? -1 : 1; ctx.scale(b.dir, fy); if (b.thread && b.t < 114) ctx.translate(0, b.h); ctx.drawImage((b.flash > 6 ? S.w : S.f)[fr], -64, -104); if (b.flash <= 6) bossEyes(b, S.eyes[fr], cx, fy); ctx.restore(); ctx.globalAlpha = 1;
  if (b.stun > 0) for (let k = 0; k < 3; k++) { const a = time * 0.12 + k * 2.1; R(ctx, "#ffe27a", cx + Math.cos(a) * 16 - 1, b.y - 6 + Math.sin(a) * 4, 3, 3); }
  if (b.rage && time % 3 === 0) particles.push({ x: b.x + Math.random() * b.w, y: b.y + Math.random() * b.h, vx: 0, vy: -0.9, life: 20, color: "#ff5d6e", size: 1, g: 0, glow: 1 });
  if (b.name === "Błyskomór" && time % 6 === 0 && b.alpha > 0.5) { const k = time / 6 % 5 | 0, X = [24, 35, 48, 61, 72][k], Y = [44, 33, 27, 32, 43][k]; particles.push({ x: cx + (X - 48) * b.dir, y: b.y + b.h - 86 + Y, vx: (X - 48) * 0.012 * b.dir, vy: -0.55, life: 34, color: k % 2 ? "#bff8ea" : "#7fe6cf", size: 1, g: -0.004, glow: 1 }); }
  light(cx, b.y + b.h * 0.4, 88, B.light, 0.85 * b.alpha); light(cx + b.dir * 14, b.y + 10, 40, "255,240,220", 0.4 * b.alpha);
}
