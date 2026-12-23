
// ---------- 6. LOGIKA ----------
function spawnParticles(x, y, color, count, speed = 2.2, o = {}) {
  if (particles.length > 500) return;
  for (let i = 0; i < count; i++) {
    const ang = Math.random() * Math.PI * 2, spd = Math.random() * speed;
    particles.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 0.7, life: 15 + Math.random() * 15, color, size: Math.random() < 0.4 ? 2 : 1, g: o.g === undefined ? 0.08 : o.g, glow: o.glow });
  }
}
function getCurrentSword() { return state.swords.find(s => s.id === state.equippedSword) || state.swords[0]; }
function getAttackColor() {
  if (state.enchant === "fire") return "#fb923c";
  if (state.enchant === "ice") return "#38bdf8";
  if (state.enchant === "soul") return "#c084fc";
  return getCurrentSword().color;
}
function getReach() { return getCurrentSword().range + state.swordLevel * 2 + (player.combo === 3 ? 9 : 0); }
function triggerJump() { if (!paused) player.jumpBuf = 6; }
function triggerDash() {
  if (paused || player.dashCd > 0) return;
  const m = state.skills.masterDash;
  player.dashTimer = m ? 11 : 8; player.dashCd = m ? 24 : 36;
  player.vx = player.facing * (m ? 6.2 : 5.0); player.vy = 0; player.squashX = 1.25; player.squashY = 0.8;
  spawnParticles(player.x + 6, player.y + 14, "#e7a6ff", 12, 2.2, { g: 0, glow: 1 }); play("dash");
}
function triggerAttack() {
  if (paused || player.atkCd > 0) return;
  player.atkTimer = 9; player.atkCd = { quick: 10, heavy: 18 }[swordPerk()] || 14; player.drawn = 48;
  player.pogoMode = !player.onGround && !player.swim && (keys.down || player.vy > 0.2);      // pogo przy każdym spadaniu
  if (!player.pogoMode) { player.combo = (player.combo % 3) + 1; player.comboReset = 38; player.vx += player.facing * (player.combo === 3 ? 2.6 : 1.4); } else player.combo = 1;
  play("slash", player.combo);
  const col = getAttackColor();
  if ((state.skills.soulWave || swordPerk() === "wave") && !player.pogoMode && player.combo === 3) { waves.push({ x: player.x + (player.facing > 0 ? 14 : -10), y: player.y + 6, vx: player.facing * 4.5, life: 45, color: col }); play("wave"); }
}
function addShake(v) { if (state.settings.shake) shake = Math.max(shake, v); }
function rectHit(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }
function dist(x1, y1, x2, y2) { return Math.hypot(x2 - x1, y2 - y1); }

// Siła odrzutu: ciężar miecza, poziom ostrza, 3. cios i umiejętność "Ciężka ręka" kontra masa celu
const SWORD_KB = { rusty: 1, emerald: 1.25, crystal: 0.7, crimson: 2 };
const swordForce = () => SWORD_KB[state.equippedSword] * (1 + (state.swordLevel - 1) * 0.08) * (player.combo === 3 && !player.pogoMode ? 1.6 : 1) * (state.skills.heavy ? 1.4 : 1);
const knock = mass => clamp(3.6 * swordForce() / mass, 0.2, 9);

