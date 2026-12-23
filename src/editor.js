
// ============================================================
//  KREATOR MAP
//  Mapa: g = wysokości kolumn (0 dół, -1 most linowy, -2 kamienny), plats = półki, obs = moby i rzeczy
// ============================================================
const COL = 20, LOCK_L = 5, LOCK_R = 13, ED_SIZES = [["Krótka", 70], ["Średnia", 120], ["Długa", 190]];
const BOSSES = LEVELS.filter(l => l.boss).map(l => [l.bossName, l.bossTitle]);
const ED_MOBS = [["los", "Losowy"], ["goblin", "Goblin"], ["thrower", "Miotacz"], ["brute", "Tarczownik"], ["weaver", "Pająk"], ["bat", "Nietoperz"], ["slime", "Szlam"]];
const ED_OBJ = [["saw", "Piła"], ["sawm", "Piła jeżdżąca"], ["sawh", "Piła na łańcuchu"], ["spring", "Trampolina"], ["chest", "Skrzynia"], ["barrel", "Beczka"], ["lamp", "Latarnia"]];
const ED_PLAT = [["slab", "Zwykła"], ["crumble", "Krucha"], ["liftH", "Winda ↔"], ["liftV", "Winda ↕"]];
const ED_TOOLS = [
  { id: "ground", name: "Ziemia", hint: "Przeciągaj myszką, żeby rysować teren. Im wyżej kursor, tym wyższa ziemia. Trawa rośnie sama." },
  { id: "pit", name: "Dół", hint: "Przeciągnij po ziemi, żeby wykopać dół." },
  { id: "bridge", name: "Most", hint: "Kliknij dół, a nad nim powstanie most. Drugie kliknięcie go usuwa.", opts: [["-1", "Linowy"], ["-2", "Kamienny"]] },
  { id: "plat", name: "Półka", hint: "Kliknij w powietrzu. Zwykłą półkę możesz przeciągnąć, żeby była dłuższa.", opts: ED_PLAT },
  { id: "mob", name: "Moby", hint: "Kliknij, żeby postawić spawner. Wypuści 3 moby, jednego po drugim. Można go rozbić mieczem.", opts: ED_MOBS },
  { id: "obj", name: "Rzeczy", hint: "Kliknij, żeby postawić przedmiot. Sam stanie na ziemi albo półce.", opts: ED_OBJ },
  { id: "erase", name: "Gumka", hint: "Kliknij półkę, moba albo rzecz, żeby usunąć. Prawy przycisk myszy zawsze działa jak gumka." }
];
let maps = []; try { const s = JSON.parse(localStorage.getItem("niski_krol_maps") || "[]"); if (Array.isArray(s)) maps = s.map(m => { const c = cleanMap(m); if (c) { c.wins = clamp(m.wins | 0, 0, 3); c.best = +m.best || 0; c.ghost = Array.isArray(m.ghost) ? m.ghost : null; } return c; }).filter(Boolean); } catch (e) {}
function saveMaps() { try { localStorage.setItem("niski_krol_maps", JSON.stringify(maps)); return true; } catch (e) { toast("Brak miejsca na zapis mapy", "#ff9a5c"); return false; } }
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
// przyjmuje tylko poprawne dane (kod mapy może przyjść od kogokolwiek)
function cleanMap(m) {
  if (!m || !Array.isArray(m.g) || m.g.length < 40 || m.g.length > 260) return null; const N = (v, a, b, d) => Number.isFinite(+v) ? clamp(Math.round(+v), a, b) : d, n = m.g.length, has = (L, v) => L.some(q => q[0] === v);
  const c = { name: String(m.name || "Mapa").slice(0, 24), theme: THEMES[m.theme] ? m.theme : "green", rain: !!m.rain, coins: m.coins !== false, boss: BOSSES.some(b => b[0] === m.boss) ? m.boss : "", pow: N(m.pow, 1, 5, 1), seed: N(m.seed, 1, 99999, 7), g: m.g.map(v => +v === 0 || +v === -1 || +v === -2 ? +v : edSnapY(N(v, 126, 252, 224))), plats: [], obs: [], wins: 0, best: 0, ghost: null };
  for (const p of (m.plats || []).slice(0, 120)) if (has(ED_PLAT, p.t)) c.plats.push({ t: p.t, x: N(p.x, 0, n * COL, 0), y: N(p.y, 56, 238, 170), w: N(p.w, 30, 400, 60) });
  for (const o of (m.obs || []).slice(0, 160)) if ((o.t === "mob" && has(ED_MOBS, o.m)) || has(ED_OBJ, o.t)) c.obs.push({ t: o.t, m: o.t === "mob" ? o.m : undefined, x: N(o.x, 0, n * COL, 0), y: N(o.y, 20, 252, 200) });
  edLock(c); return c;
}
function edSnapY(y) { return 252 - clamp(Math.round((252 - y) / 14), 0, 9) * 14; }
function edLock(m) { const n = m.g.length; for (let i = 0; i < LOCK_L; i++) if (m.g[i] <= 0) m.g[i] = 224; for (let i = n - LOCK_R; i < n; i++) m.g[i] = 224; }
function newMap(cols = 120) { const m = { name: "Moja mapa " + (maps.length + 1), theme: "green", rain: false, coins: true, boss: "", pow: 1, seed: 1 + Math.random() * 9999 | 0, g: Array(cols).fill(224), plats: [], obs: [], wins: 0, best: 0, ghost: null }; return m; }
function randomize(m) {                              // losowa mapa jako punkt wyjścia
  const n = m.g.length, R1 = Math.random, P = a => a[R1() * a.length | 0]; m.plats = []; m.obs = []; m.seed = 1 + R1() * 9999 | 0; let i = 9, h = 224; m.g.fill(224);
  while (i < n - LOCK_R - 4) {
    const w = 6 + R1() * 9 | 0, x0 = i; for (let k = 0; k < w && i < n - LOCK_R; k++) m.g[i++] = h; const cx = (x0 + w / 2) * COL;
    if (R1() < 0.75) m.obs.push({ t: "mob", m: P(ED_MOBS)[0], x: cx + 30, y: h - 10 }); if (R1() < 0.35) m.obs.push({ t: P(["saw", "sawm"]), x: cx - 30, y: h - 10 }); if (R1() < 0.3) m.obs.push({ t: P(["chest", "barrel"]), x: x0 * COL + 30, y: h - 10 });
    if (R1() < 0.6) { const hi = R1() < 0.3; m.plats.push({ t: "slab", x: cx - 40 | 0, y: h - (hi ? 84 : 42), w: 60 + R1() * 40 | 0 }); if (hi) m.obs.push({ t: "spring", x: cx - 62, y: h - 10 }); }
    if (i >= n - LOCK_R - 8) break; const t = R1(), p = t < 0.35 ? 2 : t < 0.8 ? 5 + R1() * 3 | 0 : 0; const b = p > 2 ? P([-1, -2, 0]) : 0; for (let k = 0; k < p; k++) m.g[i + k] = b; if (p > 3 && b === 0) { const s = P(["crumble", "liftH"]); m.plats.push({ t: s, x: (i + p / 2) * COL - (s === "liftH" ? 25 : 18) | 0, y: h - 14, w: 40 }); } i += p; if (b === 0) h = clamp(h + P([-28, -14, 0, 14, 28]), 182, 252);
  }
  edLock(m);
}

