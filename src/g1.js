// ============================================================
//  KSIĄŻĘ PODZIEMI
//  1. Stan gry   2. Dźwięk   3. Sprite'y   4. Tło i teren
//  5. Budowa poziomu   6. Logika   7. Rysowanie   8. Interfejs
// ============================================================
const MOBILE = /*@M*/false/*@*/, H = 270;
// Na telefonie wszystkie płótna zostają po stronie procesora: mieszanie z kartą graficzną zatrzymywało grę
// iPhone/iPad (Safari): płótna zostają na karcie graficznej, bo tam rysowanie procesorem jest bardzo wolne
const IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
if (MOBILE && !IOS) { const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, o) { return get.call(this, t, t === "2d" ? Object.assign({ willReadFrequently: true }, o) : o); }; }
const viewW = () => MOBILE ? clamp(Math.round(H * Math.max(window.innerWidth, window.innerHeight) / Math.min(window.innerWidth, window.innerHeight) / 8) * 8, 360, 656) : 480;
let W = 480;                                   // na telefonie szerokość obrazu dopasowuje się do ekranu
const canvas = document.getElementById('gameCanvas');
const view = canvas.getContext('2d');           // to, co widać na ekranie
function mkC(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
const scene = mkC(W, H);                        // tu rysujemy świat, potem nakładamy efekty
const ctx = scene.getContext('2d');
ctx.imageSmoothingEnabled = false;

@@LEVELS@@

// ---------- 1. STAN GRY ----------
@@STATE@@
const DEFAULT_SETTINGS = { weather: true, bright: false, shake: true, fx: true, music: true, sfx: true, debug: false, hitbox: false, tAlpha: 1, tSize: 1, lefty: 0, q: 0 };
try {
  const saved = localStorage.getItem("niski_krol_pc_save");
  if (saved) Object.assign(state, JSON.parse(saved));
} catch(e) {}
state.settings = Object.assign({}, DEFAULT_SETTINGS, state.settings);

function saveGame() {
  try { localStorage.setItem("niski_krol_pc_save", JSON.stringify(state)); } catch(e) {}
}

let paused = true, activeModal = "startModal", prevModal = "startModal";
let ticks = 0, time = 0, shake = 0, hitStop = 0, camX = 0;
let camLook = 32, titleT = 0, fade = 1, flash = 0, hurtT = 0;

const player = {
  x: 60, y: 180, vx: 0, vy: 0, w: 12, h: 24,
  facing: 1, onGround: false, coyote: 0, jumpBuf: 0, jumpsLeft: 1,
  hp: 5, maxHp: 5, invuln: 0, dashTimer: 0, dashCd: 0,
  atkTimer: 0, atkCd: 0, combo: 0, comboReset: 0, pogoMode: false,
  squashX: 1, squashY: 1, afterimages: [], run: 0, safeX: 55, safeY: 200
};

let platforms = [], movingPlatforms = [], bridges = [], saws = [], enemies = [], barrels = [], chests = [];
let coinsList = [], soulOrbs = [], waves = [], particles = [], fogClouds = [], rainDrops = [], motes = [];
let plants = [], vines = [], props = [];
let boss = null, gateX = 1900, TH = null;
const forgeX = 102, GROUND_BASE = 224;
const keys = { left: false, right: false, up: false, down: false };

// powtarzalna losowość (ten sam poziom wygląda zawsze tak samo)
function rng(seed) {
  let a = seed * 7919 + 13;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = (r, arr) => arr[Math.floor(r() * arr.length)];

// ---------- 2. DŹWIĘK 8-BIT (wszystko generowane, bez plików) ----------
const AU = { ac: null, sfx: null, mus: null, rain: null, noise: null, step: 0, next: 0 };
function audioStart() {
  if (AU.ac) { if (AU.ac.state !== "running" && !document.hidden) AU.ac.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  try {
    const ac = AU.ac = new AC();
    const comp = ac.createDynamicsCompressor(); comp.connect(ac.destination);
    AU.sfx = ac.createGain(); AU.sfx.connect(comp);
    AU.mus = ac.createGain(); AU.musF = ac.createBiquadFilter(); AU.musF.type = "lowpass"; AU.musF.frequency.value = 5000;
    AU.mus.connect(AU.musF); AU.musF.connect(comp);
    // echo jaskini
    const d = ac.createDelay(1), fb = ac.createGain(), f = ac.createBiquadFilter(), wet = ac.createGain();
    d.delayTime.value = 0.31; fb.gain.value = 0.42; f.type = "lowpass"; f.frequency.value = 1500; wet.gain.value = 0.5;
    AU.echo = ac.createGain(); AU.echo.connect(d); d.connect(f); f.connect(fb); fb.connect(d); f.connect(wet); wet.connect(AU.mus);
    const d2 = ac.createDelay(1), w2 = ac.createGain(); d2.delayTime.value = 0.13; w2.gain.value = 0.16; AU.sfx.connect(d2); d2.connect(w2); w2.connect(comp);
    const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), ch = b.getChannelData(0);
    let hold = 0; for (let i = 0; i < ch.length; i++) { if (i % 4 === 0) hold = Math.random() * 2 - 1; ch[i] = hold; }
    AU.noise = b;
    const rs = ac.createBufferSource(); rs.buffer = b; rs.loop = true;
    const rf = ac.createBiquadFilter(); rf.type = "bandpass"; rf.frequency.value = 2300; rf.Q.value = 0.4;
    AU.rain = ac.createGain(); AU.rain.gain.value = 0; rs.connect(rf); rf.connect(AU.rain); AU.rain.connect(comp); rs.start();
    AU.next = ac.currentTime + 0.1;
    audioMix();
  } catch (e) { AU.ac = null; }
}
function audioMix() {
  if (!AU.ac) return;
  const t = AU.ac.currentTime, s = state.settings;
  AU.sfx.gain.setTargetAtTime(s.sfx ? 0.5 : 0, t, 0.05);
  AU.mus.gain.setTargetAtTime(s.music ? (paused ? 0.2 : 0.36) : 0, t, 0.2);
  AU.musF.frequency.setTargetAtTime(paused ? 700 : 5000, t, 0.2);       // w pauzie muzyka brzmi "zza ściany"
  AU.rain.gain.setTargetAtTime(s.sfx && s.weather && curL().rain ? (paused ? 0.015 : 0.05) : 0, t, 0.6);
}
function tone(type, f0, f1, dur, vol, delay = 0, dest = AU.sfx, at = null) {
  if (!AU.ac) return;
  const t = (at === null ? AU.ac.currentTime : at) + delay, o = AU.ac.createOscillator(), g = AU.ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0006, t + dur);
  o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.02);
  return g;
}
function hiss(dur, vol, f0, f1, delay = 0, dest = AU.sfx, at = null) {
  if (!AU.ac) return;
  const t = (at === null ? AU.ac.currentTime : at) + delay, s = AU.ac.createBufferSource(), f = AU.ac.createBiquadFilter(), g = AU.ac.createGain();
  s.buffer = AU.noise; f.type = "bandpass"; f.Q.value = 0.8; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0006, t + dur);
  s.connect(f); f.connect(g); g.connect(dest); s.start(t, Math.random()); s.stop(t + dur + 0.02);
}
const SFX = {
  jump: () => tone("square", 210, 520, 0.13, 0.16),
  jump2: () => { tone("square", 330, 820, 0.14, 0.14); tone("triangle", 660, 1300, 0.16, 0.14, 0.03); },
  land: () => { hiss(0.08, 0.28, 420, 160); tone("triangle", 120, 55, 0.09, 0.3); },
  step: () => hiss(0.035, 0.09, 900 + Math.random() * 500, 400),
  plank: () => { tone("triangle", 190 + Math.random() * 60, 110, 0.06, 0.22); hiss(0.03, 0.08, 1200, 600); },
  dash: () => { hiss(0.2, 0.4, 500, 3800); tone("sawtooth", 520, 110, 0.16, 0.08); },
  slash: n => { hiss(0.11, 0.42, 3600 - n * 500, 900); tone("square", 760 - n * 120, 170, 0.08, n === 3 ? 0.13 : 0.08); },
  bat: () => { tone("square", 1500, 2300, 0.07, 0.05); tone("square", 1800, 1300, 0.08, 0.05, 0.08); },
  grunt: () => tone("sawtooth", 190, 110, 0.14, 0.13),
  slime: () => { tone("triangle", 170, 330, 0.09, 0.2); tone("triangle", 330, 140, 0.1, 0.16, 0.08); },
  erupt: () => { hiss(0.22, 0.42, 300, 1400); tone("sawtooth", 70, 160, 0.16, 0.16); },
  roar: () => { tone("sawtooth", 130, 48, 0.7, 0.26); tone("square", 97, 40, 0.7, 0.14); hiss(0.6, 0.35, 700, 120); },
  blink: () => { tone("triangle", 900, 200, 0.18, 0.16); hiss(0.15, 0.2, 3000, 800); },
  splat: () => { hiss(0.18, 0.5, 500, 120); tone("triangle", 160, 50, 0.16, 0.3); hiss(0.1, 0.25, 900, 300, 0.1); },
  spring: () => { tone("square", 180, 760, 0.2, 0.14); tone("triangle", 360, 1200, 0.22, 0.16, 0.03); },
  sheath: () => { hiss(0.09, 0.16, 5200, 2600); tone("square", 1900, 2400, 0.05, 0.04, 0.08); },
  hit: () => { hiss(0.1, 0.5, 1500, 300); tone("square", 240, 70, 0.11, 0.22); },
  kill: () => { tone("square", 420, 60, 0.26, 0.18); hiss(0.25, 0.35, 2000, 200); tone("triangle", 880, 1760, 0.2, 0.12, 0.08); },
  clang: () => { tone("square", 1480, 1180, 0.13, 0.1); tone("square", 2210, 1900, 0.2, 0.07); },
  coin: () => { tone("square", 988, 988, 0.06, 0.09); tone("square", 1319, 1319, 0.17, 0.09, 0.06); },
  orb: () => [523, 659, 784].forEach((f, i) => tone("triangle", f, f, 0.14, 0.16, i * 0.045)),
  heal: () => [523, 659, 784, 1047].forEach((f, i) => tone("square", f, f, 0.18, 0.09, i * 0.07)),
  hurt: () => { tone("sawtooth", 310, 65, 0.3, 0.24); hiss(0.2, 0.4, 900, 150); },
  wood: () => { hiss(0.16, 0.5, 900, 220); tone("square", 150, 60, 0.12, 0.2); },
  chest: () => [392, 494, 587, 784].forEach((f, i) => tone("square", f, f, 0.13, 0.1, i * 0.06)),
  sword: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone("square", f, f, 0.2, 0.1, i * 0.08)),
  buy: () => { tone("square", 440, 440, 0.07, 0.1); tone("square", 660, 660, 0.07, 0.1, 0.07); tone("square", 880, 880, 0.22, 0.1, 0.14); },
  click: () => tone("square", 620, 480, 0.04, 0.07),
  wave: () => tone("sawtooth", 300, 1200, 0.22, 0.1),
  bossJump: () => tone("triangle", 90, 190, 0.2, 0.35),
  bossLand: () => { hiss(0.28, 0.6, 350, 70); tone("triangle", 85, 35, 0.3, 0.5); },
  bossDie: () => { for (let i = 0; i < 7; i++) { hiss(0.22, 0.5, 1600 - i * 190, 120, i * 0.11); tone("square", 400 - i * 45, 50, 0.2, 0.16, i * 0.11); } [392, 523, 659, 784, 1047].forEach((f, i) => tone("square", f, f, 0.3, 0.1, 0.9 + i * 0.1)); },
  gate: () => [294, 440, 587, 880].forEach((f, i) => tone("triangle", f, f * 1.01, 0.4, 0.2, i * 0.09)),
  thunder: () => { hiss(1.6, 0.4, 260, 50); tone("triangle", 60, 28, 1.3, 0.3); }
};
function play(n, a) { if (AU.ac && state.settings.sfx) SFX[n](a); }