// zwraca true, jeśli gracz zginął i poziom ruszył od nowa
function damagePlayer(amt, power = 1, srcX = null) {
  if (player.invuln > 0) return false;
  if (power > 1 && D().hard) amt = 2;
  const side = srcX === null ? 0 : srcX < player.x + 6 ? 1 : -1;
  player.hp -= amt; player.invuln = state.skills.tough ? 84 : 48; hurtT = 14 + power * 10; addShake(3 + power * 3.5); hitStop = Math.max(hitStop, power * 4); play("hurt"); if (power > 1) play("splat");
  player.vy = -2.4 - power * 0.6; if (side) { player.vx = side * (2 + power * 1.3); player.lock = 5 + power * 4; }
  ketchup(power, side); spawnParticles(player.x + 6, player.y + 12, "#d3202a", 10 + power * 10, 2 + power, {});
  if (player.hp <= 0 && state.skills.secondChance && !player.saved) { player.saved = true; player.hp = 1; player.invuln = 130; flash = 0.8; spawnParticles(player.x + 6, player.y + 10, "#8dffd0", 50, 4, { glow: 1, g: 0 }); play("heal"); }
  updateUI();
  if (player.hp <= 0) {
    const atBoss = !custom && boss && !boss.dead && boss.intro >= 0 && D().check; initLevel(state.levelIdx);
    if (atBoss) { const p = platforms.find(p => p.arena); player.x = player.safeX = Math.max(p.x + 16, gateX - 255); enemies = enemies.filter(e => e.x < player.x - 60); camX = clamp(player.x - W * 0.42, 0, curL().length - W); titleT = 0; }   // punkt kontrolny przed bossem
    return true;
  }
  return false;
}
let toastMsg = "", toastCol = "#fff", toastT = 0;
function toast(m, c = "#ffe27a") { toastMsg = m; toastCol = c; toastT = 220; play("chest"); }
function pogoBounce(v) { pogoFx(); player.vy = v * (state.skills.pogoPlus ? 1.12 : 1); player.jumpsLeft = state.skills.doubleJump ? 1 : 0; player.dashCd = 0; }

// Portal: przejście dopiero po kliknięciu (LPM) albo E, gdy król stoi przy otwartej bramie
let wantGate = false;
const atGate = () => (!boss || boss.dead) && Math.abs(player.x - gateX - 6) < 22 && player.y > GROUND_BASE - 70;
function interact() { if (paused || !atGate()) return false; wantGate = true; return true; }

