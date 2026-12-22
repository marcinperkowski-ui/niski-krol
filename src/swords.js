
// ---------- MIECZE BOSSÓW: każdy boss raz upuszcza własne ostrze z unikatową cechą ----------
const BOSS_SWORDS = [
  { id: "b_moss",    boss: "Mszarnik",      shape: "moss",    name: "Mszysty Kieł",       dmg: 2, range: 32, kb: 1.5, color: "#7cc04e", perk: "root",  desc: "3. cios oplata wroga korzeniami (spowalnia)" },
  { id: "b_flame",   boss: "Ignaroth",      shape: "flame",   name: "Żarowe Serce",       dmg: 3, range: 30, kb: 1.2, color: "#ff7a2c", perk: "burn",  desc: "Każdy cios podpala" },
  { id: "b_lance",   boss: "Lamentor",      shape: "lance",   name: "Lanca Ulewy",        dmg: 3, range: 46, kb: 0.9, color: "#8fd0ff", perk: "reach", desc: "Najdłuższy zasięg ze wszystkich ostrzy" },
  { id: "b_ice",     boss: "Szronogrom",    shape: "ice",     name: "Szronowy Kolec",     dmg: 4, range: 34, kb: 1.0, color: "#a9e4f6", perk: "frost", desc: "Każdy cios zamraża i spowalnia" },
  { id: "b_web",     boss: "Nićmora",       shape: "web",     name: "Nić Tkaczki",        dmg: 3, range: 36, kb: 0.6, color: "#d2a6ff", perk: "quick", desc: "Tniesz wyraźnie szybciej" },
  { id: "b_lantern", boss: "Topielnik",     shape: "lantern", name: "Latarnia Topielca",  dmg: 4, range: 36, kb: 1.1, color: "#7fffe9", perk: "soul",  desc: "Dodatkowa dusza z każdego wroga" },
  { id: "b_spore",   boss: "Błyskomór",     shape: "spore",   name: "Grzybnia Dusz",      dmg: 5, range: 38, kb: 1.0, color: "#bff8ea", perk: "spore", desc: "Trafienia napełniają kulę duszy" },
  { id: "b_axe",     boss: "Popiołomir",    shape: "axe",     name: "Topór Zgliszcz",     dmg: 6, range: 40, kb: 2.3, color: "#ff9a5c", perk: "heavy", desc: "Wolny, ale miażdży i mocno odrzuca" },
  { id: "b_void",    boss: "Wszebór Pusty", shape: "void",    name: "Ostrze Pustki",      dmg: 7, range: 42, kb: 1.6, color: "#c9b0ff", perk: "wave",  desc: "3. cios zawsze wypuszcza falę pustki" }
];
// zapisy sprzed tej wersji nie mają tych mieczy: dopisz je, a statystyki zawsze bierz z kodu
for (const b of BOSS_SWORDS) { const o = state.swords.find(s => s.id === b.id); if (o) Object.assign(o, b, { owned: o.owned }); else state.swords.push(Object.assign({}, b, { owned: false })); SWORD_KB[b.id] = b.kb; }
const swordPerk = () => getCurrentSword().perk || "";