// Muzyka: własne melodie. Liczby to półtony od dźwięku podstawowego, null = cisza.
const _ = null;
const SONGS = {
  green: { bpm: 80, root: 146.83, chords: [[0,3,7],[-4,0,3],[3,7,10],[-2,2,5]],
    lead: [12,_,_,_,15,_,14,_, 12,_,_,_,7,_,_,_, 8,_,_,_,12,_,10,_, 8,_,7,_,_,_,_,_, 15,_,_,_,19,_,17,_, 15,_,_,_,10,_,_,_, 14,_,_,12,10,_,_,_, 9,_,_,_,_,_,_,_] },
  blue: { bpm: 68, root: 110, chords: [[0,3,7],[-4,0,3],[3,7,10],[-5,-2,2]],
    lead: [19,_,_,_,_,_,15,_, 14,_,_,_,12,_,_,_, 15,_,_,_,_,_,12,_, 8,_,_,_,_,_,_,_, 19,_,_,_,22,_,_,_, 19,_,15,_,_,_,_,_, 14,_,_,_,10,_,_,_, 11,_,_,_,_,_,_,_] },
  red: { bpm: 94, root: 82.41, chords: [[0,3,7],[1,5,8],[-4,0,3],[-5,-1,2]], drums: true,
    lead: [24,_,_,24,_,_,25,_, 24,_,19,_,_,_,_,_, 25,_,_,25,_,_,29,_, 25,_,20,_,_,_,_,_, 20,_,_,24,_,_,27,_, 24,_,_,_,20,_,_,_, 19,_,23,_,26,_,25,_, 23,_,_,_,_,_,_,_] },
  void: { bpm: 74, root: 123.47, chords: [[0,3,7],[-1,3,8],[-4,0,3],[-2,1,5]],
    lead: [19,_,_,_,22,_,19,_, 15,_,_,_,14,_,_,_, 20,_,_,_,19,_,15,_, 12,_,_,_,_,_,_,_, 24,_,_,_,22,_,19,_, 20,_,_,_,15,_,_,_, 19,_,15,_,14,_,12,_, 11,_,_,_,_,_,_,_] },
  boss: { bpm: 138, root: 73.42, chords: [[0,3,7],[0,3,8],[-2,1,5],[-1,2,6]], drums: true, hard: true,
    lead: [24,_,27,_,24,_,30,29, 27,_,24,_,_,_,22,23, 24,_,27,_,32,_,31,_, 27,_,24,_,_,_,_,_, 22,_,25,_,29,_,27,_, 25,_,22,_,_,_,20,22, 23,_,26,_,29,_,32,_, 35,_,_,_,30,_,_,_] }
};
function musicTick() {
  if (!AU.ac || AU.ac.state !== "running") return;
  const now = AU.ac.currentTime;
  if (AU.next < now - 0.3) AU.next = now + 0.05;
  const fight = boss && !boss.dead && Math.abs(player.x - boss.x) < 320;
  const key = fight ? "boss" : themeName();
  if (key !== AU.key) { AU.key = key; AU.step = 0; }
  const s = SONGS[key], d = 60 / s.bpm / 4, hz = n => s.root * Math.pow(2, n / 12);
  while (AU.next < now + 0.18) {
    if (state.settings.music) {
      const i = AU.step % 64, bar = Math.floor(i / 16), k = i % 16, ch = s.chords[bar], t = AU.next, M = AU.mus;
      if (s.hard ? k % 2 === 0 : (k === 0 || k === 10)) tone("triangle", hz(ch[0] + (s.hard && k % 4 === 2 ? 12 : 0)), hz(ch[0] + (s.hard && k % 4 === 2 ? 12 : 0)), s.hard ? d * 1.6 : d * 8, 0.42, 0, M, t);
      if (s.hard || k % 2 === 0) { const n = ch[[0,1,2,1,2,0,2,1][(k >> (s.hard ? 0 : 1)) % 8]] + 12; const g = tone("square", hz(n), hz(n), d * 2.2, 0.05, 0, M, t); if (g) g.connect(AU.echo); }
      const L = s.lead[Math.floor(i / 1)];
      if (L !== null && AU.step % 128 >= 0) { const g = tone("square", hz(L), hz(L), d * (s.hard ? 2 : 6), 0.085, 0, M, t); if (g) g.connect(AU.echo); tone("triangle", hz(L + 12), hz(L + 12), d * 3, 0.05, 0, M, t); }
      if (s.drums) {
        if (k % 8 === 0 || (s.hard && k === 6)) tone("triangle", 130, 38, 0.13, 0.5, 0, M, t);
        if (k % 8 === 4) hiss(0.09, s.hard ? 0.28 : 0.14, 1800, 700, 0, M, t);
        if (s.hard && k % 2 === 0) hiss(0.025, 0.1, 6500, 5000, 0, M, t);
      }
    }
    AU.step++; AU.next += d;
  }
}
setInterval(musicTick, 40);
document.addEventListener("visibilitychange", () => {
  if (!AU.ac) return;
  if (document.hidden) { AU.ac.suspend(); if (!paused) showModal("pauseModal"); } else AU.ac.resume();
});