// ---------- GRANIE NA WŁASNEJ MAPIE ----------
let custom = null, spawners = [], ghostRec = [];
const customLvl = m => { const b = BOSSES.find(b => b[0] === m.boss); return { name: "Mapa. " + m.name, theme: m.theme, rain: m.rain, length: m.g.length * COL, boss: !!b, bossName: b && b[0], bossTitle: b && b[1], custom: true }; };
const isCamp = () => !parkour && !custom && !flood;
const bakeMemo = new Map();
function bakeFor(p, kind) {                          // w kreatorze nie pieczemy drugi raz tych samych klocków
  if (!custom) return bakeStone(p, kind); const k = [kind, p.w, p.h, p.y, p.seed, p.joinL, p.joinR, curL().theme].join(); let c = bakeMemo.get(k); if (!c) { if (bakeMemo.size > 400) bakeMemo.clear(); bakeMemo.set(k, c = bakeStone(p, kind)); } return c;
}
function genCustom() {
  const m = custom.map, n = m.g.length, S = k => m.seed * 13 + k * 7, air = []; custom.total = 0; spawners = [];
  for (let i = 0; i < n;) {
    const h = m.g[i]; let j = i; while (j < n && m.g[j] === h) j++; const x = i * COL, w = (j - i) * COL, r = rng(S(i));
    if (h > 0) {
      const last = j === n; platforms.push({ kind: "ground", x, y: h, w: w + (last ? 60 : 0), h: H - h + 12, seed: S(i), arena: last }); growPlants(x + 2, x + w - 2, h, S(i) % 97);
      if (w > 130) { if (r() < 0.6) props.push({ t: "col", x: x + w * (0.25 + r() * 0.5), y: h, seed: S(i) }); if (m.coins && !last) for (let q = x + 70; q < x + w - 60; q += 150) for (let k = -1; k <= 1; k++) addCoin(q + k * 15, h - 14 - (k ? 0 : 5)); }
    } else {
      const yl = edH(m, i - 1, -1), yr = edH(m, j, 1);
      if (h === -1) { const b = { kind: "rope", x: x - 2, y: yl, dy: yr - yl, w: w + 4, h: 4, sag: clamp(w * 0.1, 5, 18), dip: 0, dipX: 0 }; platforms.push(b); bridges.push(b); } if (h === -2) { const b = { kind: "stone", x: x - 2, y: yl, w: w + 4, h: 8, seed: S(i) }; platforms.push(b); bridges.push(b); }
      if (m.coins) { const k = clamp(Math.round(w / 22), 2, 9); for (let q = 1; q < k; q++) addCoin(x + w * q / k, yl + (yr - yl) * q / k - (h ? 13 : 26) - Math.sin(q / k * Math.PI) * 20); }
    } i = j;
  }
  m.plats.forEach((p, i) => {
    const r = rng(S(i + 500)); if (p.t === "slab") addSlab(p.x, p.y, p.w, r, { seed: S(i + 500) }); if (p.t === "crumble") addSlab(p.x, p.y, 36, r, { kind: "crumble", cr: 0, seed: S(i + 500) });
    if (p.t === "liftH" || p.t === "liftV") movingPlatforms.push({ kind: "lift", w: 50, h: 11, seed: S(i + 500), startX: p.x, startY: p.y, x: p.x, y: p.y, rangeX: p.t === "liftH" ? 42 : 0, rangeY: p.t === "liftV" ? 38 : 0, speed: 0.026, phase: 0 });
    if (m.coins && p.t === "slab") for (let q = p.x + 10; q < p.x + p.w - 6; q += 16) addCoin(q, p.y - 11); if (m.coins && p.t === "crumble") addCoin(p.x + 18, p.y - 12);
  });
  for (const o of m.obs) {
    if (o.t === "sawh") { saws.push({ x: o.x, bx: o.x, rx: 0, sp: 0, y: o.y, r: 11, angle: 0, hang: true }); continue; }
    let f = floorAt(o.x, o.y - 4); if (f > H) f = floorAt(o.x, 0); if (f > H) continue; o.fy = f; const P = platforms.filter(p => o.x >= p.x && o.x <= p.x + p.w).sort((a, b) => Math.abs(surf(a, o.x) - f) - Math.abs(surf(b, o.x) - f))[0];
    if (o.t === "saw" || o.t === "sawm") saws.push({ x: o.x, bx: o.x, rx: o.t === "sawm" ? 44 : 0, sp: 0.024, y: f - 8, r: 11, angle: 0 }); if (o.t === "spring") springs.push({ x: o.x, y: f, s: 0 }); if (o.t === "chest") chests.push({ x: o.x - 9, y: f - 13, opened: false }); if (o.t === "barrel") barrels.push({ x: o.x - 7, y: f - 16, broken: false }); if (o.t === "lamp") props.push({ t: "lamp", x: o.x, y: f });
    if (o.t === "mob") spawners.push({ x: o.x, y: f, m: o.m, n: 3, cd: 10, hp: 3, flash: 0, foe: null, P, r: rng(S(o.x)) });
  }
  if (m.coins) custom.total = coinsList.length; custom.got = 0; ghostRec = [];
}
function edH(m, i, d) { while (i >= 0 && i < m.g.length) { if (m.g[i] > 0) return m.g[i]; i += d; } return 224; }
function spawnersStep(atk) {
  for (const s of spawners) {
    if (s.dead) continue; if (s.flash > 0) s.flash--; if (s.foe && s.foe.hp <= 0) { s.foe = null; s.cd = 150; } if (s.cd > 0) s.cd--;
    if (!s.foe && s.n > 0 && s.cd === 0 && Math.abs(player.x - s.x) < 330) { const t = s.m === "los" ? pick(Math.random, foePool(diff())) : s.m, F = FOE[t], a = Math.max(s.P.x + 4, s.x - 170), b = Math.min(s.P.x + s.P.w - 4, s.x + 170); s.foe = makeFoe(t, s.x - F.w / 2, s.y, a, Math.max(a + F.w, b), Math.random); enemies.push(s.foe); s.n--; spawnParticles(s.x, s.y - 18, "#c58cff", 18, 2.4, { glow: 1, g: -0.02 }); play("blink"); }
    if (atk && s.flash === 0 && rectHit(atk, { x: s.x - 8, y: s.y - 26, w: 16, h: 26 })) { s.flash = 14; addShake(3); play("hit"); spawnParticles(s.x, s.y - 14, "#8b98a8", 10, 2.4); if (player.pogoMode) pogoBounce(-5); if (--s.hp <= 0) { s.dead = true; play("wood"); spawnParticles(s.x, s.y - 14, "#c58cff", 24, 3, { glow: 1 }); for (let k = 0; k < 3; k++) coinsList.push({ x: s.x, y: s.y - 16, vx: (Math.random() - 0.5) * 3, vy: -2.6, collected: false }); } }
  }
  if (ticks % 3 === 0 && ghostRec.length < 6000) ghostRec.push(Math.round(player.x), Math.round(player.y), player.facing);
}
function drawSpawner(s) {
  if (s.dead) return; const x = Math.round(s.x), y = s.y, on = s.n > 0 || s.foe, c = on ? "#c58cff" : "#4a4458", f = s.flash > 8; shadowAt(x, y - 1, 22);
  R(ctx, "#05060c", x - 9, y - 27, 18, 27); R(ctx, f ? "#fff" : TH.st[1], x - 8, y - 26, 16, 26); R(ctx, TH.st[3], x - 8, y - 26, 5, 26); R(ctx, TH.lo, x + 6, y - 26, 2, 26); R(ctx, TH.edge, x - 8, y - 26, 16, 1); R(ctx, TH.lo, x - 8, y - 8, 16, 1);
  R(ctx, "#05060c", x - 6, y - 22, 12, 11); R(ctx, c, x - 4, y - 20, 3, 4); R(ctx, c, x + 2, y - 20, 3, 4); for (let k = 0; k < 4; k++) R(ctx, c, x - 5 + k * 3, y - 14, 1, 2); for (let k = 0; k < 3; k++) R(ctx, k < s.n ? c : "#2b2f3c", x - 5 + k * 4, y - 5, 3, 3); line(ctx, TH.st[3], x - 7, y - 27, x - 10, y - 32, 2); line(ctx, TH.st[3], x + 6, y - 27, x + 9, y - 32, 2);
  if (on) light(x, y - 16, 46 + Math.sin(time * 0.08) * 4, "190,130,255", 0.75);
}
function drawGhost() {
  if (!custom || paused || custom.from !== null || !custom.map.ghost) return; const g = custom.map.ghost, i = Math.floor(runT / 3) * 3; if (i + 2 >= g.length) return;
  ctx.globalAlpha = 0.4; ctx.save(); ctx.translate(g[i] + 6, g[i + 1] + 24); ctx.scale(g[i + 2], 1); ctx.drawImage(tintKing(), -16, -31 - KT); ctx.restore(); ctx.globalAlpha = 1;
}
function playMap(m, from = null) { parkour = null; flood = null; splats = []; dim = 0; custom = { map: m, from, total: 0, got: 0 }; lvlSeed = m.seed; initLevel(state.levelIdx); showModal(null); }
function leaveCustom() { if (custom) { custom = null; newRun(state.levelIdx); } }
function customDone() {
  const m = custom.map, s = runT / 60; play("gate");
  if (custom.from !== null) { openEditor(m); toast("Test udany! Przejścia liczą się od startu mapy."); return; }
  const rec = !m.best || s < m.best; if (rec) { m.best = s; m.ghost = ghostRec.slice(); } const was = m.wins; m.wins = Math.min(3, m.wins + 1); if (!maps.includes(m)) maps.push(m); saveMaps(); if (was < 3 && m.wins === 3) play("bossDie"); else play("chest");
  custom.res = { s, rec, fresh: was < 3 && m.wins === 3 }; showModal("mapWinModal");
}
function renderMapWin() {
  const m = custom.map, R0 = custom.res, full = custom.total && custom.got >= custom.total;
  document.getElementById("mapWinBox").innerHTML = `<div class="modal-header" style="justify-content:center"><h2>${m.wins < 3 ? "Przejście " + m.wins + " z 3" : R0.fresh ? "Mapa zatwierdzona!" : "Mapa ukończona"}</h2></div>
    <div class="stamps">${[1, 2, 3].map(i => `<i class="${i <= m.wins ? "on" : ""}">${icon("crown", 40)}</i>`).join("")}</div>
    <p class="mw">Czas <b>${R0.s.toFixed(1)} s</b>${R0.rec ? " · <b class='plus'>nowy rekord!</b>" : ` · rekord ${m.best.toFixed(1)} s`}<br>Monety ${custom.got}/${custom.total}${full ? " · wszystkie!" : ""}</p>
    ${m.wins < 3 ? "" : "<p class='mw'>Możesz teraz wysłać ją znajomym jako kod.</p>"}
    <button class="stone-btn menu-btn" id="mwGo"><span>${m.wins < 3 ? "Dalej: przejście " + (m.wins + 1) : "Ścigaj się z duchem"}</span></button>${m.wins < 3 ? "" : `<button class="stone-btn menu-btn" id="mwCode"><span>Pokaż kod mapy</span></button>`}<button class="stone-btn menu-btn" id="mwEdit"><span>Wróć do edycji</span></button><button class="stone-btn menu-btn" id="mwMaps"><span>Lista map</span></button>`;
  const on = (i, f) => { const e = document.getElementById(i); if (e) e.onclick = f; }; on("mwGo", () => playMap(m)); on("mwCode", () => { openMaps(); showCode(m); }); on("mwEdit", () => openEditor(m)); on("mwMaps", openMaps);
}