// rysunek ostrza na płótnie 72x24 (ekwipunek, kuźnia, łup na ziemi)
function drawBlade(g, s) {
  const own = s.owned, sh = s.shape || s.id, c = own ? s.color : "#2b303c", d = own ? mix(s.color, "#0a1014", 0.5) : "#1d212b", w = own ? "#fff" : "#3a4150", au = own ? (sh === "void" ? "#b9a2e6" : "#e8a92e") : "#343a48";
  const [L, T] = { rusty: [44, 5], emerald: [48, 6], crystal: [52, 3], crimson: [50, 9], moss: [46, 6], flame: [46, 7], lance: [54, 3], ice: [48, 6], web: [50, 3], lantern: [46, 5], spore: [48, 6], axe: [48, 3], void: [52, 6] }[sh] || [46, 5];
  for (let i = 0; i < L; i++) {
    const tip = Math.min(1, (L - i) / (T * 1.3)); let hh = T * tip, yo = 0;
    if (sh === "emerald") hh += Math.sin(i * 0.5); if (sh === "crimson" && i % 9 === 4) hh += 2; if (sh === "flame") hh += Math.sin(i * 0.8) * 1.3; if (sh === "ice" && i % 6 < 2) hh += 2; if (sh === "moss" && i % 8 === 3) hh -= 1.5;
    if (sh === "web") yo = -Math.sin(i / L * Math.PI) * 2.2; if (sh === "axe" && i > L - 17 && i < L - 1) hh = 12 * Math.min(1, (L - 1 - i) / 3, (i - L + 17) / 3);
    hh = Math.max(1, Math.round(hh)); const top = Math.round(12 - hh / 2 + yo), col = own && sh === "flame" ? mix("#ff4a1c", "#ffe27a", i / L) : own && sh === "void" ? "#241a3c" : c;
    R(g, sh === "void" && own ? "#0c0814" : d, 18 + i, top, 1, hh); R(g, col, 18 + i, top, 1, Math.ceil(hh * 0.6)); if (i < L - 4) R(g, own && sh === "void" ? "#e6d4ff" : w, 18 + i, top + (sh === "axe" && hh > 4 ? hh - 1 : 0), 1, 1);
  }
  if (own) {
    if (sh === "moss") for (let i = 2; i < L - 6; i += 4) { R(g, i % 8 ? "#3a7a3a" : "#a5dc74", 18 + i, 9 - (i % 3 ? 0 : 1), 2, 1); if (i % 12 === 6) { R(g, "#57a354", 18 + i, 7, 3, 2); R(g, "#a5dc74", 19 + i, 7, 1, 1); } }
    if (sh === "flame") [[24, 6], [33, 5], [41, 7], [50, 5], [58, 8]].forEach(([x, y]) => R(g, x % 2 ? "#ffe27a" : "#ff9a3c", x, y, 1, 1));
    if (sh === "ice") { [[30, 15], [42, 16], [54, 15]].forEach(([x, y]) => R(g, "#e8fbff", x, y, 2, 2)); R(g, "#fff", 18 + L - 3, 11, 3, 2); }
    if (sh === "web") for (let k = 0; k < 4; k++) line(g, "#e9e4f4", 17, 12, 24 + k * 9, 10 - Math.sin((6 + k * 9) / L * Math.PI) * 2.2, 1);
    if (sh === "lantern") { blob(g, "#05060c", 16, 12, 4.5, 4.5); blob(g, "#8a6a3c", 16, 12, 3.8, 3.8); blob(g, "#baffec", 16, 12, 2.6, 2.6); R(g, "#fff", 15, 11, 2, 2); }
    if (sh === "spore") for (let i = 6; i < L - 6; i += 7) { blob(g, "#1d6b74", 18 + i, 12, 1.6, 1.6); R(g, "#e9fff8", 18 + i, 12, 1, 1); }
    if (sh === "void") [[26, 10], [37, 13], [49, 11], [61, 12]].forEach(([x, y]) => R(g, "#ffffff", x, y, 1, 1));
  }
  const gT = Math.min(T, 6) + (sh === "axe" || sh === "lance" ? 2 : 0);
  if (sh !== "lantern" || !own) { R(g, au, 15, 12 - gT, 3, gT * 2); R(g, own ? "#ffe9a0" : au, 15, 12 - gT, 1, gT * 2); }
  R(g, own ? (sh === "moss" ? "#4d3a20" : "#7b5230") : "#262b36", 5, 10, 10, 4); if (own && sh === "moss") for (let x = 6; x < 15; x += 3) R(g, "#57a354", x, 10, 1, 4);
  blob(g, au, 4, 12, 2.5, 3); R(g, c, 16, 11, 2, 2);
  return g.canvas;
}
const bladeCache = {};
function bladeSprite(s) { return bladeCache[s.id] || (bladeCache[s.id] = finish(drawBlade(mkC(72, 24).getContext("2d"), Object.assign({}, s, { owned: true })), 12)); }

// łup: miecz wbity w ziemię po pokonaniu bossa
let loot = [];
function dropBossSword(b, x) { const sw = !custom && state.swords.find(s => s.boss === b.name && !s.owned); if (sw) loot.push({ x, y: b.y + 10, vy: -4.5, sw, t: 0, land: false }); }
function lootStep() {
  for (let i = loot.length - 1; i >= 0; i--) { const l = loot[i]; l.t++;
    if (!l.land) { l.vy += 0.2; l.y += l.vy; const f = floorAt(l.x, l.y - 4); if (l.vy > 0 && l.y >= f) { l.y = f; l.land = true; addShake(3); play("clang"); spawnParticles(l.x, f - 2, "#8b98a8", 10, 2); } }
    if (l.t % 7 === 0) particles.push({ x: l.x + (Math.random() - 0.5) * 10, y: l.y - 6, vx: 0, vy: -0.6, life: 40, color: l.sw.color, size: 1, g: 0, glow: 1 });
    if (l.land && l.t > 40 && Math.abs(player.x + 6 - l.x) < 16 && Math.abs(player.y + 12 - (l.y - 16)) < 26) {
      l.sw.owned = true; state.equippedSword = l.sw.id; saveGame(); play("sword"); toast("Nowy miecz: " + l.sw.name, l.sw.color); spawnParticles(l.x, l.y - 18, l.sw.color, 30, 3.2, { glow: 1, g: 0.02 }); flash = 0.4; loot.splice(i, 1); updateUI(); }
  }
}
function drawLoot() {
  for (const l of loot) { if (!onScr(l.x, 40)) continue; const s = bladeSprite(l.sw), bob = l.land ? 0 : 0, a = l.land ? Math.PI / 2 : l.t * 0.35;
    ctx.save(); ctx.translate(Math.round(l.x), Math.round(l.y + bob)); ctx.rotate(a); ctx.drawImage(s, l.land ? -46 : -24, -8, 48, 16); ctx.restore();
    if (l.land) { const p = 0.5 + Math.sin(time * 0.08) * 0.5; ctx.globalAlpha = 0.18 + p * 0.12; R(ctx, l.sw.color, l.x - 1, l.y - 70, 2, 52); ctx.globalAlpha = 1; }
    light(l.x, l.y - 16, 56 + Math.sin(time * 0.08) * 6, hexRGB(l.sw.color).join(","), 0.9); }
}

