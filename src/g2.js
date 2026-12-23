
// ---------- 4. TŁO I TEREN ----------
const BGW = 960, bgCache = {};
// Skała z fasetami: każdy "kamień" (komórka) ma jaśniejszy lewy-górny bok. Zawija się co BGW pikseli.
function rockShade(seed, cw, ch) {
  const r = rng(seed), nx = BGW / cw, ny = Math.ceil(H / ch) + 2, px = [], py = [], tone = [];
  for (let i = 0; i < nx * ny; i++) { px.push(r()); py.push(r()); tone.push(r()); }
  return (x, y) => {
    const gx = Math.floor(x / cw), gy = Math.floor(y / ch); let b = 1e9, b2 = 1e9, s = 0, t = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const cx = gx + i, cy = gy + j, k = ((cx + nx) % nx) + Math.max(0, cy + 1) % ny * nx, dx = x - (cx + px[k]) * cw, dy = y - (cy + py[k]) * ch, d = Math.hypot(dx / cw, dy / ch);
      if (d < b) { b2 = b; b = d; s = -(dx / cw) * 0.6 - dy / ch; t = tone[k]; } else if (d < b2) b2 = d;
    }
    return b2 - b < 0.07 ? -0.9 : s * 0.9 + (t - 0.5) * 0.7;
  };
}
const hexRGB = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function mix(a, b, t) { const A = hexRGB(a), B = hexRGB(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join(""); }
// szum zawijający się co BGW: z niego powstaje rzeźba skały
function noise2(seed) {
  const r = rng(seed), T = new Float32Array(65536); for (let i = 0; i < 65536; i++) T[i] = r();
  return (x, y, cx, cy) => { const nx = Math.round(BGW / cx), fx = x / cx, fy = y / cy + 64, ix = Math.floor(fx), iy = Math.floor(fy), u = fx - ix, v = fy - iy, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), q = (i, j) => T[(((i % nx) + nx) % nx) + ((j & 255) << 8)]; const p = q(ix, iy), s = q(ix + 1, iy), t = q(ix, iy + 1), w = q(ix + 1, iy + 1); return p + (s - p) * a + (t - p) * b + (p - s - t + w) * a * b; };
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function bgLayer(theme, n) {                        // warstwy groty: 0 najdalej ... 3 najbliżej
  const T = THEMES[theme], c = mkC(BGW, H), g = c.getContext("2d"), r = rng(n * 31 + theme.length * 7 + 2), N = noise2(n * 17 + theme.length), Z = [36, 46, 60, 80][n];
  const base = hexRGB([mix(T.far, T.sky[2], 0.12), T.far, T.mid, T.near][n]), hz = T.haze.split(",").map(Number);
  const pil = Array.from({ length: [3, 3, 2, 1][n] }, (v, i, a) => [(i + 0.25 + r() * 0.5) * BGW / [3, 3, 2, 1][n], [13, 16, 20, 15][n] * (0.7 + r() * 0.7), r() * 99]);
  const spk = []; const put = (k, len, wid) => { let x = r() * BGW; for (let i = 0; i < k; i++) { x += r() < 0.35 ? BGW / k * 2.2 : 9 + r() * 16; spk.push([x % BGW, wid * (0.45 + r() * 0.9), len * (0.2 + r() * r() * 1.2), (r() - 0.5) * 5]); } };   // sople rosną kępami
  put([34, 30, 24, 20][n], [62, 66, 60, 38][n], [6, 7, 9, 10][n]); const down = spk.splice(0); put([22, 18, 12, 0][n], [36, 40, 34, 1][n], [8, 9, 11, 1][n]); const up = spk.splice(0);
  const peak = (arr, x) => { let m = 0; for (const [sx, w, l] of arr) { let d = Math.abs(x - sx); d = Math.min(d, BGW - d); if (d < w) m = Math.max(m, l * Math.pow(1 - d / w, 1.35)); } return m; };
  const S = new Uint8Array(BGW * H), hgt = new Float32Array(BGW * (H + 1)), bot = [], tops = [];
  for (let x = 0; x < BGW; x++) {
    const a = [34, 22, 12, 5][n] + N(x, 0, 120, 60) * [52, 46, 36, 14][n] + N(x, 40, 24, 60) * 11 + peak(down, x), b = [196, 208, 222, 262][n] - N(x, 90, 160, 60) * [52, 46, 34, 14][n] + N(x, 140, 20, 60) * 8 - peak(up, x); bot.push(b); tops.push(a);
    for (let y = 0; y < H; y++) {
      let s = y < a || y > b;
      if (!s) for (const [px, w, f] of pil) { let d = x - px - (N(f, y, 40, 44) - 0.5) * 22; if (d > BGW / 2) d -= BGW; if (d < -BGW / 2) d += BGW; const k = Math.abs(y - 140) / 130, hw = w * (0.55 + 2.1 * Math.pow(k, 2.6)) + (N(x * 0.02 + f, y, 40, 9) - 0.5) * 7; if (Math.abs(d) < hw) { s = true; break; } }
      S[y * BGW + x] = s ? 1 : 0;
    }
  }
  for (let y = 0; y <= H; y++) for (let x = 0; x < BGW; x++) { const w = N(x, y, 60, 40) * 14, v = Math.abs(N(x + w, y, Z, Z * 0.55) - 0.5) * 2; hgt[y * BGW + x] = v * 1.5 + N(x, y + w, 24, 11) * 0.75 + N(x, y, 8, 5) * 0.26; }   // grzbiety + warstwy skalne + chropowatość
  const im = g.createImageData(BGW, H), sol = (x, y) => y < 0 || y >= H ? 1 : S[y * BGW + (x + BGW) % BGW], amp = [0.8, 1.1, 1.35, 1.2][n];
  for (let y = 0; y < H; y++) for (let x = 0; x < BGW; x++) if (S[y * BGW + x]) {
    const i = (y * BGW + x) * 4, h0 = hgt[y * BGW + x], dx = hgt[y * BGW + (x + 2) % BGW] - h0, dy = hgt[Math.min(H, y + 2) * BGW + x] - h0;
    let e = 9; for (const [ox, oy, dd] of [[0, -1, 1], [0, -3, 3], [0, 1, 1], [-1, 0, 1], [1, 0, 1], [3, 0, 3], [0, 4, 4], [-3, 0, 3], [0, 7, 7], [6, 0, 6], [-6, 0, 6]]) if (dd < e && !sol(x + ox, y + oy)) e = dd;
    let L = 0.82 + (dx * 0.8 + dy * 1.25) * amp + (e < 9 ? (9 - e) * 0.035 : 0); if (!sol(x, y - 1)) L += 0.45; else if (!sol(x, y + 1)) L -= 0.25;
    L = Math.floor((L + (BAYER[(x & 3) + (y & 3) * 4] / 16 - 0.5) * 0.13) * 5.5) / 5.5; L = clamp(L, 0.38, 1.75);
    const f = [0.1, 0.05, 0.02, 0][n] * (0.5 + y / H); for (let q = 0; q < 3; q++) im.data[i + q] = base[q] * L * (1 - f) + hz[q] * f; im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  // kryształy i kolonie świecących grzybów na półkach skalnych
  const CR = CRYS[theme], many = theme === "red" || theme === "blue";
  if (n < 3) for (let k = 0; k < [10, 9, 5][n] + (many ? [6, 5, 3][n] : 0); k++) {
    const x = Math.floor(r() * BGW), y = Math.round(bot[x]); if (y < 110 || y > 262 || x < 12 || x > BGW - 12) continue; const R2 = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(a | 0, b | 0, w, h); }, C = a => `rgba(${T.glowRGB},${a})`;
    if (theme === "void") {
      const HU = [["125,95,230", "205,180", "255", "18,13,38"], ["235,105,205", "255,190", "238", "38,12,32"], ["80,205,240", "180,245", "255", "8,26,40"], ["110,130,245", "185,200", "255", "14,18,44"]], base = (r() * 4) | 0;
      [[-9, 0.5], [7, 0.62], [0, 1], [-3, 0.4]].forEach(([o, s], j) => {
        const hu = HU[r() < 0.6 ? base : (r() * 4) | 0], yy = Math.round(bot[clamp(x + o, 0, BGW - 1)]), sh = Math.round((8 + n * 4) * s * (0.85 + r() * 0.3)), cw = Math.max(3, Math.round((7 + n * 3) * s * (0.85 + r() * 0.3))), ch = Math.max(3, Math.round(cw * 0.62)), by = yy - sh, lean = Math.round((r() - 0.5) * 3), cx = x + o + lean;
        const hl = `rgba(${hu[1]},${hu[2]},`, rim = c => `rgba(${hu[0]},${c})`, dk = c => `rgba(${hu[3]},${c})`;
        const gl = g.createRadialGradient(cx, by - ch * 0.4, 1, cx, by - ch * 0.4, cw * 2.4); gl.addColorStop(0, rim(0.22)); gl.addColorStop(1, rim(0)); g.fillStyle = gl; g.fillRect(cx - cw * 2.4, by - ch - cw * 2, cw * 4.8, cw * 4.8);   // poświata kapelusza
        for (let i = 0; i < sh; i++) { const t = i / sh, sx = cx - Math.round(lean * t); R2(rim(0.38), sx - 1, by + i, 3, 1); R2(hl + "0.55)", sx - 1, by + i, 1, 1); R2(dk(0.5), sx + 1, by + i, 1, 1); }   // trzon z krawędzią światła i cieniem
        for (let dy = 0; dy < ch; dy++) { const hw = Math.round(cw * Math.sqrt(1 - Math.pow(dy / ch, 2))); if (hw < 1) continue; const yq = by - dy; R2(dk(0.93), cx - hw, yq, hw * 2, 1); R2(hl + "0.7)", cx - hw, yq, 1 + (dy < 2), 1); R2(rim(0.8), cx + hw - 1 - (dy < 2), yq, 1 + (dy < 2), 1); if (dy > ch * 0.55 && hw > 2) R2(rim(0.35), cx - hw + 2, yq, hw * 2 - 4, 1); }   // kopuła z przegrodą tonalną
        R2(hl + "0.8)", cx - Math.round(cw * 0.55), by - ch, Math.max(2, Math.round(cw * 1.1)), 1);
        R2(rim(0.85), cx - cw + 1, by, cw * 2 - 2, 2); for (let q = -cw + 2; q < cw - 1; q += 2) R2(dk(0.8), cx + q, by + 1, 1, 1);   // blaszki pod kapeluszem
        if (s > 0.55) [[-0.4, 0.55], [0.05, 0.8], [0.4, 0.5]].forEach(([ox, oy], q) => R2(q % 2 ? hl + "0.85)" : "rgba(255,255,255,0.8)", cx + ox * cw, by - oy * ch, q === 1 ? 2 : 1, 1));
      });
    } else if (CR && (many ? k % 3 !== 2 : k % 4 === 1)) { const v = r() < 0.45 ? k % 4 : (r() * 4) | 0; crystals(g, x, y + 2, -1, CR[v], [0.55, 0.75, 1][n] * (many ? 1 : 0.75), r, [0.6, 0.8, 1][n]); }
    else if (k % 2) [[0, 1], [4, 0.65], [-4, 0.5]].forEach(([o, s]) => { const h = (8 + n * 4) * s; for (let i = 0; i < h; i++) { const w = Math.max(1, Math.round(4 * s * (1 - i / h))); R2(C(0.28), x + o + o * i * 0.06, y + 2 - i, w, 1); R2(C(0.6), x + o + o * i * 0.06, y + 2 - i, 1, 1); } });
    else [[0, 5], [5, 3], [-6, 4], [9, 2]].forEach(([o, h]) => { const yy = Math.round(bot[clamp(x + o, 0, BGW - 1)]); R2(C(0.25), x + o, yy - h, 1, h); R2(C(0.6), x + o - 2, yy - h, 5, 1); R2(C(0.85), x + o - 1, yy - h - 1, 3, 1); });
  }
  if (n < 3 && CR) for (let k = 0; k < (many ? [7, 6, 4][n] : [2, 2, 1][n]); k++) {      // kryształy zwisające ze sklepienia
    const x = 12 + Math.floor(r() * (BGW - 24)), y = Math.round(tops[x]); if (y < 6 || y > 130) continue; crystals(g, x, y - 2, 1, CR[(r() * 4) | 0], [0.5, 0.7, 0.9][n] * (many ? 1 : 0.7), r, [0.6, 0.8, 1][n]);
  }
  c.falls = []; if (n === 1 || n === 2) for (let k = 0; k < 2; k++) { for (let q = 0; q < 40; q++) { const x = 20 + Math.floor(r() * (BGW - 40)); let y = 0; while (y < H && S[y * BGW + x]) y++; let y1 = y; while (y1 < H && !S[y1 * BGW + x]) y1++; if (y1 - y > 80 && y < 90) { c.falls.push([x, y - 3, y1 + 3, 3 + (r() * 3 | 0)]); break; } } }
  return c;
}
function bgSky(theme) {
  const T = THEMES[theme], c = mkC(W, H), g = c.getContext("2d"); g.fillStyle = mix(T.deep, T.sky[1], 0.35); g.fillRect(0, 0, W, H);
  const m = g.createRadialGradient(W * 0.55, 140, 4, W * 0.55, 140, 230); m.addColorStop(0, `rgba(${T.haze},0.2)`); m.addColorStop(0.5, `rgba(${T.haze},0.07)`); m.addColorStop(1, `rgba(${T.haze},0)`); g.fillStyle = m; g.fillRect(0, 0, W, H);
  if (theme === "void") {
    const r = rng(73); [[W * 0.34, 96, 0.7], [W * 0.72, 118, -0.6]].forEach(([cx, cy, sl]) => { for (let i = -30; i <= 30; i++) { const ox = cx + i * sl + Math.sin(i * 0.24) * 4, oy = cy + i * 1.15; R(g, "rgba(110,75,205,0.28)", ox - 3, oy, 7, 2); R(g, "rgba(205,180,255,0.42)", ox - 1, oy, 3, 1); if (i % 7 === 0) R(g, "rgba(255,255,255,0.7)", ox, oy, 1, 1); } });
    for (let k = 0; k < 28; k++) R(g, `rgba(240,232,255,${(0.2 + r() * 0.5).toFixed(2)})`, r() * W, 18 + r() * (H - 50), 1, 1);
  }
  return c;
}
// Strop nad całą mapą: skała z soplami, mchem i kryształami. Rysowany na pierwszym planie, zawija się co BGW pikseli.
function bgCeil(theme) {
  const T = THEMES[theme], CH = 64, c = mkC(BGW, CH), g = c.getContext("2d"), r = rng(theme.length * 13 + 5), N = noise2(theme.length * 7 + 91), spk = [];
  let sx = r() * BGW; for (let i = 0; i < 52; i++) { sx += r() < 0.3 ? 36 + r() * 60 : 5 + r() * 13; spk.push([sx % BGW, 3 + r() * 6, 6 + r() * r() * 30]); }
  const bot = new Float32Array(BGW);
  for (let x = 0; x < BGW; x++) { let m = 0; for (const [px, w, l] of spk) { let d = Math.abs(x - px); d = Math.min(d, BGW - d); if (d < w) m = Math.max(m, l * Math.pow(1 - d / w, 1.25)); } bot[x] = 17 + N(x, 0, 80, 40) * 12 + N(x, 30, 14, 40) * 3 + m; }
  const im = g.createImageData(BGW, CH), D = im.data, st = T.st.map(hexRGB), lo = hexRGB(T.lo), ed = hexRGB(T.edge), hi = hexRGB(T.hi), off = Array.from({ length: 9 }, () => r() * 20 | 0), bw = Array.from({ length: 9 }, () => 12 + (r() * 9 | 0));
  for (let x = 0; x < BGW; x++) { const b = Math.floor(bot[x]), sl = bot[(x + 1) % BGW] - bot[(x + BGW - 1) % BGW];
    for (let y = 0; y <= Math.min(CH - 1, b); y++) { const i = (y * BGW + x) * 4; let col;
      if (y === b) col = [3, 5, 9];
      else { const row = (y + 3) / 7 | 0, cx = x + off[row % 9], cell = cx / bw[row % 9] | 0, mort = (y + 3) % 7 === 0 || cx % bw[row % 9] === 0; col = mort ? lo : st[(cell * 7 + row * 3) % 4];
        let k = 0.62 + 0.5 * Math.min(1, y / 22) + (BAYER[(x & 3) + (y & 3) * 4] / 16 - 0.5) * 0.08; if (y >= b - 2) { const t = y === b - 1 ? 0.85 : 0.45; col = col.map((v, q) => v + (ed[q] - v) * t); k = 1; } else if (y > 18) { if (sl < -0.5) k *= 1.18; else if (sl > 0.5) k *= 0.78; }
        col = col.map(v => v * k); if (y < 4) col = col.map((v, q) => v * 0.6 + lo[q] * 0.1); }
      D[i] = col[0]; D[i + 1] = col[1]; D[i + 2] = col[2]; D[i + 3] = 255; } }
  g.putImageData(im, 0, 0);
  const R2 = (cl, x, y, w, h) => { g.fillStyle = cl; g.fillRect(x | 0, y | 0, w, h); };
  for (let x = 0; x < BGW; x += 2 + r() * 7) { const b = Math.floor(bot[x | 0]); if (bot[x | 0] > 34) continue; R2(T.moss[1], x, b - 1, 2 + (r() * 3 | 0), 2); R2(T.moss[2], x, b - 1, 1, 1); if (r() < 0.35) { const l = 2 + r() * 6 | 0; R2(T.moss[0], x, b, 1, l); R2(T.moss[1], x, b, 1, l - 1); } }
  for (let x = 0; x < BGW; x += 9 + r() * 14) { const b = Math.floor(bot[x | 0]); R2(T.hi, x, b - 3, 2, 1); }
  const CR = CRYS[theme];
  for (let k = 0; k < (CR ? (theme === "green" ? 6 : 14) : 8); k++) { const x = 10 + r() * (BGW - 20) | 0, b = Math.floor(bot[x]); if (b > 36) continue;
    if (CR) crystals(g, x, b - 1, 1, CR[(r() * 4) | 0], 0.55 + r() * 0.3, r, 1);
    else { R2(T.glow, x, b, 1, 3); R2(T.flower[0], x - 1, b + 3, 3, 2); R2("#ffffff", x, b + 3, 1, 1); } }
  if (theme === "red") for (let k = 0; k < 18; k++) { let x = r() * BGW, y = 2 + r() * 6; for (let i = 0; i < 6 + r() * 8; i++) { if (y >= bot[x | 0] - 2) break; R2(i % 3 ? "#b5421c" : "#ff8a2c", x, y, 1, 1); x += (r() - 0.5) * 2; y += 0.8; } }
  if (theme === "blue") for (let x = 0; x < BGW; x += 6 + r() * 16) { const b = Math.floor(bot[x | 0]); R2("#c4f3ff", x, b, 1, 1 + (r() * 2 | 0)); }
  return c;
}
function getBG(theme) { return bgCache[theme] || (bgCache[theme] = { sky: bgSky(theme), l: [0, 1, 2, 3].map(n => bgLayer(theme, n)), ceil: bgCeil(theme) }); }

// Jeden generator kamienia dla całego poziomu (ziemia, półki, windy, mosty), więc wszystko do siebie pasuje
const PAD = 16;
function bakeStone(p, kind) {
  const r = rng(p.seed + 3), w = Math.round(p.w), h = kind === "stone" ? H - p.y + 12 : Math.round(p.h), c = mkC(w + PAD * 2, h + PAD * 2), g = c.getContext("2d"), thin = kind === "slab" || kind === "lift";
  g.translate(PAD, PAD); g.fillStyle = TH.lo; g.fillRect(0, 0, w, h);
  let y = 2; if (flood && !thin) { rockFill(g, w, h, p.x, p.y); y = h; }
  while (y < h) {
    const rh = thin ? h : 8 + Math.floor(r() * 5); let x = -Math.floor(r() * 10);
    while (x < w) {
      const bw = 11 + Math.floor(r() * 15), x0 = Math.max(0, x), x1 = Math.min(w, x + bw - 1);
      if (x1 > x0 + 1) {
        g.fillStyle = pick(r, TH.st); g.fillRect(x0, y, x1 - x0, rh - 1);
        g.fillStyle = TH.hi; g.globalAlpha = 0.5; g.fillRect(x0, y, x1 - x0 - 1, 1); g.globalAlpha = 0.22; g.fillRect(x0, y, 1, rh - 2);
        g.globalAlpha = 0.5; g.fillStyle = TH.lo; g.fillRect(x0 + 1, y + rh - 2, x1 - x0 - 1, 1); g.fillRect(x1 - 1, y + 1, 1, rh - 2); g.globalAlpha = 1;
        for (let k = 0; k < 4; k++) { g.fillStyle = r() < 0.5 ? TH.lo : TH.hi; g.globalAlpha = 0.28; g.fillRect(x0 + r() * (x1 - x0 - 2) | 0, y + 1 + r() * (rh - 3) | 0, 1 + (r() * 2 | 0), 1); } g.globalAlpha = 1;
        if (r() < 0.16) { let cx = x0 + 3 + r() * 6, cy = y + 1; g.fillStyle = TH.deep; for (let k = 0; k < rh; k++) { g.fillRect(cx | 0, cy + k, 1, 1); cx += (r() - 0.5) * 2.4; } }
        if (r() < 0.05 && y > 12 && kind === "ground") { g.fillStyle = TH.glow; g.globalAlpha = 0.7; g.fillRect(x0 + 4, y + 3, 2, 3); g.fillRect(x0 + 7, y + 4, 1, 2); g.globalAlpha = 1; }
      }
      x += bw;
    }
    y += rh;
  }
  if (kind === "ground") for (let x = 14 + r() * 40; x < w - 26; x += 46 + r() * 90) {      // w głębi: kości, skamieliny, korzenie
    const k = r(), yy = 15 + r() * 14 | 0, B = mix("#d8cfb8", TH.st[1], 0.4), K = mix("#8d8470", TH.st[0], 0.5);
    if (k < 0.3) { blob(g, TH.lo, x + 5, yy + 4, 7, 6); blob(g, B, x + 5, yy + 3, 5, 4); R(g, B, x + 3, yy + 6, 5, 3); R(g, TH.lo, x + 2, yy + 3, 2, 2); R(g, TH.lo, x + 6, yy + 3, 2, 2); R(g, TH.lo, x + 4, yy + 8, 1, 1); }
    else if (k < 0.55) { line(g, TH.lo, x, yy + 1, x + 16, yy + 5, 4); line(g, B, x, yy + 1, x + 15, yy + 5, 2); for (let q = 0; q < 4; q++) line(g, K, x + 2 + q * 4, yy + 3 + q, x + 1 + q * 4, yy + 10 + q); }
    else if (k < 0.72) { for (let q = 0; q < 26; q++) { const a = q * 0.5, d = q * 0.28; R(g, q % 3 ? B : K, x + 8 + Math.cos(a) * d, yy + 6 + Math.sin(a) * d, 2, 2); } }
    else for (let q = 0; q < 3; q++) { let rx = x + q * 5, ry = 5; for (let l = 0; l < 13 + r() * 16; l++) { R(g, "#3a2a1e", rx, ry, l < 7 ? 2 : 1, 1); rx += (r() - 0.5) * 1.8; ry++; } } }
  if (!thin) { const ao = g.createLinearGradient(0, 4, 0, Math.min(h, 46)); ao.addColorStop(0, "rgba(4,6,10,0)"); ao.addColorStop(1, "rgba(4,6,10,0.82)"); g.fillStyle = ao; g.fillRect(0, 0, w, h); }
  g.clearRect(-PAD, h, w + PAD * 2, PAD);
  if (kind === "stone") {                            // łuki wycięte w tym samym murze
    const n = Math.max(1, Math.round(w / 46)), s = w / n;
    for (let i = 0; i < n; i++) { const cx = (i + 0.5) * s, hw0 = s / 2 - 5; for (let y = 11; y < h; y++) { const q = Math.min(1, (y - 11) / hw0), hw = Math.round(hw0 * Math.sqrt(1 - (1 - q) * (1 - q)) + r() * 0.8); g.clearRect(Math.round(cx - hw), y, hw * 2, 1); } }
    for (let x = 7; x < w - 9; x += 15) { const ph = r() < 0.3 ? 4 : 8 + (r() * 3 | 0); g.fillStyle = TH.st[1]; g.fillRect(x, -ph, 6, ph); g.fillStyle = TH.st[3]; g.fillRect(x, -ph, 3, ph); g.fillStyle = TH.lo; g.fillRect(x + 5, -ph, 1, ph); g.fillStyle = TH.moss[2]; g.fillRect(x, -ph, 4, 1); g.fillStyle = TH.moss[1]; g.fillRect(x + 1, -ph + 1, 2, 2); }   // omszałe słupki
  }
  // nierówne boki (ale nie tam, gdzie mur łączy się z sąsiadem)
  if (kind !== "stone") for (let k = 5; k < h; k++) { const a = r() * 2.4 | 0, b = r() * 2.4 | 0; if (!p.joinL) g.clearRect(0, k, a, 1); if (!p.joinR) g.clearRect(w - b, k, b, 1); }
  if (thin) for (let x = 0; x < w; x++) { const e = Math.min(x, w - x), cut = Math.max(0, 5 - e * 0.6) + (Math.sin(x * 0.5 + p.seed) + 1) * 1.1 + r(); g.clearRect(x, h - Math.round(cut), 1, 8); }
  // dywan mchu z nawisem
  let dr = 2; const m0 = p.joinL || kind === "stone" ? 0 : -2, m1 = p.joinR || kind === "stone" ? w : w + 2;
  for (let x = m0; x < m1; x++) {
    dr = clamp(dr + (r() - 0.5) * 2.2, 1, thin ? 4 : 6); const d = Math.round(dr + (r() < 0.07 ? 3 : 0));
    g.fillStyle = TH.moss[0]; g.fillRect(x, 0, 1, d + 2); g.fillStyle = TH.moss[1]; g.fillRect(x, 0, 1, d); g.fillStyle = TH.moss[2]; g.fillRect(x, -1, 1, Math.max(1, d - 2));
  }
  if (kind === "lift") for (let x = 8; x < w - 6; x += 11) { g.fillStyle = TH.deep; g.fillRect(x - 1, 4, 4, 4); g.fillStyle = TH.glow; g.fillRect(x, 5, 2, 2); }
  return outline(c, p.joinL || kind === "stone", p.joinR || kind === "stone", w);
}
// OUTLINE: jasna linia na krawędzi bryły + czarny kontur na zewnątrz. Na łączeniach linia znika.
function outline(c, jl, jr, w) {
  const g = c.getContext("2d"), cw = c.width, ch = c.height, im = g.getImageData(0, 0, cw, ch), d = im.data, A = new Uint8Array(cw * ch); for (let i = 0; i < A.length; i++) A[i] = d[i * 4 + 3] > 0 ? 1 : 0;
  const E = hexRGB(TH.edge), at = (x, y) => x < 0 || y < 0 || x >= cw || y >= ch ? 0 : A[y * cw + x];
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
    if ((jl && x <= PAD + 1) || (jr && x >= PAD + w - 2)) { if (!(A[y * cw + x] && !at(x, y - 1))) continue; }
    const i = (y * cw + x) * 4, n = at(x, y - 1) && at(x, y + 1) && at(x - 1, y) && at(x + 1, y);
    if (A[y * cw + x]) { if (!n) { const t = !at(x, y - 1) ? 1 : 0.62; for (let q = 0; q < 3; q++) d[i + q] = d[i + q] * (1 - t) + E[q] * t; } }
    else if (at(x, y - 1) || at(x, y + 1) || at(x - 1, y) || at(x + 1, y)) { d[i] = 3; d[i + 1] = 5; d[i + 2] = 9; d[i + 3] = 255; }
  }
  g.putImageData(im, 0, 0); return c;
}
function bakeColumn(seed) {                         // stalagmity: nieregularne stożki z pionowymi żebrami
  const r = rng(seed), h = 34 + r() * 58 | 0, c = mkC(54, h + 5), g = c.getContext("2d"), n = r() * 99;
  const cone = (cx, hh, w, o) => { for (let y = 0; y < hh; y++) { const q = y / hh, e = Math.sin(y * 0.23 + n + o) * 1.2 + Math.sin(y * 0.61 + o) * 0.7, hw = Math.max(0.6, w * Math.pow(q, 1.25)), cxx = cx + Math.sin(y * 0.06 + o) * 2 * (1 - q), x0 = Math.round(cxx - hw + e * q), x1 = Math.round(cxx + hw + Math.sin(y * 0.31 + o) * q); for (let x = x0; x <= x1; x++) { const t = (x - x0) / Math.max(1, x1 - x0), rib = Math.sin(t * 9 + o + y * 0.03); R(g, t < 0.2 ? TH.st[3] : rib > 0.55 ? TH.st[3] : rib < -0.6 || t > 0.86 ? TH.st[2] : TH.st[1], x, h - hh + y); } } };
  cone(40, h * (0.4 + r() * 0.25), 7, 3); cone(14, h * (0.3 + r() * 0.25), 8, 5); cone(27, h, 10, 1);
  for (let k = 0; k < 9; k++) R(g, TH.moss[k % 2], 12 + r() * 30, h - 1 - r() * 7, 3, 1);
  g.globalCompositeOperation = "source-atop"; g.fillStyle = TH.near; g.globalAlpha = 0.5; g.fillRect(0, 0, 54, h); return finish(c, 12, hexRGB(TH.deep));
}

