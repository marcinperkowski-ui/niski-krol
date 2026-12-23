
// ---------- WYGLĄD BOSSÓW ----------
// Klatki rysowane raz do pamięci. Płótno 128x104 przesunięte tak, że stopy są w punkcie (48, 82), a rysować można od -16 do 111 i od -20 do 83. Postać patrzy w prawo.
// a: faza ruchu, p: poza (0 spokojna, 1 atak). Światło pada z góry, lekko od przodu.
const pxl = (g, c, x, y) => { g.fillStyle = c; g.fillRect(x, y, 1, 1); };
const hsh = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const toneOf = (P, L, x, y) => P[clamp(Math.floor(L * P.length + (BAYER[(x & 3) + (y & 3) * 4] / 16 - 0.47) * 0.8), 0, P.length - 1)];
const shade = (nx, ny) => 0.4 - ny * 0.36 + nx * 0.08 + Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) * 0.16;
function cells(x, y, s) {                            // popękane płyty: [odległość od pęknięcia, numer płyty 0-1]
  const X = Math.floor(x / s), Y = Math.floor(y / s); let a = 99, b = 99, id = 0;
  for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const h = hsh(X + i, Y + j), d = Math.hypot((X + i + 0.15 + h * 0.7) * s - x, (Y + j + 0.15 + hsh(Y + j, X + i + 9) * 0.7) * s - y); if (d < a) { b = a; a = d; id = h; } else if (d < b) b = d; }
  return [b - a, id];
}
// tex(x, y, L, nx, ny, t) zwraca jasność 0-1, gotowy kolor albo null (dziura)
function putPx(g, P, x, y, L, tex, nx, ny, t) { const v = tex ? tex(x, y, L, nx, ny, t) : L; if (v !== null) pxl(g, typeof v === "string" ? v : toneOf(P, v, x, y), x, y); }
function orb(g, P, cx, cy, rx, ry, tex) { for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) { const nx = (x - cx) / rx, ny = (y - cy) / ry; if (nx * nx + ny * ny <= 1) putPx(g, P, x, y, shade(nx, ny), tex, nx, ny, 0); } }
function taper(g, P, x0, y0, r0, x1, y1, r1, tex) {   // zwężająca się kończyna
  const R0 = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, q = dx * dx + dy * dy || 1;
  for (let y = Math.floor(Math.min(y0, y1) - R0); y <= Math.max(y0, y1) + R0; y++) for (let x = Math.floor(Math.min(x0, x1) - R0); x <= Math.max(x0, x1) + R0; x++) { const t = clamp(((x - x0) * dx + (y - y0) * dy) / q, 0, 1), r = r0 + (r1 - r0) * t, nx = (x - x0 - dx * t) / r, ny = (y - y0 - dy * t) / r; if (nx * nx + ny * ny <= 1) putPx(g, P, x, y, shade(nx, ny), tex, nx, ny, t); }
}
function poly(g, P, pts, L, tex) {                   // wielokąt o jednej jasności
  const ys = pts.map(p => p[1]); for (let y = Math.ceil(Math.min(...ys)); y <= Math.max(...ys); y++) { const xs = []; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; if ((p[1] <= y) !== (q[1] <= y)) xs.push(p[0] + (y - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); }); xs.sort((m, n) => m - n); for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) putPx(g, P, x, y, L, tex, 0, 0, 0); }
}
function robe(g, P, y0, y1, cx, w, folds, ph, hem, tex) {      // tkanina z fałdami i postrzępionym dołem
  for (let y = y0; y <= y1; y++) { const q = (y - y0) / (y1 - y0), c = cx(q), W = w(q); for (let x = Math.ceil(c - W); x <= c + W; x++) { const n = (x - c) / W; if (y > y1 - hem * hsh(Math.floor((n + 1) * folds * 1.7), 3)) continue; putPx(g, P, x, y, 0.42 + Math.sin(n * folds + q * 1.2 + ph) * 0.2 * (0.4 + q * 0.6) + n * 0.12 - Math.pow(Math.abs(n), 6) * 0.25 + (1 - q) * 0.08, tex, n, q, q); } }
}
function gem(g, P, x, y, h, w, lean) {               // fasetowany kryształ: jasny i ciemny bok
  const tx = x + lean * h, ty = y - h, sx = x + lean * h * 0.72, sy = y - h * 0.72;
  poly(g, P, [[x - w / 2, y], [sx - w / 2, sy], [tx, ty], [x + w * 0.1, y]], 0.62); poly(g, P, [[x + w * 0.1, y], [tx, ty], [sx + w / 2, sy], [x + w / 2, y]], 0.32); line(g, P[P.length - 1], x - w * 0.05, y - 1, tx, ty + 1); pxl(g, "#ffffff", Math.round(tx), Math.round(ty) + 1);
}
const time0 = a => Math.round(a / Math.PI * 2);       // numer klatki 0-5 z fazy
function chain(g, x0, y0, x1, y1, sag, c1, c2) { const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 3); for (let k = 0; k <= n; k++) { const t = k / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag; if (k % 2) R(g, c1, x - 1, y - 1, 3, 3), R(g, "#0a0d14", x, y); else R(g, c2, x, y - 1, 1, 3); } }

// Warstwa: część ciała rysowana osobno i nakładana z ciemnym konturem, żeby odcinała się od tego, co za nią. dark przyciemnia dalsze części.
function layer(g, f, dark = 0) {
  const c = mkC(128, 104), q = c.getContext("2d"); q.translate(16, 20); f(q); q.setTransform(1, 0, 0, 1, 0, 0);
  if (dark) { q.globalCompositeOperation = "source-atop"; q.fillStyle = `rgba(6,8,16,${dark})`; q.fillRect(0, 0, 128, 104); }
  const o = mkC(128, 104), k = o.getContext("2d"); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([x, y]) => k.drawImage(c, x, y)); k.globalCompositeOperation = "source-in"; k.fillStyle = "#07080e"; k.fillRect(0, 0, 128, 104);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-atop"; g.drawImage(o, 0, 0); g.globalCompositeOperation = "source-over"; g.drawImage(c, 0, 0); g.restore();
}

// Źrenice nie trafiają do klatki: zapamiętujemy ich miejsce, a drawBoss rysuje je przesunięte w stronę gracza (do pół piksela).
let EYES = [];
const eye = (x, y, w, h, c) => EYES.push([x - 48, y - 84, w, h, c]);