// ---------- KOLORY KRAIN ----------
const THEMES = {
  green: { sky: ["#081216", "#14383a", "#2c6a60"], far: "#1c3f40", mid: "#122b2e", near: "#0a191d", haze: "120,200,175",
    st: ["#2c3d40", "#344949", "#283638", "#3d5450"], hi: "#6c8f82", lo: "#131c20", deep: "#070c0f",
    moss: ["#1d4a34", "#2f7042", "#57a354", "#a5dc74"], glow: "#8dffd0", glowRGB: "120,255,205", flower: ["#e6fff4", "#8dffd0"],
    amb: [92, 110, 114], key: "255,214,150", edge: "#9fe3c6", tint: "rgba(40,150,120,0.12)", mote: "#c9ffd9" },
  red: { sky: ["#12070a", "#3d1416", "#8a3420"], far: "#45201f", mid: "#2c1518", near: "#190b10", haze: "255,130,70",
    st: ["#40302f", "#4b3735", "#382a2b", "#584039"], hi: "#a0705a", lo: "#1c1216", deep: "#0c0709",
    moss: ["#46201e", "#7a3023", "#bf5427", "#ffac4f"], glow: "#ffb35c", glowRGB: "255,140,60", flower: ["#fff0c4", "#ff8a3c"],
    amb: [122, 96, 98], key: "255,190,120", edge: "#ffb98a", tint: "rgba(190,60,30,0.12)", mote: "#ffb35c" },
  blue: { sky: ["#070c18", "#152f52", "#3a6c96"], far: "#213a58", mid: "#15263e", near: "#0b1525", haze: "140,195,255",
    st: ["#2d3a50", "#36465f", "#283346", "#425570"], hi: "#86a8cc", lo: "#141b2a", deep: "#070b14",
    moss: ["#1f4264", "#33688f", "#62a8cc", "#c4f3ff"], glow: "#8fe3ff", glowRGB: "120,210,255", flower: ["#f2fcff", "#8fd0ff"],
    amb: [92, 106, 134], key: "255,220,170", edge: "#b4dcff", tint: "rgba(50,110,200,0.12)", mote: "#dff6ff" },
  void: { sky: ["#04030a", "#110c28", "#271b52"], far: "#181230", mid: "#0f0b20", near: "#070512", haze: "180,145,255",
    st: ["#1d1a2e", "#26233b", "#151322", "#353152"], hi: "#786db2", lo: "#090713", deep: "#030208",
    moss: ["#221842", "#3f2d75", "#7256bf", "#d4c4ff"], glow: "#c5a8ff", glowRGB: "185,145,255", flower: ["#f5f0ff", "#c5a8ff"],
    amb: [96, 92, 128], key: "235,220,255", edge: "#dfd4ff", tint: "rgba(110,70,210,0.12)", mote: "#ebe3ff" }
};
// dodatkowe barwy kwiatów (połowa roślin zostaje w kolorze krainy, reszta losuje jeden z tych)
THEMES.green.flora = [["#fff4d6", "#ffd36e", "255,210,110"], ["#ffe6f6", "#ff8ad8", "255,130,215"], ["#e6f4ff", "#8fc8ff", "140,200,255"]];
THEMES.red.flora = [["#fff0f0", "#ff5d6e", "255,90,110"], ["#fff7d0", "#ffe27a", "255,225,120"], ["#ffe6fb", "#ff7ad8", "255,120,210"]];
THEMES.blue.flora = [["#f0fff8", "#7fffd0", "120,255,205"], ["#f3eaff", "#c5a8ff", "190,160,255"], ["#fffbe6", "#ffe9a0", "255,235,160"]];
function flo(x) { const h = (Math.imul(Math.round(x), 2654435761) >>> 0) % 100; return !TH.flora || h < 50 ? [TH.flower[0], TH.flower[1], TH.glowRGB] : TH.flora[h % 3]; }
// kryształy: [ciemny, środek, jasny, rgb światła]
const CRYS = {
  red: [["#4a1608", "#c2541a", "#ffb347", "255,150,60"], ["#3d0a16", "#b3203c", "#ff7a8a", "255,80,100"], ["#4a2e06", "#d49a30", "#ffe9a0", "255,210,110"], ["#3a0a30", "#b02a8a", "#ff9ae0", "255,110,210"]],
  blue: [["#0b3040", "#2a9fc4", "#b4f6ff", "120,225,255"], ["#101a52", "#3550c8", "#b0c0ff", "130,150,255"], ["#24104a", "#7a4ad0", "#dcc4ff", "190,150,255"], ["#0a332c", "#25a88a", "#b0ffe0", "120,255,210"]],
  green: [["#0a3018", "#2fa060", "#b8ffd0", "130,255,170"], ["#0a2c30", "#2a9a9a", "#b0fff4", "120,240,230"], ["#3a2a08", "#c09030", "#ffe9a0", "255,215,120"], ["#2a1040", "#8a4ac0", "#e0c4ff", "200,150,255"]]
};
const themeKey = t => t === THEMES.red ? "red" : t === THEMES.blue ? "blue" : t === THEMES.void ? "void" : "green";
function crystals(g, x, y, dir, P, s, r, alpha = 1, glow = true) {    // kępa kryształów: dir -1 rośnie w górę, 1 zwisa ze stropu
  if (glow) { const gl = g.createRadialGradient(x, y + dir * 9 * s, 1, x, y + dir * 9 * s, 24 * s); gl.addColorStop(0, `rgba(${P[3]},${0.26 * alpha})`); gl.addColorStop(1, `rgba(${P[3]},0)`); g.fillStyle = gl; g.fillRect(x - 26 * s, y + dir * 9 * s - 26 * s, 52 * s, 52 * s); }
  const n = 3 + (r() * 3 | 0), sh = [];
  for (let k = 0; k < n; k++) { const o = (k - (n - 1) / 2) * 4.2 * s + (r() - 0.5) * 2 * s, c = 1 - Math.abs(o) / (12 * s + 1); sh.push([o, Math.max(4, (7 + r() * 9 + c * 9) * s), Math.max(1.5, (2.2 + r() * 2.2) * s), o / (12 * s) * 0.5 + (r() - 0.5) * 0.25]); }
  sh.sort((p, q) => q[1] - p[1]); g.globalAlpha = alpha;
  for (const [o, h, w, ln] of sh) for (let i = 0; i < h; i++) {
    const tip = Math.min(1, (h - i) / (h * 0.38)), ww = Math.max(1, Math.round(w * tip)), cx = Math.round(x + o + ln * i), yy = Math.round(y + dir * i);
    g.fillStyle = P[0]; g.fillRect(cx - ww, yy, ww * 2, 1); g.fillStyle = P[1]; g.fillRect(cx - ww, yy, ww, 1); g.fillStyle = P[2]; g.fillRect(cx - ww, yy, 1, 1); g.fillRect(cx, yy, 1, 1);
    if (i >= h - 2) { g.fillStyle = "#ffffff"; g.fillRect(cx - (ww > 1 ? 1 : 0), yy, 1, 1); }
  }
  g.fillStyle = P[0]; g.fillRect(Math.round(x - 6 * s), Math.round(y - (dir < 0 ? 1 : 0)), Math.round(12 * s), 2); g.globalAlpha = 1;
}
const crysCache = {};
function crysSpr(t, v) {                              // kryształy na ziemi w świecie gry
  const k = t + v; if (crysCache[k]) return crysCache[k];
  const P = CRYS[t][v % 4], c = mkC(30, 32), g = c.getContext("2d"); crystals(g, 15, 30, -1, P, v > 3 ? 0.75 : 1, rng(v * 7 + t.length), 1, false);
  const f = finish(c, 16); f.rgb = P[3]; return crysCache[k] = f;
}