// wysokość podłoża pod punktem x (dla monet itp.)
function surf(p, x) {
  if (p.kind !== "rope") return p.y;
  const t = clamp((x - p.x) / p.w, 0, 1);
  return p.y + (p.dy || 0) * t + p.sag * 4 * t * (1 - t) + p.dip * Math.max(0, 1 - Math.abs(x - p.dipX) / (p.w * 0.45)) * Math.sin(Math.PI * t);
}
function floorAt(x, y) {
  let best = H + 60;
  for (const p of platforms) if (x >= p.x && x <= p.x + p.w) { const s = surf(p, x); if (s >= y - 8 && s < best) best = s; }
  return best;
}

// ---------- 5. BUDOWA POZIOMU ----------
function growPlants(x0, x1, y, seed, small) {       // kępy zamiast równego trawnika
  const r = rng(seed * 3 + 1), vd = (parkour ? themeAt((x0 + x1) * 0.5) : TH) === THEMES.void;
  for (let x = x0; x < x1; x += 2 + r() * 1.6) {
    const dens = Math.sin(x * 0.045 + seed) + Math.sin(x * 0.11 + seed * 2) * 0.6;
    if (r() > 0.62 + dens * 0.3) continue;
    const tall = clamp(0.55 + dens * 0.35, 0.25, 1.3);
    plants.push({ t: "blade", x, y, h: Math.round((small ? 3 : 4) + r() * (small ? 4 : 10) * tall), c: r() < 0.16 ? 3 : r() < 0.55 ? 2 : 1, lean: (r() - 0.5) * 5, ph: x * 0.07, b: 0, v: 0, front: r() < 0.3 });
  }
  if (small) { if (vd && x1 - x0 > 26 && r() < 0.55) plants.push({ x: Math.round(x0 + 10 + r() * (x1 - x0 - 20)), y, ph: r() * 6, b: 0, v: 0, seed: r(), t: "shroom", h: 4 + r() * 5 }); return; }
  for (let x = x0 + 8; x < x1 - 8; x += (vd ? 13 : 17) + r() * (vd ? 30 : 42)) {
    const k = r(), v = (parkour ? themeAt(x) : TH) === THEMES.void; const o = { x: Math.round(x), y, ph: r() * 6, b: 0, v: 0, seed: r() };
    if (v) {
      if (k < 0.36) plants.push({ ...o, t: "vshroom", v0: (r() * 8) | 0, h: 16 + r() * 10, front: r() < 0.25 });
      else if (k < 0.66) plants.push({ ...o, t: "shroom", h: 5 + r() * 7 });
      else if (k < 0.82) plants.push({ ...o, t: "bell", h: 13 + r() * 12 });
      else if (k < 0.93) plants.push({ ...o, t: "fern", h: 10 + r() * 8 });
      else plants.push({ ...o, t: "bush", h: 8 + r() * 4 });
    } else if (CRYS[themeKey(parkour ? themeAt(x) : TH)] && r() < 0.26) plants.push({ ...o, t: "crystal", ct: themeKey(parkour ? themeAt(x) : TH), cv: (r() * 8) | 0, front: r() < 0.2 });
    else if (k < 0.36) plants.push({ ...o, t: "fern", h: 11 + r() * 9 });
    else if (k < 0.6) plants.push({ ...o, t: "bell", h: 13 + r() * 13 });
    else if (k < 0.78) plants.push({ ...o, t: "shroom", h: 4 + r() * 6 });
    else if (k < 0.9) plants.push({ ...o, t: "reed", h: 17 + r() * 13 });
    else plants.push({ ...o, t: "bush", h: 8 + r() * 4 });
  }
}
function addVine(x, y, len, seed) { vines.push({ x, y, len: Math.round(len), ph: seed * 1.7, b: 0, v: 0, bud: (seed * 13 | 0) % 3 === 0 }); }