// ---------- LISTA MAP I KODY ----------
let mapDel = -1;
function openMaps() { custom = null; flood = null; newRun(state.levelIdx); mapDel = -1; showModal("mapsModal"); }
function packMap(m) { const o = { v: 1, name: m.name, theme: m.theme, rain: m.rain ? 1 : 0, coins: m.coins ? 1 : 0, boss: m.boss, pow: m.pow, seed: m.seed, g: [], p: m.plats.map(p => [p.t, p.x, p.y, p.w]), o: m.obs.map(o => [o.t, o.x, o.y, o.m || ""]) }; for (const h of m.g) { const l = o.g[o.g.length - 1]; if (l && l[0] === h) l[1]++; else o.g.push([h, 1]); } return "NK1-" + btoa(unescape(encodeURIComponent(JSON.stringify(o)))); }
function unpackMap(s) { try { s = String(s).replace(/\s+/g, ""); if (!s.startsWith("NK1-") || s.length > 60000) return null; const o = JSON.parse(decodeURIComponent(escape(atob(s.slice(4))))), g = []; for (const [h, n] of o.g) for (let i = 0; i < Math.min(n, 260) && g.length < 261; i++) g.push(h); return cleanMap({ ...o, coins: !!o.coins, g, plats: o.p.map(([t, x, y, w]) => ({ t, x, y, w })), obs: o.o.map(([t, x, y, m]) => ({ t, x, y, m })) }); } catch (e) { return null; } }
function showCode(m) { const b = document.getElementById("codeBox"); b.hidden = false; b.innerHTML = `<h3>Kod mapy „${esc(m.name)}”</h3><textarea id="codeTxt" readonly rows="3"></textarea><button class="stone-btn" id="codeCopy">Kopiuj kod</button>`; const t = document.getElementById("codeTxt"); t.value = packMap(m); document.getElementById("codeCopy").onclick = e => { t.select(); let ok = false; try { ok = document.execCommand("copy"); } catch (x) {} if (!ok && navigator.clipboard) navigator.clipboard.writeText(t.value).catch(() => {}); e.currentTarget.textContent = "Skopiowano!"; }; b.scrollIntoView({ block: "nearest" }); }
function showImport() { const b = document.getElementById("codeBox"); b.hidden = false; b.innerHTML = `<h3>Wklej kod od znajomego</h3><textarea id="codeTxt" rows="3" placeholder="NK1-..."></textarea><button class="stone-btn" id="codeLoad">Dodaj mapę</button><p id="codeErr"></p>`; document.getElementById("codeTxt").focus(); document.getElementById("codeLoad").onclick = () => { const m = unpackMap(document.getElementById("codeTxt").value); if (!m) { document.getElementById("codeErr").textContent = "Ten kod jest niepełny albo uszkodzony. Skopiuj go jeszcze raz w całości."; return; } maps.push(m); saveMaps(); play("sword"); renderMaps(); }; }
function renderMaps() {
  const T = { green: "Mchy", red: "Żar", blue: "Głębiny", void: "Pustka" };
  document.getElementById("mapsBox").innerHTML = `<div class="modal-header"><h2>${icon("map", 30)} Kreator map</h2><button class="stone-btn" id="mapsX">✕ [ESC]</button></div>
    <div class="maprow"><button class="stone-btn on" id="mapNew">+ Nowa mapa</button><button class="stone-btn" id="mapRnd">Wylosuj mapę</button><button class="stone-btn" id="mapImp">Wklej kod</button></div><div id="codeBox" hidden></div>
    <div class="maplist">${maps.length ? maps.map((m, i) => `<div class="row ${m.wins >= 3 ? "equipped" : ""}"><span class="tdot" style="background:${THEMES[m.theme].glow}"></span><div><h3>${esc(m.name)}</h3><p style="display:block">${T[m.theme]}${m.boss ? " · " + m.boss : ""}${m.best ? " · rekord " + m.best.toFixed(1) + " s" : ""}<br>${m.wins >= 3 ? "Zatwierdzona" : "Przejścia " + m.wins + "/3"}</p></div><button class="stone-btn" data-a="play" data-i="${i}">Graj</button><button class="stone-btn" data-a="edit" data-i="${i}">Edytuj</button><button class="stone-btn" data-a="code" data-i="${i}" ${m.wins >= 3 ? "" : "disabled title='Najpierw przejdź mapę 3 razy'"}>Kod</button><button class="stone-btn" data-a="del" data-i="${i}">${mapDel === i ? "Na pewno?" : "Usuń"}</button></div>`).join("") : "<p class='mw'>Nie masz jeszcze żadnej mapy. Zrób pierwszą!</p>"}</div>`;
  const $ = i => document.getElementById(i); $("mapsX").onclick = () => showModal("startModal"); $("mapNew").onclick = () => { const m = newMap(); maps.push(m); saveMaps(); openEditor(m); }; $("mapRnd").onclick = () => { const m = newMap(); randomize(m); m.theme = pick(Math.random, Object.keys(THEMES)); maps.push(m); saveMaps(); openEditor(m); }; $("mapImp").onclick = showImport;
  document.querySelectorAll("#mapsBox [data-a]").forEach(b => b.onclick = () => { const i = +b.dataset.i, m = maps[i], a = b.dataset.a; if (a === "play") playMap(m); if (a === "edit") openEditor(m); if (a === "code") showCode(m); if (a === "del") { if (mapDel === i) { maps.splice(i, 1); mapDel = -1; saveMaps(); } else mapDel = i; renderMaps(); } });
}