// ---------- 3. SPRITE'Y (pixel art rysowany kodem) ----------
function R(g, c, x, y, w = 1, h = 1) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }
function blob(g, c, cx, cy, rx, ry) {              // pikselowa elipsa
  g.fillStyle = c;
  for (let y = Math.floor(-ry); y <= ry; y++) { const k = 1 - (y * y) / (ry * ry + 0.01); if (k <= 0) continue; const w = Math.round(rx * Math.sqrt(k)); g.fillRect(Math.round(cx) - w, Math.round(cy + y), w * 2, 1); }
}
function line(g, c, x0, y0, x1, y1, t = 1) {       // pikselowa linia
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); g.fillStyle = c;
  for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), t, t);
}
function finish(c, rim, outl = [8, 9, 14]) {       // światło na górnych krawędziach + ciemny kontur
  const g = c.getContext("2d"), w = c.width, h = c.height, im = g.getImageData(0, 0, w, h), s = new Uint8ClampedArray(im.data), d = im.data;
  const A = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : s[(y * w + x) * 4 + 3];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    if (A(x, y) > 0) {
      const k = !A(x, y - 1) ? rim : !A(x, y + 1) ? -rim : !A(x - 1, y) ? -rim * 0.6 : 0;
      for (let q = 0; q < 3; q++) d[i + q] = s[i + q] + k;
    } else if (A(x - 1, y) || A(x + 1, y) || A(x, y - 1) || A(x, y + 1)) { d[i] = outl[0]; d[i + 1] = outl[1]; d[i + 2] = outl[2]; d[i + 3] = 255; }
  }
  g.putImageData(im, 0, 0); return c;
}
function white(c) { const o = mkC(c.width, c.height), g = o.getContext("2d"); g.drawImage(c, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = "#fff"; g.fillRect(0, 0, o.width, o.height); return o; }

// Król: korona, kaptur, świecące oczy, siwa broda i postrzępiony płaszcz. Klatka 32x32.
const KING_HEAD = [
  "..y....y....y.",
  "..yy..yYy..yy.",
  "..yYy.yYy.yYo.",
  "..yYYyYrYyYYo.",
  "..oyyyyyyyyoo.",
  ".hHHHHHHHHHHh.",
  ".hHddddddddHh.",
  "hhHdddddddddh.",
  "hhhddeeddeedh.",
  "hhhddeeddeedh.",
  "hhhddddddddd..",
  ".hhdwwwwwwww..",
  ".hhwwwWwwWww..",
  "..hwwWwwWwww..",
  "...wwwwwwww...",
  "....wwWwww....",
  "......www....."];
const KPAL = { y: "#e8a92e", Y: "#ffe27a", o: "#9c6417", r: "#e2445c", h: "#3f2430", H: "#6d424c", d: "#141020", e: "#ffe9a6", w: "#aeb9cf", W: "#e6edf8" };
let SK = {}, tintCache = null; const KT = 8;          // zapas nad głową na wysokie czapki
const CLOAK = ["#4a2330", "#74363f", "#9a4a52", "#b96a6a", "#52242f", "#a5803f"];
function kingFrame(o) {
  const G = SK.gear, C = G && G.robe ? robePal(G.robe) : SK.c || CLOAK, F = G && G.robe ? [gtone(G.robe.p, 0.45), gtone(G.robe.p, 0.15)] : SK.f || ["#cfd6e4", "#97a2b8"], K = Object.assign({}, KPAL, SK.k, hoodPal(G));
  const c = mkC(32, 32 + KT), g = c.getContext("2d"); g.translate(0, KT); const b = o.bob || 0, ln = o.lean || 0, tr = o.trail || 0, ph = o.ph || 0, fl = o.flare || 0;
  // buty
  const l = o.legs || [0, 0, 0, 0];
  R(g, "#2a2030", 11 + l[0], 27 - l[1], 4, 4); R(g, "#4a3a4c", 12 + l[0], 27 - l[1], 2, 2);
  R(g, "#352a3a", 17 + l[2], 27 - l[3], 4, 4); R(g, "#5d4a5c", 18 + l[2], 27 - l[3], 2, 2);
  // płaszcz
  for (let i = 0; i < 13; i++) {
    const q = i / 12, half = 4.6 + q * 3.2 + fl * q, back = tr * Math.pow(q, 1.2), y = 16 + b + i - Math.round((o.lift || 0) * q * q);
    const x0 = Math.round(15.5 - half - back + Math.sin(i * 0.55 + ph) * q * 1.2), x1 = Math.round(15.5 + half - back * 0.35 + ln * (1 - q));
    for (let x = Math.max(1, x0); x <= Math.min(30, x1); x++) {
      const t = (x - x0) / (x1 - x0);
      if (i > 9 && ((x * 5 + Math.round(ph * 2)) % 7) < (i - 9) * 1.6) continue;      // poszarpany dół
      let col = t < 0.22 ? C[0] : t < 0.5 ? C[1] : t < 0.82 ? C[2] : C[3];
      if (i > 2 && (Math.abs(t - 0.36) < 0.05 || Math.abs(t - 0.66) < 0.05)) col = C[4];
      if (i === 8 && t > 0.1) col = C[5];                                        // złota lamówka
      R(g, col, x, y);
    }
  }
  if (G) gearRobe(g, G, o);
  // futrzany kołnierz
  for (let x = 9; x < 23; x++) { R(g, x % 3 ? F[0] : F[1], x + ln, 16 + b, 1, 2 + (x * 7 % 3 === 0 ? 1 : 0)); }
  const hx = 9 + ln + (o.hx || 0), hy = 1 + b + (o.hy || 0);
  KING_HEAD.forEach((r, y) => { for (let x = 0; x < r.length; x++) { let k = r[x]; if (k === ".") continue; if (o.blink && k === "e") k = y === 9 ? "o" : "d"; if ((SK.hat === "santa" || gearHidesCrown(G)) && y < 5) continue; R(g, K[k], hx + x, hy + y); } });
  if (SK.hat) skinHat(g, SK.hat, hx, hy, ph);
  if (G) gearHead(g, G, hx, hy, o);
  return finish(c, 22);
}
function kingSet(skin, one) { SK = skin; const o = one ? { idle: [kingFrame({})] } : {
  idle: [0,1,2,3,4,5].map(i => kingFrame({ bob: i > 1 && i < 5 ? 1 : 0, ph: i * 1.05, blink: i === 5 })),
  run: [0,1,2,3,4,5,6,7].map(i => { const a = i / 8 * Math.PI * 2, s = Math.sin(a), k = Math.cos(a); return kingFrame({ bob: Math.abs(s) > 0.7 ? 0 : 1, lean: 1, trail: 3.5, lift: 1, ph: a, legs: [Math.round(s * 4), Math.max(0, Math.round(k * 3)), Math.round(-s * 4), Math.max(0, Math.round(-k * 3))] }); }),
  jump: [kingFrame({ trail: 1, flare: -1.5, ph: 1, legs: [1, 1, 0, 3], hy: 0 })],
  fall: [0,1].map(i => kingFrame({ trail: 2, flare: 2.5, lift: 4, ph: 2 + i * 1.6, legs: [-1, 2, 1, 1] })),
  dash: [kingFrame({ bob: 1, lean: 3, trail: 8, lift: 6, flare: 1, ph: 2, legs: [-4, 2, -2, 1] })],
  atk: [0,1,2].map(i => kingFrame({ bob: 1, lean: i === 0 ? -1 : 2, trail: i === 0 ? 0 : 3, flare: 1, ph: i * 2, legs: [-2, 0, 2, 0] })),
  pogo: [kingFrame({ trail: 0, flare: 2, lift: 5, ph: 3, legs: [1, 3, 0, 3], hy: 1 })],
  hurt: [kingFrame({ lean: -2, trail: -2, flare: 2, lift: 3, ph: 1, blink: true, legs: [2, 1, 3, 2] })]
}; SK = {}; return o; }

const SPR = {
  barrel: (() => { const c = mkC(18, 20), g = c.getContext("2d"); for (let y = 0; y < 17; y++) { const w = Math.round(5.5 + Math.sin(y / 16 * Math.PI) * 2); for (let x = -w; x < w; x++) R(g, ["#4e2c1a", "#6d3f22", "#8f5a2e", "#a9713c"][clamp(Math.floor((x + w) / (2 * w) * 4), 0, 3)], 9 + x, 1 + y); if (y === 3 || y === 12) R(g, "#59606e", 9 - w, 1 + y, w * 2, 2); } [5, 9, 12].forEach(x => line(g, "#4e2c1a", x, 2, x, 16)); R(g, "#9aa4b5", 11, 4, 2, 1); R(g, "#9aa4b5", 11, 13, 2, 1); return finish(c, 18); })(),
  chest: [0, 1].map(open => { const c = mkC(24, 22), g = c.getContext("2d"); R(g, "#5a331c", 3, 11, 18, 9); R(g, "#7c4a26", 4, 12, 16, 3); R(g, "#d29a35", 3, 11, 2, 9); R(g, "#d29a35", 19, 11, 2, 9); R(g, "#d29a35", 3, 19, 18, 1); if (open) { R(g, "#1a0f10", 4, 9, 16, 3); R(g, "#ffe27a", 6, 10, 12, 2); R(g, "#6d3f22", 3, 2, 18, 5); R(g, "#d29a35", 3, 6, 18, 1); } else { R(g, "#7c4a26", 4, 6, 16, 5); R(g, "#96602f", 5, 5, 14, 2); R(g, "#d29a35", 3, 10, 18, 1); R(g, "#ffe27a", 11, 9, 3, 4); R(g, "#3a1d12", 12, 11); } return finish(c, 18); }),
  coin: [5, 3, 1, 3].map(w => { const c = mkC(9, 9), g = c.getContext("2d"); blob(g, "#d4912a", 4.5, 4, w / 2 + 0.4, 3.4); R(g, "#ffe27a", 4 - Math.floor(w / 4), 2, Math.max(1, w - 3), 4); return finish(c, 20, [58, 30, 10]); }),
  saw: [0,1,2].map(i => { const c = mkC(30, 30), g = c.getContext("2d"), a = i * Math.PI / 24; g.translate(15, 15); for (let y = -13; y <= 13; y++) for (let x = -13; x <= 13; x++) { const d = Math.hypot(x, y), t = ((Math.atan2(y, x) + a + 7) % (Math.PI / 4)) / (Math.PI / 4); if (d < 9 + t * 4) R(g, d < 2 ? "#12141c" : d < 4 ? "#6e7890" : d < 5 ? "#2b3040" : d > 9 ? "#dbe4f2" : (x + y < -3 ? "#a8b4ca" : x + y > 6 ? "#59637a" : "#7e8aa2"), x, y); } g.setTransform(1, 0, 0, 1, 0, 0); return finish(c, 14); }),
  lamp: (() => { const c = mkC(22, 44), g = c.getContext("2d"); R(g, "#2c303c", 6, 8, 2, 35); R(g, "#474e5e", 6, 8, 1, 35); R(g, "#2c303c", 4, 40, 6, 3); line(g, "#3a4050", 7, 8, 16, 5, 2); line(g, "#3a4050", 7, 14, 13, 7); R(g, "#2c303c", 16, 7, 1, 3); R(g, "#2c303c", 13, 10, 7, 2); R(g, "#ffcf6e", 14, 12, 5, 6); R(g, "#fff6cf", 15, 13, 3, 4); R(g, "#2c303c", 13, 18, 7, 1); return finish(c, 14); })(),
  mask: [0, 1].map(full => { const c = mkC(13, 15), g = c.getContext("2d"), m = full ? ["#f3ead2", "#c9b98f"] : ["#2b2f3c", "#20232e"]; R(g, full ? "#f0b63a" : "#3a3f4e", 2, 1, 9, 3); R(g, full ? "#ffe27a" : "#4a5060", 2, 1); R(g, full ? "#ffe27a" : "#4a5060", 6, 1); R(g, full ? "#ffe27a" : "#4a5060", 10, 1); [3, 5, 7, 9, 11].slice(0, 2).forEach((x, i) => g.clearRect(i ? 8 : 4, 1, 1, 1)); R(g, m[0], 2, 4, 9, 6); R(g, m[0], 3, 10, 7, 2); R(g, m[0], 5, 12, 3, 1); R(g, m[1], 2, 8, 2, 2); R(g, "#12101a", 4, 6, 2, 3); R(g, "#12101a", 7, 6, 2, 3); return finish(c, 8); })
};