// ---------- SUBTELNE EFEKTY PERKÓW I UMIEJĘTNOŚCI ----------
function perkFx() {
  if (particles.length > 320) return; const S = state.skills, P = player, cx = P.x + 6, t = ticks, pt = (x, y, vx, vy, life, color, g = 0) => particles.push({ x, y, vx, vy, life, color, size: 1, g, glow: 1 });
  if (S.swift && P.onGround && Math.abs(P.vx) > 2 && t % 5 === 0) particles.push({ x: cx - P.facing * 5, y: P.y + 22, vx: -P.facing * 0.8, vy: -0.15, life: 12, color: "#cfe6f2", size: 1, g: 0 });     // Lekkie Nogi: pył spod stóp
  if (P.dashTimer > 0) { if (S.masterDash) pt(cx - P.facing * 8, P.y + 6 + Math.random() * 14, -P.facing * 1.6, 0, 10, "#7fc4ff"); if (S.shadowDash && t % 2 === 0) particles.push({ x: cx, y: P.y + 8 + Math.random() * 12, vx: -P.facing * 0.4, vy: -0.3, life: 18, color: "#3a2060", size: 2, g: -0.01 }); }
  if (S.magnet && t % 26 === 0) { const a = t * 0.13; pt(cx + Math.cos(a) * 20, P.y + 12 + Math.sin(a) * 14, -Math.cos(a) * 0.7, -Math.sin(a) * 0.5, 22, "#ffd24a"); }     // Magnes: złote iskry ściągane do króla
  if (S.soulHeal && state.soul >= 75 && t % 18 === 0) pt(cx + (Math.random() - 0.5) * 12, P.y + 18, 0, -0.5, 28, "#bff8ea");       // Dar Dusz: kula prawie pełna
  if (S.secondChance && !P.saved && t % 40 === 0) for (let k = 0; k < 3; k++) { const a = t * 0.05 + k * 2.1; pt(cx + Math.cos(a) * 7, P.y - 3 + Math.sin(a) * 2, 0, -0.1, 16, "#8dffd0"); }     // Druga Szansa: aureola nad koroną
  if (S.extraMask && t % 120 === 0) pt(cx + (Math.random() - 0.5) * 6, P.y - 1, 0, -0.35, 22, "#ffe27a");
  if (S.tough && P.invuln > 0 && P.invuln % 6 === 0) { const a = Math.random() * 6.28; pt(cx + Math.cos(a) * 11, P.y + 12 + Math.sin(a) * 14, 0, 0, 8, "#b4dcff"); }      // Twarda Skóra: tarcza po trafieniu
  if (P.atkTimer === 8) {
    if (S.fury && P.combo === 3 && !P.pogoMode) for (let k = 0; k < 6; k++) pt(cx + P.facing * (8 + k * 4), P.y + 6 + Math.random() * 10, P.facing * 0.4, -0.7 - Math.random() * 0.5, 16, k % 2 ? "#ff8a2c" : "#ffd27a", -0.02);   // Szał Króla
    if (S.heavy && P.combo === 3 && P.onGround) for (const o of [-1, 1]) for (let k = 0; k < 3; k++) particles.push({ x: cx + o * 4, y: P.y + 23, vx: o * (1 + k * 0.6), vy: -0.3, life: 14, color: "#8b98a8", size: 1, g: 0.03 });
    const pk = swordPerk(); if (pk && !P.pogoMode) { const col = getCurrentSword().color; for (let k = 0; k < 3; k++) pt(cx + P.facing * (10 + Math.random() * getReach() * 0.7), P.y + 4 + Math.random() * 16, P.facing * 0.3, -0.4, 14, col); }   // ostrze bossa zostawia ślad w swoim kolorze
  }
}
function jumpFx(air) { if (air && state.skills.doubleJump) for (let k = 0; k < 10; k++) { const a = k / 10 * 6.28; particles.push({ x: player.x + 6 + Math.cos(a) * 3, y: player.y + 23, vx: Math.cos(a) * 1.4, vy: Math.sin(a) * 0.35, life: 14, color: "#e6fff4", size: 1, g: 0, glow: 1 }); } }
function pogoFx() { if (state.skills.pogoPlus) for (let k = 0; k < 8; k++) particles.push({ x: player.x + 6 + (Math.random() - 0.5) * 10, y: player.y + 26, vx: (Math.random() - 0.5) * 2, vy: 1 + Math.random(), life: 12, color: k % 2 ? "#ffe27a" : "#fff2a8", size: 1, g: 0.05, glow: 1 }); }