const BOSS_ART = {
  "Mszarnik"(g, a, p) {                              // skalny olbrzym z laskiem na grzbiecie, podpiera się pięściami
    const b = Math.round(Math.sin(a)), s = p ? 0 : Math.sin(a) * 3, S = ["#141b1c", "#26312f", "#3a4843", "#546459", "#74876f", "#9aaa86"], M = ["#12301f", "#1f4a2c", "#2f6a33", "#4c943d", "#7cc04e", "#b4e070"];
    const rock = (ox, oy, z, moss = -9) => (x, y, L, nx, ny) => { if (ny < moss + hsh(x, 5) * 0.42) return toneOf(M, L * 0.8 + 0.1 + (hsh(x, y - oy | 0) - 0.5) * 0.3, x, y); const [e, id] = cells(x - ox, y - oy, z); return e < 1 ? S[e < 0.5 ? 0 : 1] : L + (id - 0.5) * 0.24 + (e < 2 ? 0.06 : 0); };
    const fist = (g, x, y) => { x = Math.round(x); y = Math.round(y); const t = rock(x, y, 12, -0.75); for (let Y = -9; Y <= 9; Y++) for (let X = -10; X <= 10; X++) if (Math.pow(Math.abs(X / 10.5), 3) + Math.pow(Math.abs(Y / 9.5), 3) <= 1) putPx(g, S, x + X, y + Y, shade(X / 13, Y / 11), t, X / 10, Y / 9, 0); [-9, -4, 1, 6].forEach((k, q) => { const h = q % 3 ? 8 : 7; R(g, S[0], x + k - 1, y + 1, 1, h); R(g, S[3], x + k, y + 1, 4, h - 1); R(g, S[4], x + k, y + 1, 4, 2); R(g, S[2], x + k, y + h - 1, 4, 1); }); };
    const tree = (g, x, y, h, r, k) => { const tx = Math.round(x + Math.sin(a + k) * 1.5), ty = y - h; line(g, "#3c2a1c", x, y + 4, tx, ty, 3); line(g, "#6e5034", x + 1, y + 4, tx + 1, ty); const leaf = (X, Y, L) => L + (hsh((X - tx) >> 1, (Y - ty) >> 1) - 0.5) * 0.36; [[-0.65, 0.25, 0.72], [0.7, 0.2, 0.68], [0, -0.35, 0.95]].forEach(([ox, oy, q]) => orb(g, M, tx + ox * r, ty + oy * r, r * q, r * q * 0.78, leaf)); };
    const leg = (g, x, o) => { taper(g, S, x, 69, 8, x + o, 77, 7.5, rock(x + o, 64, 9)); R(g, S[1], x + o - 8, 80, 17, 3); [-6, -1, 4].forEach(k => R(g, S[4], x + o + k, 80, 3, 2)); };
    // za ciałem: dalsza ręka i noga
    layer(g, g => { if (p) { taper(g, S, 62, 46 + b, 7, 84, 34, 6, rock(62, 44, 9)); taper(g, S, 84, 34, 6, 90, 18, 6, rock(84, 34, 9)); fist(g, 91, 11 - b); } else { taper(g, S, 66, 50 + b, 7, 86, 64, 6, rock(66, 50, 9)); fist(g, 88 - s * 0.6, 73); } }, 0.32);
    layer(g, g => leg(g, 45, -s), 0.32);
    layer(g, g => tree(g, 20, 40 + b, 14, 8, 0)); layer(g, g => tree(g, 47, 33 + b, 15, 8, 2)); layer(g, g => tree(g, 34, 33 + b, 24, 11, 1));
    layer(g, g => { orb(g, S, 41, 51 + b, 27, 21, rock(41, b, 13, -0.62)); for (let k = 0; k < 11; k++) { const x = 19 + k * 4, y = 51 - Math.sqrt(Math.max(0, 1 - Math.pow((x - 41) / 27, 2))) * 18 + b; line(g, M[k % 3 + 1], x, y, x + Math.sin(a + k), y + 3 + k * 7 % 6); } [[24, 42], [55, 38]].forEach(([x, y], k) => { R(g, "#d8cfae", x, y + b, 1, 3); R(g, k % 2 ? "#e0803a" : "#d0506a", x - 1, y - 1 + b, 3, 1); }); });
    layer(g, g => leg(g, 26, s));
    // głowa
    const hx = p ? 71 : 73, hy = 46 + b, j = p ? 4 : 0;
    layer(g, g => { for (let k = 0; k < 9; k++) line(g, M[1 + k % 4], hx - 5 + k * 1.6, hy + 11 + j, hx - 5 + k * 1.6 + Math.sin(a + k), hy + 15 + j + k * 5 % 5); orb(g, S, hx + 1, hy + 9 + j, 9, 5, rock(hx, hy, 9)); if (p) R(g, "#0a100e", hx - 5, hy + 5, 14, 6);
      orb(g, S, hx, hy, 12, 10, rock(hx, hy, 11, -0.8)); R(g, "#0a100e", hx - 5, hy - 1, 17, 5); [hx - 3, hx + 6].forEach(x => { R(g, "#7fae2e", x - 1, hy - 1, 5, 5); eye(x, hy, 3, 3, "#d9ff6a"); eye(x + 1, hy + 1, 1, 1, "#ffffff"); });
      taper(g, S, hx - 7, hy - 4, 2.6, hx + 3, hy - 1, 2.2); taper(g, S, hx + 11, hy - 4, 2.4, hx + 4, hy - 1, 2.2); R(g, S[4], hx + 2, hy + 1, 3, 4); R(g, S[1], hx + 2, hy + 5, 3, 1); [-4, 0, 5, 9].forEach((x, k) => R(g, "#c9d2b4", hx + x, hy + 6 + (k % 3 ? j : 0), 2, 3)); });
    // przed ciałem: bliższa ręka z barkiem
    layer(g, g => { const t = rock(46, 46 + b, 11); if (p) { taper(g, S, 52, 27, 6.5, 60, 14, 6.5, t); taper(g, S, 46, 48, 9.5, 52, 27, 6.5, t); } else { taper(g, S, 48 + s * 0.3, 62, 7, 54 + s * 0.6, 70, 7, t); taper(g, S, 47, 48 + b, 10.5, 48 + s * 0.3, 62, 7, rock(46, 46 + b, 11, -0.5)); } });
    layer(g, g => p ? fist(g, 62, 5 + b) : fist(g, 55 + s * 0.6, 73));
  },
  "Ignaroth"(g, a, p) {                              // serce wulkanu w klatce ze skalnych żeber
    const b = Math.round(Math.sin(a) * 2), S = ["#12090c", "#241214", "#3d1f1e", "#5c302a", "#7f4838", "#a8684c"], F = ["#7d1a14", "#c23a1a", "#ff6a22", "#ff9f38", "#ffd062", "#fff6cc"];
    const crust = (ox, oy, z = 8, th = 1.1) => (x, y, L) => { const [e, id] = cells(x - ox, y - oy, z); return e < th ? F[e < th * 0.45 ? 2 : 0] : L + (id - 0.5) * 0.2; };
    // rozlany dół z zastygającą skorupą
    robe(g, F, 54, 82, () => 48, q => 13 + Math.pow(q, 3) * 17 - Math.sin(q * 3.1) * 2, 7, a, 0, (x, y, L, n, q) => { const [e, id] = cells(x - 48, y * 0.8 - a * 1.6, 8); return id > 0.45 && e > 1.4 && Math.abs(n) > 0.25 ? toneOf(S, L * 0.8, x, y) : Math.max(0.12, L + 0.12 - Math.abs(n) * 0.35 + Math.sin(y * 0.6 + n * 4 - a) * 0.12); });
    // ręce
    const arm = o => layer(g, g => { const x0 = 48 + o * 19, ex = p ? x0 + o * 14 : x0 + o * 8, ey = p ? 28 : 51 + b, hx = p ? x0 + o * 8 : x0 + o * 5, hy = p ? 8 : 67 + b; taper(g, S, x0, 37 + b, 7, ex, ey, 5, crust(x0, 37 + b)); taper(g, S, ex, ey, 5.5, hx, hy, 6.5, crust(ex, ey, 7, 1.5)); orb(g, S, hx, hy, 7, 6.5, crust(hx, hy, 6, 1.4)); for (let k = -1; k < 3; k++) line(g, F[2], hx + k * 3.4 - 2, hy + (p ? -5 : 5), hx + k * 4 - 2 + (p ? 0 : 1), hy + (p ? -9 : 9), 2); if (p) { orb(g, F, hx, hy - 13 - Math.sin(a) * 1.5, 7, 7, (x, y, L, nx, ny) => 0.95 - (nx * nx + ny * ny) * 0.55); for (let k = 0; k < 5; k++) line(g, F[2 + k % 2], hx - 5 + k * 2.5, hy - 17, hx - 5 + k * 2.5 - o * 2, hy - 21 - k * 7 % 5); } });
    arm(1); arm(-1);
    // żar w klatce piersiowej i bijące serce
    layer(g, g => { orb(g, S, 48, 45 + b, 19, 16, crust(48, b, 9)); const q = 1 + Math.sin(a * 2) * 0.12 + p * 0.15; orb(g, F, 48, 46 + b, 13, 12, (x, y, L, nx, ny) => 0.62 - (nx * nx + ny * ny) * 0.6); orb(g, F, 47, 45 + b, 6 * q, 7 * q, (x, y, L, nx, ny) => 1.02 - (nx * nx + ny * ny) * 0.4); line(g, F[4], 50, 39 + b, 53, 34 + b, 2); line(g, F[4], 45, 39 + b, 43, 35 + b, 2);
    for (let k = 0; k < 4; k++) [-1, 1].forEach(o => { const y = 36 + k * 6 + b; taper(g, S, 48 + o * (17 - k), y - 1, 2.6, 48 + o * 12, y + 3, 2); taper(g, S, 48 + o * 12, y + 3, 2, 48 + o * (5 + k * 0.6), y + 2, 1.2); });
    taper(g, S, 48, 31 + b, 3, 48, 38 + b, 2); });
    [-1, 1].forEach(o => layer(g, g => { orb(g, S, 48 + o * 20, 34 + b, 10, 8, crust(48 + o * 20, 34 + b, 8, 1)); [[4, 9], [9, 6]].forEach(([k, h]) => poly(g, S, [[48 + o * (13 + k), 30 + b], [48 + o * (15 + k + 4), 27 - h + b], [48 + o * (18 + k), 30 + b]], 0.7)); }));
    // głowa: rogata czaszka w płomieniach
    layer(g, g => { for (let k = -7; k <= 7; k++) { const h = 20 - Math.abs(k) * 1.5 + Math.sin(a * 2 + k * 1.9) * 4; for (let i = 0; i < h; i++) { const t = i / h; R(g, F[clamp(Math.round(4.2 - t * 4 - Math.abs(k) * 0.12), 0, 5)], 48 + k * 1.5 - i * 0.3 + Math.sin(i * 0.4 + a + k) * 1.2, 20 + b - i, t > 0.7 ? 1 : 2, 1); } } });
    layer(g, g => { orb(g, S, 49, 22 + b, 10, 9, crust(49, 22 + b, 9, 0.8)); [-1, 1].forEach(o => { taper(g, S, 49 + o * 8, 18 + b, 3, 49 + o * 16, 14 + b, 2.4); taper(g, S, 49 + o * 16, 14 + b, 2.4, 49 + o * 18, 4 + b, 0.8); });
    const j = p ? 3 : 0; R(g, F[1], 43, 27 + b, 14, 4 + j); R(g, F[4], 45, 28 + b, 10, 2 + j); taper(g, S, 44, 31 + b + j, 2.4, 55, 31 + b + j, 2.4); for (let k = 0; k < 4; k++) { R(g, S[5], 44 + k * 3.4, 27 + b, 2, 2); R(g, S[5], 45.5 + k * 3.4, 29 + b + j, 1, 2); }
    [[42, 1], [51, -1]].forEach(([x, o]) => { R(g, "#0c0406", x, 19 + b, 7, 5); R(g, F[3], x + 1, 20 + b, 5, 3); eye(x + 2, 20.5 + b, 3, 2, F[5]); line(g, S[4], o > 0 ? x - 1 : x + 7, 18 + b, o > 0 ? x + 6 : x, 20 + b, 2); }); });
  },
  "Lamentor"(g, a, p) {                              // smukły rycerz łez: lanca, tarcza z kroplami i długi mokry pióropusz
    const b = Math.round(Math.sin(a)), s = p ? 7 : Math.round(Math.sin(a) * 3), X = p ? 51 : 47, S = ["#0f182b", "#1d2d4a", "#324c73", "#5077a3", "#83aed4", "#cbe8fa"], C = ["#0a1430", "#12244e", "#1c3a74", "#2b569a", "#4a80c8"], G = ["#6b4a1c", "#b0842f", "#ecc766"], T = "#a5ecff";
    layer(g, g => robe(g, C, 34 + b, 78, q => X - 7 - q * (p ? 20 : 8) + Math.sin(q * 4 + a) * 2 * q, q => 4 + q * 7, 5, a * 0.5, 10), 0.15);
    // dalsza ręka z lancą
    const lance = (g, x0, y0, x1, y1) => { const d = Math.hypot(x1 - x0, y1 - y0), u = [(x1 - x0) / d, (y1 - y0) / d], v = [-u[1], u[0]], at = (k, w = 0) => [x0 + u[0] * k + v[0] * w, y0 + u[1] * k + v[1] * w]; line(g, "#4a331f", ...at(0), ...at(d - 20), 2); line(g, "#9a7748", ...at(0), ...at(d - 20)); poly(g, S, [at(d - 20, 1), at(d - 15, 3.2), at(d), at(d - 20)], 0.5); poly(g, S, [at(d - 20, -1), at(d - 15, -3.2), at(d), at(d - 20)], 0.95); taper(g, G, ...at(d - 22), 2, ...at(d - 20), 2.4); };
    layer(g, g => { if (p) lance(g, 26, 47 + b, 108, 45 + b); else lance(g, 66, 81, 75, -14); });
    layer(g, g => { if (p) { taper(g, S, X + 6, 38 + b, 3.4, X + 13, 45 + b, 2.6); orb(g, S, X + 15, 46 + b, 3.2, 3); } else { taper(g, S, X + 5, 38 + b, 3.4, 61, 47 + b, 2.6); taper(g, S, 61, 47 + b, 2.6, 68, 45 + b, 2.2); orb(g, S, 70, 45 + b, 3, 3); } }, 0.18);
    const leg = (g, x, fx) => { const kx = (x + fx) / 2 + 2; taper(g, S, x, 57 + b, 3.6, kx, 67, 2.8); taper(g, S, kx, 68, 2.8, fx, 78, 2.2); orb(g, S, kx + 1, 67, 3, 3); poly(g, S, [[fx - 3, 82], [fx - 2, 78], [fx + 3, 78], [fx + 8, 82]], 0.6); };
    layer(g, g => leg(g, X - 2, 41 - s), 0.32); layer(g, g => leg(g, X + 3, 52 + s));
    // tors: wąska talia, pas i krótki fartuch
    layer(g, g => { robe(g, C, 54 + b, 65 + b, () => X, q => 6.5 + q * 2.5, 6, 0, 4);
      robe(g, S, 33 + b, 55 + b, () => X, q => 9 - Math.sin(Math.min(1, q * 1.15) * 1.57) * 3.2, 0.1, 0, 0, (x, y, L, n, q) => q > 0.55 && (y - b) % 4 === 0 ? 0.08 : Math.abs(n - 0.35) < 0.09 ? 0.92 : 0.62 + n * 0.22 - q * 0.22);
      R(g, G[1], X - 6, 55 + b, 13, 2); R(g, G[2], X - 6, 55 + b, 13, 1); R(g, G[2], X + 1, 54 + b, 3, 4); });
    // hełm z wydłużoną zasłoną
    const hx = X + 1, hy = 23 + b;
    layer(g, g => { taper(g, S, hx - 1, 31 + b, 3.4, X, 34 + b, 5); orb(g, S, hx, hy, 7.6, 9); poly(g, S, [[hx + 1, hy - 3], [hx + 7, hy - 2], [hx + 11, hy + 3], [hx + 6, hy + 9], [hx + 1, hy + 9]], 0.66); line(g, S[5], hx + 1, hy - 8, hx + 1, hy - 3); line(g, S[5], hx + 1, hy - 3, hx + 7, hy - 3); line(g, S[4], hx + 8, hy - 1, hx + 11, hy + 3); R(g, "#04070f", hx, hy - 1, 9, 3); eye(hx + 1.5, hy - 0.5, 2, 2, T); eye(hx + 5.5, hy - 0.5, 2, 2, T); [2, 4, 6].forEach(k => R(g, S[1], hx + k, hy + 5, 1, 2)); R(g, T, hx + 3, hy + 2, 1, 3); R(g, "#ffffff", hx + 3, hy + 5 + time0(a) % 3); });
    // pióropusz opada za plecy
    layer(g, g => { for (let k = 0; k < 32; k++) { const t = k / 31, x = hx + 2 - k * (p ? 0.95 : 0.62), y = hy - 14 + t * t * (p ? 9 : 27) + Math.sin(a + k * 0.25) * 1.6 * t, h = 1 + 5.5 * Math.sin(Math.min(1, t * 1.05 + 0.18) * Math.PI) * (1 - t * 0.2); for (let i = 0; i < h; i++) pxl(g, toneOf(C, 1 - i / h * 0.55 - (k % 5 === 0 ? 0.25 : 0), k, i), Math.round(x), Math.round(y + i)); } });
    // bliższa ręka, tarcza na wierzchu
    const tx = p ? X - 7 : 56, ty = 53 + b;
    layer(g, g => { taper(g, S, X - 6, 39 + b, 3.4, X - 5, 48 + b, 2.8); taper(g, S, X - 5, 48 + b, 2.8, tx - 2, ty - 2, 2.4); });
    layer(g, g => { for (let y = -11; y < 14; y++) { const w = y < 2 ? 7 : 7 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 2) / 12, 2))); for (let x = -Math.round(w); x <= w; x++) { const e = Math.abs(x) > w - 1 || y < -10 || y > 12; pxl(g, e ? S[y < 0 ? 5 : 4] : toneOf(C, 0.6 - y * 0.024 + (x < 0 ? 0.08 : -0.08), x, y), tx + x, ty + y); } } [[0, -5], [-3, 2], [3, 2]].forEach(([x, y]) => { R(g, T, tx + x, ty + y - 1, 1, 1); R(g, T, tx + x - 1, ty + y, 3, 3); R(g, "#ffffff", tx + x - 1, ty + y + 1); }); });
    layer(g, g => { orb(g, S, X - 6, 36 + b, 5.6, 4.6); R(g, S[1], X - 10, 38 + b, 9, 1); });
  },
  "Szronogrom"(g, a, p) {                            // lodowy żubr w pancerzu z płyt, z lasem kryształów na karku
    const b = Math.round(Math.sin(a)), s = p ? 0 : Math.sin(a) * 4, S = ["#0d1a2e", "#1a3150", "#2b5078", "#4a7ca6", "#7fb4d4", "#c2ecf8"], I = ["#1f4a78", "#3a7cad", "#6cb6dc", "#aee6f7", "#f2feff"], hx = p ? 84 : 82, hy = (p ? 60 : 51) + b;
    const plate = (ox, oy, z) => (x, y, L) => { const [e, id] = cells(x - ox, (y - oy) * 1.25, z); return e < 1 ? S[1] : e < 2.2 && L > 0.4 ? L + 0.16 : L + (id - 0.5) * 0.18; };
    const leg = (x, y, o, far) => layer(g, g => { const t = (X, Y, L) => L - (far ? 0.2 : 0); taper(g, S, x, y, 8, x - 1 + o * 0.5, 69, 5.5, t); taper(g, S, x - 1 + o * 0.5, 69, 5.5, x + o, 78, 5.5, t); orb(g, S, x + o + 1, 79, 7.5, 3.6, t); [-4, 0, 4].forEach(k => { R(g, far ? I[1] : I[3], x + o + k + 1, 79, 2, 3); R(g, far ? I[2] : I[4], x + o + k + 1, 79, 1, 1); }); for (let k = -2; k < 3; k++) line(g, far ? S[2] : S[4], x + k * 2.6, y + 6, x + k * 2.6 + 0.5, y + 10 + (k + 2) * 3 % 4); });
    leg(33, 60, -s, 1); leg(70, 60, s, 1);
    [[14, 52, 15, 7, -0.55], [70, 36, 15, 7, 0.35], [24, 42, 22, 9, -0.4], [63, 32, 24, 9, 0.2], [36, 38, 27, 10, -0.24], [48, 33, 36, 12, -0.06]].forEach(([x, y, h, w, l], i) => layer(g, g => gem(g, I, x, y + b, h + p * 3, w, l), i < 2 ? 0.2 : 0));
    layer(g, g => { taper(g, S, 11, 53 + b, 3, 4, 62 + b + Math.sin(a) * 2, 1.6); gem(g, I, 4, 66 + b, 8, 6, -0.4); });
    layer(g, g => { orb(g, S, 27, 54 + b, 19, 15, plate(27, 54 + b, 11)); orb(g, S, 57, 48 + b, 23, 20, plate(57, 48 + b, 12)); orb(g, S, 43, 56 + b, 24, 13, plate(27, 54 + b, 11));
    for (let k = 0; k < 13; k++) { const x = 18 + k * 4, h = 4 + k * 7 % 6; for (let i = 0; i < h; i++) R(g, I[i < 2 ? 1 : i < h - 2 ? 3 : 4], x - (i < h / 2 ? 1 : 0), 65 + b + i + (k > 3 && k < 10 ? 2 : 0), i < h / 2 ? 3 : 1, 1); } });
    leg(24, 58, s, 0); leg(61, 60, -s, 0);
    // szyja z grzywą, głowa, rogi
    layer(g, g => { taper(g, S, 68, 48 + b, 13, hx - 3, hy, 9, plate(68, 48, 9)); for (let k = 0; k < 9; k++) { const x = 66 + k * 2, l = 9 + k * 5 % 7; line(g, S[2 + k % 3], x, 58 + b + k * 0.4, x - 2 + Math.sin(a + k), 58 + b + l, 2); } });
    const horn = (o, P) => layer(g, g => { taper(g, P, hx - 4 + o, hy - 7, 4, hx - 8 + o, hy - 18, 3.4); taper(g, P, hx - 8 + o, hy - 18, 3.4, hx + 4 + o, hy - 25, 2.4); taper(g, P, hx + 4 + o, hy - 25, 2.4, hx + 16 + o, hy - 22, 0.8); });
    horn(7, I.slice(0, 3)); const j = p ? 4 : 1;
    layer(g, g => { taper(g, S, hx + 2, hy + 8 + j, 4, hx + 13, hy + 8 + j, 3); if (p) R(g, "#050b16", hx + 3, hy + 6, 13, 5); orb(g, S, hx, hy, 11, 10, plate(hx, hy, 9)); taper(g, S, hx + 5, hy + 1, 7, hx + 15, hy + 3, 5); taper(g, S, hx - 4, hy - 5, 3, hx + 11, hy - 3, 2.2, (x, y, L) => L + 0.2);
    R(g, "#04101e", hx + 4, hy - 1, 8, 4); eye(hx + 5, hy, 6, 2, "#4fd8ff"); eye(hx + 7, hy, 3, 1, "#ffffff"); R(g, "#04101e", hx + 17, hy + 1, 2, 2); [[4, 5], [9, 4], [14, 5]].forEach(([x, h]) => { R(g, I[4], hx + x, hy + 7, 2, h - 2); R(g, I[3], hx + x, hy + 5 + h, 1, 1); }); [7, 12].forEach(x => R(g, I[4], hx + x, hy + 5 + j, 1, 3));
    for (let k = 0; k < 5; k++) line(g, I[2 + k % 3], hx + 1 + k * 2.4, hy + 11 + j, hx + 1 + k * 2.4, hy + 14 + j + k * 3 % 4); }); horn(0, I);
  },
  "Nićmora"(g, a, p) {                               // pajęcza królowa: smukłe nogi, gładki odwłok, porcelanowa maska
    const b = Math.round(Math.sin(a)), S = ["#0e0716", "#1f102e", "#3a1f52", "#5c3380", "#8a56ad", "#c096dc"], W = ["#7f759c", "#b9b2cf", "#e6e1f2", "#ffffff"], G = ["#8a6420", "#d9aa3c", "#fff0a0"];
    // noga: biodro, wysokie kolano, stopa szpilka
    const leg = (g, x0, y0, kx, ky, fx, fy) => { const mx = kx + (fx - kx) * 0.45, my = ky + (fy - ky) * 0.42; taper(g, S, x0, y0, 2.4, kx, ky, 1.7); taper(g, S, kx, ky, 2, mx, my, 1.4); taper(g, S, mx, my, 1.4, fx, fy, 0.5); orb(g, S, kx, ky, 2.2, 2.2); R(g, G[1], mx - 1, my, 3, 1); };
    const N = [[-38, 26, -52], [-24, 17, -34], [20, 18, 27], [30, 27, 45]], at = (i, far) => { const [k, ky, f] = N[i], o = far ? (k < 0 ? 10 : -8) : 0, w = p ? 0 : Math.sin(a + i * 1.7 + (far ? 2.4 : 0)) * 2.5; return [54 + (k < 0 ? -2 : 3), 54 + b, 54 + k + o + w * 0.5, ky + (far ? -4 : 0) + b, 54 + f + o + w, 82 - Math.max(0, w)]; };
    for (let i = 0; i < 4; i++) layer(g, g => p && i === 3 ? leg(g, 58, 52 + b, 85, 20, 98, -9 + b * 2) : leg(g, ...at(i, 1)), 0.42);
    layer(g, g => leg(g, ...at(0, 0))); layer(g, g => leg(g, ...at(1, 0)));
    // odwłok
    layer(g, g => { orb(g, S, 29, 47 + b, 21, 17, (x, y, L, nx, ny) => { const r = Math.hypot(nx + 0.35, ny + 0.45); return L * 0.92 + (Math.hypot(nx + 0.25, (ny + 0.6) * 1.8) < 0.26 ? 0.3 : 0) - (Math.sin(r * 15) > 0.86 ? 0.12 : 0); });
      line(g, G[0], 11, 52 + b, 24, 58 + b); line(g, G[1], 24, 58 + b, 46, 55 + b); line(g, G[0], 20, 45 + b, 31, 40 + b); line(g, G[1], 31, 40 + b, 41, 46 + b);
      [[20, 46, 3.4], [32, 41, 3], [27, 55, 3.8], [41, 48, 2.6]].forEach(([x, y, r]) => { orb(g, G, x, y + b, r, r); orb(g, ["#6e1028", "#b3203c", "#ff5d7e"], x, y + b, r - 1.5, r - 1.5); }); });
    layer(g, g => { taper(g, S, 45, 53 + b, 5, 54, 54 + b, 8); orb(g, S, 57, 54 + b, 9.5, 8.5); });
    layer(g, g => leg(g, ...at(2, 0))); layer(g, g => p ? leg(g, 60, 54 + b, 90, 34, 109, 6 + b * 2) : leg(g, ...at(3, 0)));
    // włosy za maską
    const hx = 66, hy = 41 + b;
    layer(g, g => { for (let k = 0; k < 11; k++) { const x0 = hx - 1 - k * 0.55, m = Math.sin(a + k * 0.5) * 1.6; line(g, W[(k * 2) % 3], x0, hy - 8 + k * 0.5, hx - 8 - k * 0.8, hy + 5, 1.6); line(g, W[(k * 2) % 3], hx - 8 - k * 0.8, hy + 5, hx - 9 - k * 1.1 + m, hy + 15 + k * 5 % 6); } });
    layer(g, g => { [-1, 1].forEach(o => { taper(g, S, hx + 1 + o * 3, hy + 10, 1.6, hx + 1 + o * (p ? 5 : 3.5), hy + 14, 1.2); line(g, W[3], hx + 1 + o * (p ? 5 : 3.5), hy + 14, hx + 1 + o * (p ? 3 : 1.5), hy + 18, 1); }); });
    // maska: wydłużony owal, skośne oczodoły, krwawe łzy
    layer(g, g => { for (let y = -11; y < 13; y++) { const w = y < 0 ? 7.4 * Math.pow(1 - Math.pow(y / 11.6, 2), 0.42) : 7.4 * Math.pow(1 - Math.pow(y / 13.5, 2), 0.75); for (let x = -Math.round(w); x <= w; x++) pxl(g, x < -w + 1.5 ? W[1] : toneOf([W[1], W[2], W[3]], 0.95 + x * 0.05 - Math.max(0, y - 3) * 0.05, x, y), hx + 1 + x, hy + y); }
      [[hx - 3, 0], [hx + 4, 1]].forEach(([x, k]) => { R(g, "#1a0d20", x - 1, hy - 2, 4, 4); R(g, "#1a0d20", k ? x + 3 : x - 2, hy - 3, 1, 4); eye(x, hy - 1, 2, 2, "#ff5d8f"); eye(x + 1, hy - 1, 1, 1, "#ffd6e4"); line(g, "#c22a48", x + 1, hy + 3, x + 1, hy + 7 - k); }); R(g, "#b3203c", hx + 1, hy + 8, 3, 1); R(g, W[1], hx + 2, hy + 4, 1, 2); line(g, W[0], hx + 6, hy - 8, hx + 4, hy - 5); });
    // cienka korona
    layer(g, g => { [[-6, -9, -10, -18], [-2, -11, -4, -23], [2, -11, 2, -26], [6, -11, 8, -23], [9, -9, 14, -18]].forEach(([x, y, u, v]) => taper(g, G, hx + x, hy + y, 1.4, hx + u, hy + v, 0.5)); R(g, G[1], hx - 6, hy - 10, 15, 2); R(g, G[2], hx - 6, hy - 10, 15, 1); R(g, "#ff5d8f", hx + 1, hy - 10, 2, 2); });
  },
  "Topielnik"(g, a, p) {                             // widmo topielca: wąski mokry płaszcz, trupia twarz w kapturze, latarnia na kościstej ręce
    const b = Math.round(Math.sin(a) * 2), S = ["#071a26", "#0f2f3f", "#1c5264", "#2f7d88", "#55aaa8", "#9be6da"], K = ["#6f8f88", "#a9c8bc", "#d6ebe0", "#ffffff"], V = ["#1a4034", "#30684a", "#5c9a5c"], T = "#7fffe9";
    // smugi wodorostów zamiast nóg
    layer(g, g => { for (let k = 0; k < 7; k++) { const x0 = 37 + k * 3.6, N = 18 + k * 7 % 8; for (let i = 0; i < N; i++) { const x = x0 + Math.sin(i * 0.25 + a + k) * i * 0.2 - i * 0.1, w = Math.max(1, Math.round(4 * (1 - i / N))); R(g, k % 3 === 1 ? V[1] : S[1 + k % 2], x, 57 + i + b, w, 1); if (i % 6 === 3) R(g, V[2], x - 1, 57 + i + b, 2, 1); } } }, 0.1);
    // ręka z łańcuchem (dalsza, za płaszczem)
    layer(g, g => { chain(g, 27, 53 + b, 23 + Math.sin(a) * 3, 73 + b, 0, "#9aa4b5", "#5c6676"); taper(g, K, 32, 46 + b, 1.4, 27, 53 + b, 1.2); [0, 2, 4].forEach(k => line(g, K[1], 25 + k, 54 + b, 24 + k, 57 + b)); taper(g, S, 41, 36 + b, 4, 33, 47 + b, 3.6); for (let k = 0; k < 3; k++) line(g, S[2], 30 + k * 2, 49 + b, 30 + k * 2, 53 + b + k % 2 * 2); }, 0.12);
    // płaszcz
    layer(g, g => { robe(g, S, 30 + b, 73 + b, q => 48 - q * 2 + Math.sin(q * 4 + a) * 1.4 * q, q => 7 + Math.pow(q, 0.8) * 9.5, 7, a * 0.3, 19, (x, y, L, n, q) => L - (q > 0.8 ? 0.08 : 0)); for (let k = 0; k < 4; k++) line(g, K[k > 2 ? 0 : 1], 45, 41 + k * 5 + b, 53, 42 + k * 5 + b); R(g, S[0], 49, 39 + b, 1, 20); line(g, V[2], 41, 40 + b, 47, 56 + b); line(g, V[1], 47, 56 + b, 45, 64 + b); R(g, V[2], 42, 46 + b, 2, 1); R(g, V[2], 46, 52 + b, 2, 1); });
    // ręka z latarnią: rękaw, kość, dłoń
    const hx = p ? 80 : 72, hy = p ? 25 : 43 + b, ex = 62, ey = p ? 35 + b : 42 + b, lx = hx + Math.round(Math.sin(a) * 1.4), ly = hy + 6;
    layer(g, g => { line(g, "#a67c3a", hx, hy + 1, lx, ly); poly(g, ["#5a3f1d", "#a67c3a", "#e2bb68"], [[lx - 4, ly + 3], [lx, ly - 1], [lx + 4, ly + 3]], 0.6); R(g, "#1f8f86", lx - 4, ly + 4, 9, 11); orb(g, ["#3fc4b4", "#7ff0dc", "#baffec", "#ffffff"], lx, ly + 9, 3.6, 5, (x, y, L, nx, ny) => 1.1 - (nx * nx + ny * ny) * 0.8); [-5, 5].forEach(x => R(g, "#8a6a3c", lx + x, ly + 4, 1, 11)); R(g, "#e2bb68", lx - 5, ly + 3, 11, 1); R(g, "#8a6a3c", lx - 5, ly + 15, 11, 2); R(g, "#e2bb68", lx - 5, ly + 15, 11, 1); });
    layer(g, g => { taper(g, K, ex, ey, 1.5, hx - 2, hy, 1.2); [0, 1, 2].forEach(k => R(g, K[2], hx - 2 + k * 2, hy - 1, 1, 3)); R(g, K[2], hx - 2, hy - 1, 5, 1); });
    layer(g, g => { taper(g, S, 53, 36 + b, 4.2, ex + 1, ey, 3.8); for (let k = 0; k < 4; k++) line(g, S[1 + k % 3], ex - 3 + k * 2, ey + 2, ex - 3 + k * 2 + Math.sin(a + k) * 0.8, ey + 7 + k * 3 % 4); });
    // kaptur z cieniem i twarz
    layer(g, g => { robe(g, S, 31 + b, 40 + b, () => 48, q => 8 + q * 4.5, 5, 1, 4); });
    layer(g, g => { orb(g, S, 48, 21 + b, 11, 12.5, (x, y, L, nx, ny) => L + (nx < -0.2 && Math.sin(nx * 7 + ny * 4) > 0.75 ? -0.14 : 0)); orb(g, ["#02070d"], 52, 23 + b, 7, 9); });
    const fy = 23 + b; for (let y = -7; y < 9; y++) { const w = y < 1 ? 4.8 * Math.sqrt(1 - Math.pow(y / 8, 2)) : 4.8 - y * 0.32; for (let x = -Math.round(w); x <= w; x++) pxl(g, toneOf(K, 0.78 + x * 0.04 - Math.max(0, y) * 0.05 - (x < -w + 1.5 ? 0.3 : 0), x, y), 53 + x, fy + y); }
    [50, 55].forEach(x => { R(g, "#04090f", x, fy - 3, 3, 4); eye(x + 0.5, fy - 2, 2, 2, T); }); R(g, "#04090f", 53, fy + 2, 1, 1); R(g, "#04090f", 52, fy + 4, 3, p ? 5 : 2); R(g, K[0], 51, fy + 4, 1, 1);
    for (let k = 0; k < 4; k++) line(g, V[1 + k % 2], 43 + k * 3, 10 + b + k % 2, 42 + k * 3 + Math.sin(a + k) * 0.8, 15 + b + k * 5 % 5);
  },
  "Popiołomir"(g, a, p) {                            // spalony władca: skrzydła z popiołu, zbroja z żarem w pęknięciach, dwustronny topór
    const b = Math.round(Math.sin(a)), s = p ? 5 : Math.round(Math.sin(a) * 3), S = ["#0c0a0f", "#1c191f", "#332e37", "#50495a", "#7a7182", "#b0a6b2"], F = ["#7d1a14", "#c8401c", "#ff7a2c", "#ffb454", "#fff0b8"];
    const burnt = (ox, oy, z = 8) => (x, y, L) => { const [e, id] = cells(x - ox, y - oy, z); return e < 1 && id > 0.3 ? F[e < 0.5 ? 3 : 1] : L + (id - 0.5) * 0.14; };
    // skrzydła: pióra z popiołu, końce się żarzą
    [1, -1].forEach(o => layer(g, g => { for (let k = 7; k >= 0; k--) { const an = (p ? -1.3 : -0.95) + k * (p ? 0.25 : 0.22) + Math.sin(a) * 0.05, len = 47 - k * 3.2 - (k === 0 ? 4 : 0), x0 = 48 + o * (9 + k * 0.4), y0 = 35 + k * 1.6 + b; taper(g, [S[0], S[1], S[2], S[2], S[3], S[4]], x0, y0, 5.6, x0 + o * Math.cos(an) * (len + 4), y0 + Math.sin(an) * (len + 4), 0.6, (x, y, L, nx, ny, t) => { const e = t + (hsh(x, y - b) - 0.5) * 0.2; return e > 0.99 ? F[3] : e > 0.92 ? F[2] : e > 0.84 ? F[1] : e > 0.78 ? F[0] : ny > 0.55 ? S[0] : Math.abs(ny) < 0.14 ? L + 0.2 : L - 0.04; }); }
      const wx = 48 + o * 24, wy = (p ? 12 : 20) + b; taper(g, S, 48 + o * 8, 36 + b, 4, wx, wy, 3, burnt(48, 36, 7)); poly(g, S, [[wx - 2, wy], [wx + o * 2, wy - 9], [wx + 2, wy]], 0.85); }, 0.3));
    // nogi i płaszcz
    const leg = (x, fx, d) => layer(g, g => { const t = null; taper(g, S, x, 60 + b, 5.5, fx, 70, 4.5, t); taper(g, S, fx, 70, 4.5, fx, 78, 4.5, burnt(fx, 70, 7)); orb(g, S, fx + 1, 69, 5, 4); poly(g, S, [[fx - 6, 82], [fx - 5, 77], [fx + 4, 77], [fx + 9, 81], [fx + 9, 82]], 0.5); }, d);
    leg(43, 40 - s, 0.25); leg(53, 55 + s, 0); layer(g, g => robe(g, ["#0c0a0f", "#231417", "#43201d", "#6e2c22"], 53 + b, 74 + b, () => 47, q => 9 + q * 3, 6, a * 0.4, 11, (x, y, L, n, q) => q > 0.6 && hsh(x, y - b) > 0.93 ? F[2] : L));
    // tors
    layer(g, g => { orb(g, S, 48, 43 + b, 14, 13, burnt(48, b, 8)); orb(g, F, 48, 43 + b, 4, 5, (x, y, L, nx, ny) => 1 - (nx * nx + ny * ny) * 0.6); [[-3, -6], [3, -6], [-4, 6], [4, 6]].forEach(([x, y]) => line(g, F[2], 48 + x * 0.6, 43 + b + y * 0.6, 48 + x * 2, 43 + b + y * 1.5)); taper(g, S, 38, 54 + b, 2.4, 58, 54 + b, 2.4); orb(g, F, 48, 54 + b, 3, 2.6); });
    // głowa: rogaty hełm z płonącą koroną
    const hx = 49, hy = 23 + b; layer(g, g => { for (let k = -4; k <= 4; k++) { const h = 9 - Math.abs(k) + Math.sin(a * 2 + k * 2.1) * 3; for (let i = 0; i < h; i++) R(g, F[clamp(Math.round(3.6 - i / h * 3.4), 0, 4)], hx + k * 1.8 - i * 0.2, hy - 9 - i, 2, 1); } });
    layer(g, g => { orb(g, S, hx, hy, 9.5, 10.5); [-1, 1].forEach(o => { taper(g, S, hx + o * 7, hy - 5, 3.2, hx + o * 16, hy - 9, 2.8); taper(g, S, hx + o * 16, hy - 9, 2.8, hx + o * 19, hy - 22, 1); R(g, F[2], hx + o * 19, hy - 23, 1, 2); }); poly(g, S, [[hx - 8, hy - 6], [hx + 9, hy - 6], [hx + 9, hy - 3], [hx + 1, hy], [hx - 8, hy - 3]], 0.8);
    R(g, "#050306", hx - 6, hy - 2, 15, 5); [[hx - 4, 0], [hx + 4, 1]].forEach(([x]) => { R(g, F[1], x - 1, hy - 1, 5, 3); eye(x, hy - 1, 3, 2, F[3]); eye(x + 1, hy, 1, 1, F[4]); }); poly(g, S, [[hx - 5, hy + 3], [hx + 8, hy + 3], [hx + 6, hy + 12], [hx, hy + 12]], 0.6); for (let k = 0; k < 5; k++) R(g, k % 2 ? F[2] : "#050306", hx - 2 + k * 2, hy + 5, 1, 5); });
    // topór w ręce: kształt liczony w obróconym układzie, więc zawsze ostry. Kolejność: topór, ręka z dłonią, naramienniki
    const ax = p ? 78 : 84, ay = p ? 24 : 50 + b, an = p ? -1.15 : -1.5708, c = Math.cos(an), d = Math.sin(an), up = p ? 24 : 30, ex = p ? 76 : 73, ey = p ? 38 : 50 + b;
    layer(g, g => { taper(g, S, 32, 41 + b, 5, 28, 53 + b, 4); orb(g, S, 28, 58 + b, 4.5, 4.5); });
    layer(g, g => { for (let y = -20; y < 84; y++) for (let x = 40; x < 112; x++) { const u = (x - ax) * c + (y - ay) * d, v = -(x - ax) * d + (y - ay) * c, k = u - up, r = Math.hypot(k, v), w = Math.abs(v); if (w < 13.5 && w > 1 && Math.abs(k) < 3 + w * 0.72 && r < 14.5) pxl(g, r > 13 || w > 12.2 ? F[4] : r > 11.5 ? F[2] : toneOf(S, 0.6 - k * d * 0.03 + (w < 4 ? -0.25 : 0), x, y), x, y); else if (w <= 1.5 && u > (p ? -16 : -32) && u < up + 13) pxl(g, u > up + 7 ? S[5] : v < 0 ? "#80593a" : "#4a3120", x, y); } });
    layer(g, g => { taper(g, S, 65, 40 + b, 5, ex, ey, 4.4); taper(g, S, ex, ey, 4.4, ax - 1, ay, 3.6); orb(g, S, ax, ay, 4.2, 4); [-2, 0, 2].forEach(k => R(g, S[1], ax + 1, ay + k, 3, 1)); });
    [[-1, 33], [1, 64]].forEach(([o, x]) => layer(g, g => { [[-4, 7], [1, 9], [5, 6]].forEach(([q, h]) => poly(g, S, [[x + q - 2, 32 + b], [x + q + o * 2, 30 - h + b], [x + q + 2, 32 + b]], 0.75)); orb(g, S, x, 36 + b, 8.5, 7, burnt(x, 36 + b, 10)); }));
  },
  "Wszebór Pusty"(g, a, p) {                         // pierwszy król: pusta zbroja, pęknięta korona, wielki miecz
    const b = Math.round(Math.sin(a) * 1.5), S = ["#0c0913", "#231a33", "#443261", "#7d62a6"], G = ["#8d6a2a", "#e0b04a", "#fff0b0"];
    for (let y = 0; y < 52; y++) { const q = y / 51, w = 7 + q * 13, sh = Math.sin(y * 0.15 + a) * q * 2 - q * 4; for (let x = -w; x < w; x++) { if (y > 38 && (x * 5 + 90 | 0) % 8 < (y - 38) * 0.6) continue; R(g, S[x < -w * 0.5 ? 0 : x < w * 0.1 ? 1 : x < w * 0.7 ? 2 : 3], 47 + x + sh, 30 + y + b); } } for (let k = 0; k < 5; k++) line(g, S[0], 44 + k * 2, 44 + b, 34 + k * 6, 76 + b);
    R(g, G[0], 38, 46 + b, 19, 3); R(g, G[1], 38, 46 + b, 19, 1); R(g, G[2], 46, 45 + b, 4, 5); blob(g, "#050308", 49, 58 + b, 4, 8); blob(g, "#c9a2ff", 49, 58 + b, 1.5 + Math.sin(a) * 0.6, 4);
    blob(g, S[1], 36, 34 + b, 7, 6); blob(g, G[0], 36, 31 + b, 6, 2.5); blob(g, S[2], 58, 34 + b, 7, 6); blob(g, G[1], 58, 31 + b, 6, 2.5);
    blob(g, S[1], 48, 20 + b, 9.5, 11); blob(g, S[2], 47, 16 + b, 8, 7); blob(g, "#030206", 51, 22 + b, 7, 8); eye(49, 19 + b, 2, 5, "#e6d4ff"); eye(54, 19 + b, 2, 5, "#e6d4ff"); R(g, "#c9a2ff", 49, 24 + b, 1, 4); R(g, "#c9a2ff", 55, 24 + b, 1, 3);
    for (let k = 0; k < 12; k++) R(g, k % 3 ? "#b9b2cf" : "#e9e4f4", 47 + k * 0.7, 29 + b, 1, 5 + Math.sin(k * 1.2) * 3 + (k % 4));
    R(g, G[0], 38, 9 + b, 21, 4); R(g, G[1], 38, 9 + b, 21, 2); [[38, 9], [43, 6], [48, 13], [53, 4], [57, 10]].forEach(([x, h]) => { for (let i = 0; i < h; i++) R(g, i > h - 3 ? G[2] : G[1], x + (i > h * 0.6 ? 0 : 0), 8 + b - i, Math.max(1, 3 - i * 0.2) | 0, 1); }); R(g, "#c9a2ff", 47, 10 + b, 3, 2); line(g, S[0], 52, 4 + b, 54, 12 + b);
    const hx = p ? 66 : 64, hy = p ? 30 : 52 + b; line(g, S[2], 59, 37 + b, hx, hy, 4); if (p) { line(g, "#07050c", 64, 32, 46, -2, 6); line(g, "#b9a2e6", 65, 32, 48, -2, 3); line(g, "#fff", 65, 30, 48, -2); } else { line(g, "#07050c", 64, 50 + b, 88, 80, 6); line(g, "#b9a2e6", 66, 50 + b, 89, 79, 3); line(g, "#fff", 67, 50 + b, 89, 78); } line(g, G[1], hx - 4, hy + (p ? 2 : -3), hx + 5, hy + (p ? -2 : 4), 2);
  },
  "Błyskomór"(g, a, p) {                             // świecący grzyb dusz (projekt Pawła): z plamek na kapeluszu bucha energia dusz, wielkie czerwone oczy
    const b = Math.round(Math.sin(a) * 1.2), D = (x, y) => (BAYER[(x & 3) + (y & 3) * 4] / 16 - 0.5) * 0.18;
    const S = ["#17122a", "#272042", "#3b3360", "#544a80", "#7168a0", "#958cbe"], C = ["#0e0820", "#1a1038", "#291a52", "#3c2876", "#56389c", "#7654c4", "#9d80e6"];
    // trzon: pękata bulwa z włóknami, lekko kołysze się w chodzie
    const sw = p ? 0 : Math.sin(a) * 0.8;
    for (let y = 57; y < 83; y++) { const t = (y - 57) / 25, hw = 11 + t * 7 + Math.sin(t * Math.PI) * 2 - (y > 77 ? Math.pow(y - 77, 1.7) : 0), ox = sw * t;
      for (let x = Math.round(-hw); x < hw; x++) { const n = x / hw, L = 0.62 - n * 0.42 - (1 - Math.min(1, t * 3)) * 0.35 + D(x, y); let c = S[clamp(Math.round(L * 5), 0, 5)]; if ((x + 40) % 6 === 0 && t > 0.35 && y % 9 < 5) c = S[clamp(Math.round(L * 5) - 1, 0, 5)]; R(g, c, 48 + x + ox, y); } }
    [[-14, 1], [-7, 2], [6, 2], [13, 1]].forEach(([x, h]) => { R(g, S[1], 48 + x, 81, 3, h); R(g, S[2], 48 + x, 81, 1, h); });                                    // korzonki
    // ciemny pas-maska z gniewnymi oczami (patrzy w prawo)
    for (let x = -13; x < 13; x++) { const yb = 66 - Math.round(Math.abs(x + 1) * 0.12); R(g, "#0a0614", 48 + x, 58, 1, yb - 58); R(g, "#1a1230", 48 + x, yb, 1, 1); }
    [[37, 0], [51, 1]].forEach(([x0, k]) => { const yy = 59 - (p ? 1 : 0);                                                                   // gniewne, skośne oczy: wewnętrzne kąciki opadają
      R(g, "#4a0816", x0 - 1, yy - 1, 11, 8);
      for (let i = 0; i < 9; i++) { const top = yy + Math.round((k ? 8 - i : i) * (p ? 0.42 : 0.3)), bot = yy + 6 - (i === 0 || i === 8 ? 1 : 0);
        for (let y = top; y < bot; y++) { const edge = y === top || y === bot - 1 || i === 0 || i === 8, core = y > top + 1 && y < bot - 1 && i > 1 && i < 7; R(g, edge ? "#b0102a" : core ? (p ? "#ffe0e4" : "#ff9aa6") : "#ff3048", x0 + i, y, 1, 1); } }
      eye(x0 + (k ? 3 : 4), yy + 3, 2, 2, "#ffffff"); line(g, "#0a0614", x0 - 1, yy - 1 + (k ? 4 : 0), x0 + 9, yy - 1 + (k ? 0 : 4), 2); });        // brwi
    if (p) { blob(g, "#0a0614", 50, 71, 6, 2.8); for (let x = 45; x < 56; x += 2) { R(g, "#e8e0ff", x, 69, 1, 2); R(g, "#e8e0ff", x + 1, 72, 1, 1); } R(g, "#5a0a1e", 47, 71, 6, 1); }
    // falbana pod kapeluszem
    for (let x = -15; x <= 15; x++) { const h = 2 + Math.round((Math.sin(x * 1.3 + a) + 1) * 0.8); R(g, S[4], 48 + x, 56, 1, h); R(g, S[2], 48 + x, 56 + h, 1, 1); }
    // blaszki: ciemny spód z promieniście świecącymi liniami
    for (let y = 0; y < 5; y++) { const hw = Math.round(34 - y * y * 1.1); R(g, y < 1 ? "#c9b4ff" : C[0], 48 - hw, 53 + y, hw * 2, 1); }
    for (let k = -8; k <= 8; k++) { line(g, C[3], 48 + k * 3.9, 54, 48 + k * 1.6, 57, 1); if (k % 2 === 0) R(g, "#8f74e0", 48 + k * 3.9, 54, 1, 1); }
    // kapelusz: kopuła z dociemnionym brzegiem, rozświetlonym lewym bokiem i połyskiem
    const top = 19 - p * 2, base = 53;
    for (let y = top; y < base; y++) { const t = (base - y) / (base - top), hw = Math.round((36 + p) * Math.sqrt(Math.max(0, 1 - Math.pow(t, 2.4))));
      for (let x = -hw; x < hw; x++) { const n = x / Math.max(1, hw), L = 0.22 + t * 0.55 - n * 0.32 + (1 - Math.abs(n)) * 0.12 - (t < 0.12 ? 0.2 : 0) + D(x, y); let c = C[clamp(Math.round(L * 6), 0, 6)];
        if (x < -hw + 2 && t > 0.1) c = C[5]; else if (x > hw - 3) c = C[0];
        const sp = Math.hypot((n + 0.38) * 1.4, (t - 0.8) * 3.2); if (sp > 0.62 && sp < 0.78 && n < 0) c = "#b9a0ff"; R(g, c, 48 + x, y + b, 1, 1); } }
    [[30, 33], [64, 28], [40, 24], [70, 40], [55, 22], [22, 44]].forEach(([x, y], i) => R(g, i % 2 ? "#dfd4ff" : "#ffffff", x, y + b, 1, 1));            // gwiazdki pustki
    // plamki dusz: kratery świecące od środka, z nich bucha energia
    const SP = [[22, 45, 4.5, -1.1], [33, 34, 4, -0.7], [48, 28, 4, 0], [63, 33, 4, 0.7], [74, 44, 4.5, 1.1], [39, 46, 3.2, -0.3], [57, 45, 3.6, 0.35], [48, 39, 2.8, 0]];
    SP.forEach(([x, y, rx, o], k) => { const yy = y + b, ry = rx * 0.68;
      if (k < 6) { const L = 13 + (k * 7) % 10 + p * 6, ph = a + k * 1.9;
        for (let i = 0; i < L; i++) { const q = i / L, wx = x + o * i * 0.5 + Math.sin(q * 5 + ph) * 2.4 * q, wy = yy - ry - i, w = Math.max(1, Math.round(5 * Math.pow(1 - q, 0.7) * (0.5 + 0.5 * Math.sin(Math.min(1, q * 3) * Math.PI / 2))));
          R(g, "#2f8f86", wx - w / 2, wy, w, 1); if (w >= 3) R(g, "#7fe6cf", wx - w / 2 + 1, wy, w - 2, 1); if (w >= 2 && q < 0.7) R(g, q < 0.35 ? "#ffffff" : "#d8fff4", Math.round(wx - 0.5), wy, 1, 1); }
        const tx = x + o * L * 0.5 + Math.sin(5 + ph) * 2.4, ty = yy - ry - L; blob(g, "#7fe6cf", tx, ty - 3 - (k + Math.round(a * 2)) % 3, 1.4, 1.6); if (k % 2) R(g, "#d8fff4", tx + o * 2, ty - 8, 1, 1); }
      blob(g, C[4], x, yy, rx + 1.4, ry + 1); blob(g, "#06030e", x, yy, rx + 0.4, ry + 0.4); blob(g, "#1d6b74", x, yy, rx - 0.4, ry - 0.3); blob(g, "#37a89f", x, yy + 0.3, rx - 1.3, ry - 0.9); blob(g, "#7fe6cf", x, yy + 0.4, Math.max(0.8, rx - 2.3), Math.max(0.6, ry - 1.6)); R(g, "#ffffff", x - 1, yy - 1, 1, 1); });
  }
};
const bossCache = {};
function bossSprites(n) {
  if (bossCache[n]) return bossCache[n];
  const eyes = [], f = [0, 1, 2, 3, 4, 5].map(i => { const c = mkC(128, 104), q = c.getContext("2d"); q.translate(16, 20); EYES = eyes[i] = []; BOSS_ART[n](q, i / 4 * Math.PI * 2, i > 3 ? 1 : 0); return finish(c, 22); });
  return bossCache[n] = { f, w: f.map(white), eyes };
}