function update() {
  if (paused) return;
  ticks++;
  if (titleT > 0) titleT--;
  if (hurtT > 0) hurtT--;
  if (hitStop > 0) { hitStop--; return; }
  if (shake > 0) shake *= 0.85;

  for (const mp of movingPlatforms) {
    const px = mp.x; mp.x = mp.startX + Math.sin(ticks * mp.speed + mp.phase) * mp.rangeX; mp.y = mp.startY + Math.cos(ticks * mp.speed + mp.phase) * mp.rangeY; mp.dx = mp.x - px;
  }
  for (const k of ["invuln", "dashCd", "atkCd", "atkTimer", "jumpBuf"]) if (player[k] > 0) player[k]--;
  if (player.comboReset > 0 && --player.comboReset === 0) player.combo = 0;
  if (player.onGround) { player.coyote = 6; player.jumpsLeft = state.skills.doubleJump ? 2 : 1; } else if (player.coyote > 0) player.coyote--;
  player.squashX += (1 - player.squashX) * 0.25; player.squashY += (1 - player.squashY) * 0.25;

  if (player.dashTimer > 0) {
    player.dashTimer--;
    if (ticks % 2 === 0) player.afterimages.push({ x: player.x, y: player.y, facing: player.facing, life: 10 });
  } else {
    let tv = 0;
    const rs = state.skills.swift ? 2.65 : 2.3;
    if (keys.left) { tv = -rs; player.facing = -1; }
    if (keys.right) { tv = rs; player.facing = 1; }
    if (player.slow > 0) { player.slow--; tv *= 0.5; }
    if (player.swim) tv *= 0.74;
    if (player.lock > 0) { player.lock--; player.vx *= 0.94; } else player.vx += (tv - player.vx) * 0.35;
  }
  if (player.onGround && Math.abs(player.vx) > 0.5) {
    const old = Math.floor(player.run / 4); player.run = (player.run + Math.abs(player.vx) * 0.13) % 8;
    if (Math.floor(player.run / 4) !== old) { play(player.ground && (player.ground.kind === "rope") ? "plank" : "step"); spawnParticles(player.x + 6, player.y + 23, TH.moss[1], 2, 1.0); }
  }
  if (flood) swimJump();
  if (player.jumpBuf > 0) {
    const air = player.coyote <= 0;
    if (air && state.skills.wallJump && player.wall) { player.vy = -5; player.vx = -player.wall * 3.6; player.facing = -player.wall; player.lock = 9; player.jumpBuf = 0; player.squashX = 0.8; player.squashY = 1.2; spawnParticles(player.x + 6 + player.wall * 6, player.y + 14, "#8b98a8", 8, 1.8); play("jump"); player.wall = 0; } else
    if (!air || player.jumpsLeft > 0) {
      player.vy = air ? -4.7 : -5.1; player.jumpsLeft = air ? player.jumpsLeft - 1 : (state.skills.doubleJump ? 1 : 0);
      player.coyote = 0; player.jumpBuf = 0; player.onGround = false; player.squashX = 0.78; player.squashY = 1.22;
      spawnParticles(player.x + 6, player.y + 23, air ? TH.glow : TH.moss[2], air ? 12 : 7, 1.7, air ? { glow: 1, g: 0 } : {}); play(air ? "jump2" : "jump"); jumpFx(air);
    }
  }
  if (player.dashTimer === 0 && !(flood && swimStep())) player.vy = Math.min(5.8, player.vy + 0.26);

  const lvl = curL();
  player.x = clamp(player.x + player.vx, 4, lvl.length - 16);
  const wasOn = player.onGround, wasP = player.ground, fall = player.vy;
  player.wall = 0;
  // ściany bloków terenu
  for (const p of platforms) if (p.kind === "ground" && player.y + player.h > p.y + 9 && player.x + player.w > p.x && player.x < p.x + p.w) {
    if (player.x + player.w / 2 < p.x + p.w / 2) { player.x = p.x - player.w; player.wall = 1; } else { player.x = p.x + p.w; player.wall = -1; }
    player.vx = 0; if (state.skills.wallJump && player.vy > 1.1 && player.y + 12 > p.y) { player.vy = 1.1; if (ticks % 5 === 0) spawnParticles(player.x + 6 + player.wall * 6, player.y + 18, "#8b98a8", 1, 0.8); }
  }
  if (flood) rockX();
  player.onGround = false; player.ground = null; player.y += player.vy; if (flood) rockY();
  for (const b of bridges) if (b.kind === "rope") b.target = 0;
  for (const p of platforms.concat(movingPlatforms)) {
    if (p.off || player.x + player.w <= p.x + 2 || player.x >= p.x + p.w - 2 || player.vy < 0) continue;
    const top = surf(p, player.x + 6), feet = player.y + player.h;
    const stick = wasOn && wasP === p && (p.kind === "rope" || p.kind === "lift") && feet < top && feet > top - 5;   // trzymaj się ruchomego podłoża
    if (stick || (feet >= top && feet - player.vy <= top + 7)) {
      player.y = top - player.h; player.vy = 0; player.onGround = true; player.ground = p;
      if (p.dx) player.x += p.dx;
      if (p.kind === "rope") { p.target = 5; p.dipX = player.x + 6; if (!wasOn) p.dip += fall * 1.6; }
      if (p.kind === "crumble" && !p.cr) { p.cr = 1; play("plank"); }
      if ((p.kind === "ground" || p.safe) && player.x > p.x + 14 && player.x < p.x + p.w - 26) { player.safeX = player.x; player.safeY = p.y - player.h; }
      if (!wasOn && fall > 1.5) { player.squashX = 1.22; player.squashY = 0.8; spawnParticles(player.x + 6, player.y + 23, "#8b98a8", 6, 1.4); play(p.kind === "rope" ? "plank" : "land"); }
    }
  }
  for (const b of bridges) if (b.kind === "rope") b.dip += (b.target - b.dip) * 0.14;
  if (parkour || custom) for (const p of platforms) if (p.kind === "crumble" && p.cr) {          // półka pęka, spada i po chwili wraca
    p.cr++; if (p.cr % 6 === 0 && !p.off) spawnParticles(p.x + Math.random() * p.w, p.y + 12, "#8b98a8", 2, 1); if (p.cr === 36) { p.off = true; play("wood"); spawnParticles(p.x + p.w / 2, p.y + 8, "#8b98a8", 16, 2.4); } if (p.cr > 170) { p.cr = 0; p.off = false; } }
  for (const s of springs) { s.s *= 0.88; if (player.vy >= 0 && Math.abs(player.x + 6 - s.x) < (player.vy > 0 ? 15 : 7) && player.y + 24 > s.y - 13 && player.y + 24 < s.y + 4) { player.vy = -7.6; player.onGround = false; player.ground = null; player.coyote = 0; player.jumpsLeft = state.skills.doubleJump ? 1 : 0; player.dashCd = 0; s.s = 1; player.squashX = 0.7; player.squashY = 1.35; play("spring"); spawnParticles(s.x, s.y - 12, TH.glow, 14, 2.4, { glow: 1 }); } }
  if (parkour || custom) runT++;
  if (flood) floodStep();
  if (player.drawn > 0 && --player.drawn === 0) play("sheath");
  if (player.y > H + 15) { const { safeX, safeY } = player; if (parkour ? (ketchup(0.4, 0), play("hurt"), true) : !damagePlayer(1, 1)) { player.x = safeX; player.y = safeY - 12; player.vy = 0; player.vx = 0; fade = 0.8; } }

  for (let i = player.afterimages.length - 1; i >= 0; i--) if (--player.afterimages[i].life <= 0) player.afterimages.splice(i, 1);

  // atak
  const sword = getCurrentSword(), reach = getReach(), pcx = player.x + 6, pcy = player.y + 12;
  let atk = null;
  if (player.atkTimer > 0) atk = player.pogoMode ? { x: player.x - 6, y: player.y + 18, w: 24, h: 20 } : player.facing > 0 ? { x: player.x + 8, y: player.y - 3, w: reach + 2, h: 28 } : { x: player.x + 2 - reach, y: player.y - 3, w: reach + 2, h: 28 };
  const dmg = (sword.dmg + (state.swordLevel - 1)) * (player.combo === 3 && state.skills.fury && !player.pogoMode ? 2 : 1) * (player.pogoMode && state.skills.pogoPlus ? 1.5 : 1) + (player.combo === 3 ? 2 : 0);
  if (atk) for (const p of plants) {                 // koszenie trawy mieczem
    if (!p.cut && p.t !== "shroom" && p.t !== "vshroom" && p.t !== "crystal" && p.x > atk.x && p.x < atk.x + atk.w && p.y > atk.y && p.y - p.h < atk.y + atk.h) { p.cut = true; spawnParticles(p.x, p.y - p.h * 0.6, p.t === "bell" ? TH.glow : TH.moss[2], p.t === "blade" ? 1 : 5, 1.8, { g: 0.04 }); p.h = Math.min(p.h, 3); }
  }
  for (let i = waves.length - 1; i >= 0; i--) { waves[i].x += waves[i].vx; if (--waves[i].life <= 0) waves.splice(i, 1); }

  for (const s of saws) {
    s.angle += 0.5; if (s.rx) s.x = s.bx + Math.sin(ticks * s.sp) * s.rx;
    if (atk && player.pogoMode && rectHit(atk, { x: s.x - s.r, y: s.y - s.r, w: s.r * 2, h: s.r * 2 })) {
      if (player.vy > -2) { pogoBounce(-5.6); addShake(3); hitStop = 2; spawnParticles(s.x, s.y - s.r, "#fff2a8", 14, 3.2, { glow: 1 }); play("clang"); }
    } else if (player.dashTimer === 0 && dist(clamp(s.x, player.x, player.x + player.w), clamp(s.y, player.y, player.y + player.h), s.x, s.y) < s.r - 1) { if (damagePlayer(1, 2, s.x)) return; }
  }
  spawnersStep(atk);
  for (const b of barrels) if (!b.broken && atk && rectHit(atk, { x: b.x, y: b.y, w: 14, h: 16 })) {
    b.broken = true; if (player.pogoMode) pogoBounce(-5); addShake(3); spawnParticles(b.x + 7, b.y + 8, "#a9713c", 16, 2.8); spawnParticles(b.x + 7, b.y + 8, "#59606e", 5, 2.4); play("wood");
    const drop = !custom && state.swords.find(s => !s.owned && !s.boss);
    if (barrelGear(b.x + 7, b.y)) {}
    else if (drop) { drop.owned = true; state.equippedSword = drop.id; spawnParticles(b.x + 7, b.y, drop.color, 22, 3.0, { glow: 1, g: 0.02 }); play("sword"); saveGame(); }
    else for (let k = 0; k < 4; k++) coinsList.push({ x: b.x + 7, y: b.y, vx: (Math.random() - 0.5) * 3, vy: -2.5 - Math.random() * 1.5, collected: false });
  }
  for (const c of chests) { const box = { x: c.x, y: c.y, w: 18, h: 13 };
    if (!c.opened && ((atk && rectHit(atk, box)) || rectHit(player, box))) { c.opened = true; if (atk && player.pogoMode) pogoBounce(-5); addShake(2.5); play("chest"); spawnParticles(c.x + 9, c.y + 3, "#ffd24a", 18, 2.6, { glow: 1 }); for (let k = 0; k < 6; k++) coinsList.push({ x: c.x + 9, y: c.y, vx: (Math.random() - 0.5) * 3.5, vy: -2.8 - Math.random() * 1.5, collected: false }); } }
  for (const c of coinsList) {
    if (c.collected) continue;
    if (state.skills.magnet && !c.vx) { const a = pcx - c.x, b = pcy - c.y, l = Math.hypot(a, b); if (l < 78 && l > 1) { c.x += a / l * 3; c.y += b / l * 3; } }
    if (c.vx || c.vy) { c.x += c.vx || 0; c.y += c.vy || 0; c.vy = (c.vy || 0) + 0.18; if (c.vy > 0) { const f = floorAt(c.x, c.y) - 6; if (c.y > f) { c.y = f; c.vx = 0; c.vy = 0; } } if (c.y > H + 30) c.collected = true; }
    if (dist(pcx, pcy, c.x, c.y) < 18) { c.collected = true; if (custom) custom.got = Math.min(custom.total, custom.got + (c.vx === undefined ? 1 : 0)); else state.coins++; spawnParticles(c.x, c.y, "#ffe27a", 6, 1.5, { glow: 1 }); play("coin"); saveGame(); updateUI(); }
  }
  for (let i = soulOrbs.length - 1; i >= 0; i--) {
    const o = soulOrbs[i], dx = pcx - o.x, dy = pcy - o.y, d = Math.hypot(dx, dy) || 1;
    if (d < 80) { o.x += dx / d * 3; o.y += dy / d * 3; } else o.y += Math.sin(ticks * 0.15 + i) * 0.3;
    if (ticks % 4 === 0) particles.push({ x: o.x, y: o.y, vx: 0, vy: -0.2, life: 14, color: "#d8fff4", size: 1, g: 0, glow: 1 });
    if (d < 12) { state.soul = Math.min(100, state.soul + 25); soulOrbs.splice(i, 1); play("orb"); vial.tv += (Math.random() - 0.5) * 0.5; vial.amp = 1;
      if (state.skills.soulHeal && state.soul >= 100 && player.hp < player.maxHp) { player.hp++; state.soul = 0; spawnParticles(pcx, player.y + 6, "#ffffff", 16, 2.2, { glow: 1, g: -0.03 }); play("heal"); }
      updateUI(); }
  }

  const struck = box => e => e.flash === 0 && ((atk && rectHit(atk, box)) || waves.some(w => rectHit({ x: w.x, y: w.y, w: 12, h: 12 }, box)));
  const enchant = e => { const pk = swordPerk(); if (state.enchant === "fire" || pk === "burn") e.burn = 65; if (state.enchant === "ice" || pk === "frost" || (pk === "root" && player.combo === 3)) e.chill = 90; if (pk === "root" && player.combo === 3) spawnParticles(e.x + e.w / 2, e.y + e.h - 2, "#57a354", 8, 1.6); if (pk === "spore") { state.soul = Math.min(100, state.soul + 4); vial.amp = 1; } };
  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i]; if (e.flash > 0) e.flash--; if (e.chill > 0) e.chill--;
    if (e.burn > 0) { if (ticks % 3 === 0) particles.push({ x: e.x + Math.random() * e.w, y: e.y + 6, vx: 0, vy: -0.8, life: 14, color: "#ff9a3c", size: 2, g: -0.02, glow: 1 }); if (--e.burn % 20 === 0) e.hp--; }
    if (Math.abs(e.x - player.x) < 420) foeStep(e);
    if (state.skills.shadowDash && player.dashTimer > 0 && e.flash === 0 && rectHit(player, e)) { e.hp -= dmg; e.flash = 10; e.kx = player.facing * 2; play("hit"); spawnParticles(e.x + e.w / 2, e.y + 8, "#e7a6ff", 14, 2.8, { glow: 1 }); }
    const box = { x: e.x, y: e.y, w: e.w, h: e.h }, mx = e.x + e.w / 2;
    if (struck(box)(e)) {
      const block = e.type === "brute" && e.tele === 0 && !player.pogoMode && (pcx - mx) * e.dir > 0;      // tarcza osłania przód
      e.hp -= block ? Math.ceil(dmg * 0.25) : dmg; e.flash = 10; const kb = knock(FOE[e.type].mass * (e.elite ? 1.5 : 1) * (block ? 3 : 1)); e.kx = player.pogoMode && atk ? 0 : player.facing * kb; if (kb > 4 && e.type !== "brute" && !player.pogoMode) e.vy = -Math.min(3, kb * 0.4); if (block) { player.vx = -player.facing * 3.2; player.lock = 6; } addShake(player.combo === 3 ? 4 : 2); hitStop = player.combo === 3 ? 4 : 2; enchant(e); play(block ? "clang" : "hit"); if (player.pogoMode && atk) pogoBounce(-5.3);
      if (e.type !== "brute") { e.tele = 0; e.act = Math.min(e.act, 4); } spawnParticles(mx, e.y + 8, block ? "#fff2a8" : getAttackColor(), 12, 2.8, { glow: 1 }); }
    if (e.hp <= 0) { spawnParticles(mx, e.y + 8, TH.glow, 18, 2.8, { glow: 1 }); spawnParticles(mx, e.y + 8, "#16121f", 10, 2); play("kill"); soulOrbs.push({ x: mx, y: e.y + 4 }); if (state.enchant === "soul") soulOrbs.push({ x: mx - 6, y: e.y }); if (swordPerk() === "soul") soulOrbs.push({ x: mx + 6, y: e.y }); for (let k = 0; k < (e.elite ? 4 : 1); k++) coinsList.push({ x: mx, y: e.y + 4, vx: (Math.random() - 0.5) * 2.4, vy: -2.2, collected: false }); enemies.splice(i, 1); continue; }
    if (player.dashTimer === 0 && (rectHit(player, { x: e.x + 3, y: e.y + 4, w: e.w - 6, h: e.h - 4 }) || (e.hitT > 0 && rectHit(player, { x: mx + (e.dir > 0 ? 4 : -30), y: e.y, w: 26, h: e.h }))) && damagePlayer(1, e.type === "brute" || e.elite ? 2 : 1, mx)) return;
  }
  if (shotsStep(atk)) return;
  if (boss && !boss.dead && bossStep(boss, atk, dmg, struck, enchant)) return;

  if (wantGate && atGate()) {
    wantGate = false; if (custom) { customDone(); return; }
    play("gate");
    if (flood) { floodDone(); return; }
    if (parkour) {                                   // nagroda za czas
      const s = runT / 60, medal = s < 32 ? 2 : s < 48 ? 1 : 0, n = [8, 15, 25][medal]; state.coins += n; state.levelIdx++; saveGame(); populateLevelSelect(); newRun(state.levelIdx); toast(["Brązowy", "Srebrny", "Złoty"][medal] + " czas " + s.toFixed(1) + " s: +" + n + " monet", ["#d08a52", "#dfe7f2", "#ffd24a"][medal]); return;
    }
    if (floodIdx(state.levelIdx) >= 0) { state.unlockedLevel = Math.max(state.unlockedLevel, state.levelIdx + 1); saveGame(); populateLevelSelect(); startFlood(floodIdx(state.levelIdx)); return; }
    if (hasParkour(state.levelIdx)) { state.unlockedLevel = Math.max(state.unlockedLevel, state.levelIdx + 1); saveGame(); populateLevelSelect(); startParkour(state.levelIdx); return; }
    if (state.levelIdx + 1 < LEVELS.length) { state.unlockedLevel = Math.max(state.unlockedLevel, state.levelIdx + 1); state.levelIdx++; saveGame(); populateLevelSelect(); newRun(state.levelIdx); }
    else { state.ng = (state.ng || 0) + 1; state.skins = Object.assign({}, state.skins, { pusty: true }); state.levelIdx = 0; saveGame(); populateLevelSelect(); newRun(0); }      // Nowa Gra+: od początku, ale trudniej
    return;
  }
  lootStep(); gearPopStep(); perkFx();
  for (let i = particles.length - 1; i >= 0; i--) { const p = particles[i]; p.x += p.vx; p.y += p.vy; p.vy += p.g; if (--p.life <= 0) particles.splice(i, 1); }
  camLook += (player.facing * 32 - camLook) * 0.035;                       // spokojna kamera: nie szarpie przy odwracaniu
  const tc = clamp(player.x - W * 0.42 + camLook, 0, lvl.length - W);
  camX += (tc - camX) * 0.08;
}