// ---------- EDYTOR ----------
const ED = { map: null, tool: 0, opt: { bridge: "-1", plat: "slab", mob: "los", obj: "saw" }, undo: [], redo: [], mx: 0, my: 0, over: false, drag: null, dirty: false, warn: false, set: false };
function openEditor(m) { const keep = custom && custom.map === m ? (paused && custom.edit ? camX : clamp(player.x - W / 2, 0, 99999)) : 0; parkour = null; flood = null; splats = []; dim = 0; ED.map = m; if (!maps.includes(m)) maps.push(m); ED.undo = []; ED.redo = []; ED.drag = null; custom = { map: m, from: null, edit: true, total: 0, got: 0 }; initLevel(state.levelIdx); camX = clamp(keep, 0, curL().length - W); showModal("editorModal"); }
function edBuild() { const c = camX; initLevel(state.levelIdx); camX = clamp(c, 0, curL().length - W); fade = 0; titleT = 0; ED.dirty = false; }
function edChange() { const m = ED.map; if (m.wins || m.best) { m.wins = 0; m.best = 0; m.ghost = null; toast("Mapa się zmieniła: przejścia liczą się od nowa"); } ED.dirty = true; }
function edSnap() { ED.undo.push(edState()); if (ED.undo.length > 60) ED.undo.shift(); ED.redo = []; }
const edState = () => JSON.stringify({ ...ED.map, ghost: null });
function edUndo(a, b) { if (!a.length) return; b.push(edState()); const s = JSON.parse(a.pop()), w = ED.map; Object.assign(w, s, { wins: 0, best: 0, ghost: null }); edBuild(); play("click"); saveMaps(); renderEditor(); }
function edPos(e) { const b = canvas.getBoundingClientRect(), s = Math.min(b.width / W, b.height / H); return [(e.clientX - b.left - (b.width - W * s) / 2) / s, (e.clientY - b.top - (b.height - H * s) / 2) / s]; }
function edHit(x, y) { const m = ED.map; let best = null, bd = 18; m.obs.forEach((o, i) => { const d = Math.hypot(o.x - x, (o.t === "sawh" ? o.y : (o.fy || o.y) - 10) - y); if (d < bd) { bd = d; best = ["obs", i]; } }); if (!best) m.plats.forEach((p, i) => { const w = p.t === "slab" ? p.w : p.t === "crumble" ? 36 : 50; if (x > p.x - 4 && x < p.x + w + 4 && y > p.y - 6 && y < p.y + 20) best = ["plats", i]; }); return best; }
function edApply(x, y, first) {
  const m = ED.map, n = m.g.length, T = ED.drag && ED.drag.erase ? "erase" : ED_TOOLS[ED.tool].id, c = Math.floor(x / COL), O = ED.opt;
  if (T === "ground" || T === "pit") { const a = first ? c : ED.drag.c, d = c < a ? -1 : 1; for (let i = a; ; i += d) { if (i >= 0 && i < n - LOCK_R && !(T === "pit" && i < LOCK_L)) { const v = T === "pit" ? 0 : edSnapY(y); if (m.g[i] !== v) { m.g[i] = v; edChange(); } } if (i === c) break; } ED.drag.c = c; }
  if (T === "bridge" && first && c >= 0 && c < n) { if (m.g[c] > 0) { toast("Najpierw wykop dół, potem kliknij go mostem"); return; } let a = c, b = c; while (m.g[a - 1] <= 0) a--; while (m.g[b + 1] <= 0) b++; const v = m.g[c] === +O.bridge ? 0 : +O.bridge; for (let i = a; i <= b; i++) m.g[i] = v; edChange(); }
  if (T === "plat") { if (first) { if (m.plats.length >= 120) return; const w = O.plat === "slab" ? 60 : O.plat === "crumble" ? 36 : 50, p = { t: O.plat, x: clamp(Math.round((x - w / 2) / 5) * 5, 0, n * COL - w), y: clamp(Math.round(y / 7) * 7, 56, 238), w }; m.plats.push(p); ED.drag.p = p; ED.drag.sx = p.x; edChange(); } else if (ED.drag.p && O.plat === "slab") { const w = clamp(Math.round((x - ED.drag.sx) / 10) * 10, 40, 400); if (w !== ED.drag.p.w && x > ED.drag.sx + 50) { ED.drag.p.w = w; edChange(); } } }
  if ((T === "mob" || T === "obj") && first) { if (m.obs.length >= 160) return; const t = T === "mob" ? "mob" : O.obj, f = floorAt(x, y - 6); if (t !== "sawh" && f > H && floorAt(x, 0) > H) { toast("Tu nie ma ziemi pod spodem"); return; } m.obs.push({ t, m: T === "mob" ? O.mob : undefined, x: Math.round(x), y: clamp(Math.round(y), 20, 250) }); edChange(); }
  if (T === "erase") { const h = edHit(x, y); if (h) { m[h[0]].splice(h[1], 1); edChange(); play("wood"); } }
}
function edDown(e) { if (ED.drag || e.button > 2 || e.button === 1) return; const [sx, sy] = edPos(e); if (sx < 0 || sy < 0 || sx > W || sy > H) return; if (document.activeElement) document.activeElement.blur(); const before = edState(); ED.drag = { erase: e.button === 2, before, c: 0 }; edApply(sx + camX, sy, true); if (ED.dirty && !ED.drag.erase) play("click"); }
function edMove(e) { const [sx, sy] = edPos(e); ED.mx = sx; ED.my = sy; ED.over = sx >= 0 && sy >= 0 && sx <= W && sy <= H; if (ED.drag) edApply(sx + camX, sy, false); }
function edUp() { if (!ED.drag) return; const b = ED.drag.before; ED.drag = null; if (b !== edState()) { ED.undo.push(b); if (ED.undo.length > 60) ED.undo.shift(); ED.redo = []; edBuild(); saveMaps(); renderEditor(); } }
function edStep() { const v = (keys.right ? 1 : 0) - (keys.left ? 1 : 0); if (v) camX = clamp(camX + v * 9, 0, curL().length - W); if (ED.dirty && time % 5 === 0) edBuild(); const pill = document.getElementById("edWins"); if (pill) pill.textContent = "Przejścia " + ED.map.wins + "/3"; drawMini(); }
function drawMini() {
  const cv = document.getElementById("edMini"); if (!cv) return; const g = cv.getContext("2d"), m = ED.map, n = m.g.length, k = cv.width / n, Y = y => y / H * cv.height, T = THEMES[m.theme]; R(g, "#070b0e", 0, 0, cv.width, cv.height);
  m.g.forEach((h, i) => { g.fillStyle = h > 0 ? T.moss[1] : "#a37447"; if (h > 0) g.fillRect(i * k, Y(h), k + 1, cv.height); else if (h < 0) g.fillRect(i * k, Y(edH(m, i, -1)), k + 1, 2); }); g.fillStyle = T.moss[3]; m.plats.forEach(p => g.fillRect(p.x / COL * k, Y(p.y), Math.max(3, p.w / COL * k), 2)); m.obs.forEach(o => { g.fillStyle = o.t === "mob" ? "#ff5d6e" : "#ffe27a"; g.fillRect(o.x / COL * k - 1, Y(o.fy || o.y) - 4, 3, 3); });
  g.fillStyle = "#8dffd0"; g.fillRect(gateX / COL * k, Y(190), 3, Y(34)); g.strokeStyle = "#ffffff"; g.strokeRect(camX / COL * k + 0.5, 0.5, W / COL * k - 1, cv.height - 1);
}
function drawEditor() {                              // siatka, strefy i podgląd narzędzia nad widokiem gry
  const m = ED.map, n = m.g.length, o = -Math.floor(camX), T = ED_TOOLS[ED.tool].id, x = ED.mx - o, y = ED.my;
  view.globalAlpha = 0.1; for (let i = Math.floor(camX / COL); i < (camX + W) / COL; i++) R(view, "#cfe6dc", i * COL + o, 0, 1, H); for (let yy = 126; yy <= 252; yy += 14) R(view, "#cfe6dc", 0, yy, W, 1); view.globalAlpha = 1;
  const lk = (n - LOCK_R) * COL + o; if (lk < W) { view.globalAlpha = 0.12; R(view, "#8dffd0", lk, 0, W, H); view.globalAlpha = 1; text(m.boss ? "Arena bossa" : "Meta", Math.max(lk + 6, 6), 22, 9, "#8dffd0"); } if (camX < 100) text("Start", 46 + o, 180, 9, "#8dffd0");
  for (const s of spawners) if (onScr(s.x)) { const t = s.m; if (t === "los") text("?", s.x + o, s.y - 36, 14, "#c58cff", 1, "center"); else { view.globalAlpha = 0.85; view.drawImage(foeSprites(t, m.theme).f[0], Math.round(s.x + o - 20), s.y - 70); view.globalAlpha = 1; } }
  for (const p of movingPlatforms) { view.globalAlpha = 0.5; if (p.rangeX) R(view, "#8dffd0", p.startX - p.rangeX + o, p.startY + 5, p.rangeX * 2 + 50, 1); else R(view, "#8dffd0", p.startX + 25 + o, p.startY - p.rangeY, 1, p.rangeY * 2); view.globalAlpha = 1; } for (const s of saws) if (s.rx) { view.globalAlpha = 0.5; R(view, "#ffb35c", s.bx - s.rx + o, s.y, s.rx * 2, 1); view.globalAlpha = 1; }
  if (!ED.over) return; const c = Math.floor(x / COL), bad = c >= n - LOCK_R || (T === "pit" && c < LOCK_L), B = (a, b, w, h, col) => { view.strokeStyle = col; view.lineWidth = 1; view.strokeRect(Math.round(a) + 0.5, Math.round(b) + 0.5, w - 1, h - 1); };
  if (T === "ground" || T === "pit") { const col = bad ? "#ff5d6e" : T === "pit" ? "#ff9a5c" : "#8dffd0", yy = T === "pit" ? 126 : edSnapY(y); view.globalAlpha = 0.22; R(view, col, c * COL + o, yy, COL, H); view.globalAlpha = 1; B(c * COL + o, yy, COL, H - yy, col); }
  if (T === "bridge" && m.g[c] <= 0) { let a = c, b = c; while (m.g[a - 1] <= 0) a--; while (m.g[b + 1] <= 0) b++; B(a * COL + o, edH(m, a, -1) - 4, (b - a + 1) * COL, 12, "#ffe27a"); }
  if (T === "plat") { const w = ED.opt.plat === "slab" ? 60 : ED.opt.plat === "crumble" ? 36 : 50; B(ED.mx - w / 2, Math.round(y / 7) * 7, w, 12, "#8dffd0"); } if (T === "mob" || T === "obj") { const f = ED.opt.obj === "sawh" && T === "obj" ? y + 11 : floorAt(x, y - 6); if (f < H) { B(ED.mx - 10, f - 24, 20, 24, "#8dffd0"); } else B(ED.mx - 10, y - 12, 20, 24, "#ff5d6e"); }
  const h = edHit(x, y); if (h && T === "erase") { const q = m[h[0]][h[1]]; h[0] === "plats" ? B(q.x + o - 2, q.y - 2, (q.t === "slab" ? q.w : 50) + 4, 18, "#ff5d6e") : B(q.x + o - 13, (q.t === "sawh" ? q.y + 12 : q.fy || q.y) - 26, 26, 28, "#ff5d6e"); }
}
function edIcon(t, o) {                              // ikony narzędzi z prawdziwych obrazków gry
  return pxImg(pxURL("ed_" + t + o, 40, 40, 2, g => {
    const D2 = (s, w = s.width) => { const k = Math.min(1, 38 / Math.max(s.width, s.height)); g.drawImage(s, 20 - s.width * k / 2, 20 - s.height * k / 2, s.width * k, s.height * k); }; g.imageSmoothingEnabled = false;
    if (t === "ground") { R(g, "#3c4b4c", 3, 20, 34, 16); R(g, "#57a354", 3, 18, 34, 4); R(g, "#a5dc74", 3, 18, 34, 1); line(g, "#ffe27a", 20, 3, 20, 14, 2); line(g, "#ffe27a", 20, 3, 15, 8, 2); line(g, "#ffe27a", 20, 3, 25, 8, 2); } if (t === "pit") { R(g, "#3c4b4c", 2, 16, 11, 22); R(g, "#57a354", 2, 14, 11, 4); R(g, "#3c4b4c", 27, 16, 11, 22); R(g, "#57a354", 27, 14, 11, 4); line(g, "#ff9a5c", 20, 12, 20, 30, 2); line(g, "#ff9a5c", 20, 30, 16, 25, 2); line(g, "#ff9a5c", 20, 30, 24, 25, 2); }
    if (t === "bridge") { R(g, "#59637a", 3, 10, 5, 22); R(g, "#59637a", 32, 10, 5, 22); for (let i = 0; i < 6; i++) { const y = 18 + Math.sin(i / 5 * 3.14) * 6; R(g, "#a37447", 8 + i * 4, y + 4, 3, 3); R(g, "#6b5436", 8 + i * 4, y - 4, 4, 1); } } if (t === "plat") { R(g, "#3c4b4c", 4, 17, 32, 8); R(g, "#57a354", 4, 15, 32, 3); R(g, "#8b98ad", 9, 2, 1, 13); R(g, "#8b98ad", 30, 2, 1, 13); }
    if (t === "erase") { line(g, "#ff5d6e", 9, 9, 30, 30, 4); line(g, "#ff5d6e", 30, 9, 9, 30, 4); } if (t === "obj") D2(o === "spring" ? mkSpring() : o === "chest" ? SPR.chest[0] : o === "barrel" ? SPR.barrel : o === "lamp" ? SPR.lamp : SPR.saw[0]);
    if (t === "mob") { if (o === "los") { R(g, "#c58cff", 13, 8, 14, 4); R(g, "#c58cff", 23, 8, 5, 12); R(g, "#c58cff", 17, 17, 9, 4); R(g, "#c58cff", 17, 17, 5, 9); R(g, "#c58cff", 17, 29, 5, 5); } else D2(foeSprites(o, "green").f[0]); }
  }), 38);
}
const mkSpring = () => { const c = mkC(30, 22), g = c.getContext("2d"); R(g, "#d8cfb8", 11, 10, 8, 11); blob(g, "#a3344a", 15, 8, 13, 6); R(g, "#f0e6c8", 4, 11, 22, 2); R(g, "#fff0d8", 8, 5, 3, 2); R(g, "#fff0d8", 16, 3, 3, 2); return finish(c, 12); };
function renderEditor() {
  const m = ED.map, t = ED_TOOLS[ED.tool], $ = i => document.getElementById(i), O = ED.opt;
  $("edTop").innerHTML = `<button class="stone-btn" id="edBack">◀ Mapy</button><input id="edName" maxlength="24" value="${esc(m.name)}" aria-label="Nazwa mapy"><button class="stone-btn ${ED.set ? "on" : ""}" id="edSet">${icon("gear", 18)} Mapa</button><button class="stone-btn" id="edU" ${ED.undo.length ? "" : "disabled"} title="Ctrl+Z">Cofnij</button><button class="stone-btn" id="edR" ${ED.redo.length ? "" : "disabled"} title="Ctrl+Y">Ponów</button><button class="stone-btn" id="edRnd">Losuj</button><span id="edWins"></span><button class="stone-btn" id="edFrom">Test stąd [T]</button><button class="stone-btn on" id="edPlay">${icon("play", 18)} Graj [Enter]</button>`;
  $("edPanel").hidden = !ED.set; if (ED.set) { const B = (k, v, n, on) => `<button class="stone-btn ${on ? "on" : ""}" data-k="${k}" data-v="${v}">${n}</button>`; $("edPanel").innerHTML = `<div><b>Kraina</b>${B("theme", "green", "Mchy", m.theme === "green")}${B("theme", "red", "Żar", m.theme === "red")}${B("theme", "blue", "Głębiny", m.theme === "blue")}${B("theme", "void", "Pustka", m.theme === "void")}</div><div><b>Długość</b>${ED_SIZES.map(([s, c]) => B("len", c, s, m.g.length === c)).join("")}</div><div><b>Dodatki</b>${B("rain", "", "Deszcz", m.rain)}${B("coins", "", "Auto monety", m.coins)}</div><div><b>Moc wrogów</b>${[1, 2, 3, 4, 5].map(p => B("pow", p, p, m.pow === p)).join("")}</div><div><b>Boss</b>${B("boss", "", "Brak", !m.boss)}${BOSSES.map(b => B("boss", b[0], b[0], m.boss === b[0])).join("")}</div>`;
    $("edPanel").querySelectorAll("button").forEach(b => b.onclick = () => { const k = b.dataset.k, v = b.dataset.v; edSnap(); if (k === "rain" || k === "coins") m[k] = !m[k]; else if (k === "pow") m.pow = +v; else if (k === "len") { const L = +v, n = m.g.length, g = m.g.slice(0, Math.min(L, n) - LOCK_R); while (g.length < L) g.push(224); m.g = g; m.plats = m.plats.filter(p => p.x < L * COL - 60); m.obs = m.obs.filter(o => o.x < L * COL - 20); edLock(m); } else m[k] = v; edChange(); edBuild(); saveMaps(); renderEditor(); }); }
  $("edTools").innerHTML = ED_TOOLS.map((q, i) => `<button class="stone-btn tool ${i === ED.tool ? "on" : ""}" data-i="${i}">${edIcon(q.id, q.id === "mob" ? O.mob : q.id === "obj" ? O.obj : "")}<span>${q.name}</span><kbd>${i + 1}</kbd></button>`).join(""); $("edHint").textContent = t.hint;
  $("edOpts").innerHTML = (t.opts || []).map(([v, n]) => `<button class="stone-btn ${O[t.id] === v ? "on" : ""}" data-v="${v}">${t.id === "mob" || t.id === "obj" ? edIcon(t.id, v) : ""}${n}</button>`).join("");
  $("edTools").querySelectorAll("button").forEach(b => b.onclick = () => edTool(+b.dataset.i)); $("edOpts").querySelectorAll("button").forEach(b => b.onclick = () => { O[t.id] = b.dataset.v; renderEditor(); });
  $("edBack").onclick = openMaps; $("edPlay").onclick = () => playMap(m); $("edFrom").onclick = edFrom; $("edSet").onclick = () => { ED.set = !ED.set; renderEditor(); }; $("edU").onclick = () => edUndo(ED.undo, ED.redo); $("edR").onclick = () => edUndo(ED.redo, ED.undo); $("edRnd").onclick = () => { edSnap(); randomize(m); edChange(); edBuild(); saveMaps(); renderEditor(); toast("Nie podoba się? Kliknij Losuj jeszcze raz albo Cofnij"); };
  $("edName").onchange = e => { m.name = e.target.value.trim().slice(0, 24) || "Mapa"; saveMaps(); updateUI(); }; $("edName").onkeydown = e => { if (e.key === "Enter") e.target.blur(); e.stopPropagation(); };
}
function edTool(i) { ED.tool = i; play("click"); renderEditor(); }
function edFrom() { const x = clamp(camX + W / 2, 30, curL().length - 60); let c = Math.floor(x / COL); while (c > 2 && ED.map.g[c] <= 0) c--; playMap(ED.map, c * COL + 4); }
function editorSetup() {
  canvas.addEventListener("pointerdown", e => { if (activeModal === "editorModal") { edMove(e); edDown(e); } }); window.addEventListener("pointermove", e => { if (activeModal === "editorModal") edMove(e); }); window.addEventListener("pointerup", edUp);
  canvas.addEventListener("wheel", e => { if (activeModal === "editorModal") { e.preventDefault(); camX = clamp(camX + (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * 0.5, 0, curL().length - W); } }, { passive: false });
  const mini = document.getElementById("edMini"), go = e => { const b = mini.getBoundingClientRect(); camX = clamp((e.clientX - b.left) / b.width * curL().length - W / 2, 0, curL().length - W); }; mini.addEventListener("pointerdown", e => { mini.setPointerCapture(e.pointerId); go(e); }); mini.addEventListener("pointermove", e => { if (e.buttons) go(e); });
  document.getElementById("btnMaps").onclick = openMaps; document.getElementById("btnBackEdit").onclick = () => custom && openEditor(custom.map); document.getElementById("playEdit").onclick = () => custom && openEditor(custom.map);
  const mm = document.getElementById("btnMainMenu"), old = mm.onclick; mm.onclick = () => { leaveCustom(); old(); };
}
function editorKey(e) {                              // zwraca true, gdy klawisz został obsłużony
  if (activeModal === "mapsModal" && e.code === "Escape") { showModal("startModal"); return true; } if (activeModal === "mapWinModal") return e.code === "Escape";
  if (custom && !custom.edit && (e.code === "Tab")) { openEditor(custom.map); return true; }
  if (activeModal !== "editorModal") return false;
  if ((e.ctrlKey || e.metaKey) && e.code === "KeyZ") { e.shiftKey ? edUndo(ED.redo, ED.undo) : edUndo(ED.undo, ED.redo); return true; } if ((e.ctrlKey || e.metaKey) && e.code === "KeyY") { edUndo(ED.redo, ED.undo); return true; } if (e.ctrlKey || e.metaKey) return false;
  const d = /^Digit([1-7])$/.exec(e.code); if (d) { edTool(+d[1] - 1); return true; } if (e.code === "Enter") { playMap(ED.map); return true; } if (e.code === "KeyT") { edFrom(); return true; } if (e.code === "Escape") { openMaps(); return true; }
  return ["KeyC", "KeyV", "KeyI", "KeyR", "Space", "KeyW", "ArrowUp"].includes(e.code);
}