// otoczenie żyje także w menu i pauzie
function ambient() {
  time++; vialStep(); ketchupStep(); if (toastT > 0) toastT--;
  if (activeModal === "startModal") camX = (Math.sin(time * 0.0016 - 1.57) + 1) * 0.5 * Math.min(1300, curL().length - W - 420);      // w menu kamera płynie przez jaskinię
  if (fade > 0) fade = Math.max(0, fade - 0.03);
  const lvl = curL(), px = player.x + 6, gust = Math.sin(time * 0.008) * 0.5 + Math.sin(time * 0.021) * 0.3;
  for (const arr of [plants, vines]) for (const p of arr) {
    if (p.x < camX - 20 || p.x > camX + W + 20) continue;
    const d = p.x - px, near = arr === plants ? Math.abs(p.y - player.y - 24) < 14 : player.y < p.y + p.len && player.y + 24 > p.y;
    let f = gust * 0.12 + Math.sin(time * 0.045 + p.ph) * 0.05 - p.b * 0.07;
    if (near && Math.abs(d) < 11) f += (d >= 0 ? 1 : -1) * 0.32 + player.vx * 0.12;
    p.v = (p.v + f) * 0.88; p.b = clamp(p.b + p.v, -7, 7);
  }
  for (const f of fogClouds) { f.x += f.speed; if (f.x > W + 260) f.x = 0; }
  for (const m of motes) { const t = themeName(); m.x += Math.sin(time * 0.01 + m.ph) * 0.25 + (t === "blue" ? -0.2 : 0.06); m.y += t === "blue" ? 0.22 * m.z : t === "red" ? -0.42 * m.z : t === "void" ? -0.22 * m.z : Math.cos(time * 0.013 + m.ph) * 0.16; if (m.y < -4) m.y = H; if (m.y > H + 4) m.y = -2; }
  if (state.settings.weather && lvl.rain) {
    for (const d of rainDrops) { d.x -= 1.2; d.y += d.speed; if (d.y > d.gy) { if (!paused && d.z > 0.4) particles.push({ x: camX + d.x, y: d.gy, vx: (Math.random() - 0.5) * 1.2, vy: -0.8, life: 7, color: "#9cc4ee", size: 1, g: 0.12 }); d.y = -8; d.x = Math.random() * (W + 60); } }
    if (!paused && Math.random() < 0.0009) { flash = 1; setTimeout(() => play("thunder"), 350); }
  }
  flash *= 0.93;
}
