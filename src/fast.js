
// ---------- SZYBKIE ŚWIATŁO DLA TELEFONÓW ----------
// Jeden przebieg po pikselach zamiast kilkunastu nakładanych warstw. Światło, winieta, barwa i poświata
// liczą się na rzadkiej siatce (co 4 piksele), a potem są płynnie rozciągane.
const FL = { w: 0 };
const FALL = (() => { const t = new Float32Array(257); for (let i = 0; i <= 256; i++) { const d = Math.sqrt(i / 256); t[i] = d < 0.35 ? 1 - d / 0.35 * 0.5 : d < 0.7 ? 0.5 - (d - 0.35) / 0.35 * 0.37 : 0.13 * (1 - (d - 0.7) / 0.3); } return t; })();
const rgbMemo = {}; const rgb3 = s => rgbMemo[s] || (rgbMemo[s] = s.split(",").map(v => +v / 255));
function fastCompose() {
  const gw = (W >> 2) + 2, gh = (H >> 2) + 3, n = gw * gh;
  if (FL.w !== W) { FL.w = W; FL.l = new Float32Array(n * 3); FL.b = new Float32Array(n * 3); FL.c = new Float32Array(n * 3); FL.v = new Float32Array(n); for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { const d = (Math.hypot((x * 4 - W / 2) * 480 / W, y * 4 - H / 2) - 110) / 190; FL.v[y * gw + x] = 1 - 0.85 * clamp(d, 0, 1); } }
  const L = FL.l, B = FL.b, V = FL.v, im = ctx.getImageData(0, 0, W, H), S = im.data, k = (custom && custom.edit ? 2 : state.settings.bright ? 1.6 : 1) + flash * 0.5, m = biomeMix(), A = parkour ? THEMES[curL().theme].amb.map((v, i) => v + (THEMES[curL().theme2].amb[i] - v) * m) : TH.amb, a0 = Math.min(1, A[0] * k / 255), a1 = Math.min(1, A[1] * k / 255), a2 = Math.min(1, A[2] * k / 255);
  for (let i = 0; i < n * 3; i += 3) { L[i] = a0; L[i + 1] = a1; L[i + 2] = a2; }
  const cx = Math.floor(camX);
  for (const [lx, ly, r, rgb, al] of lights) {
    const a = al > 1 ? 1 : al < 0 ? 0 : al, C = rgb3(rgb), r0 = C[0] * a, g0 = C[1] * a, b0 = C[2] * a, X = (lx - cx) / 4, Y = ly / 4, q = r / 4, q2 = 256 / (q * q), x0 = Math.max(0, Math.ceil(X - q)), x1 = Math.min(gw - 1, Math.floor(X + q)), y0 = Math.max(0, Math.ceil(Y - q)), y1 = Math.min(gh - 1, Math.floor(Y + q));
    for (let y = y0; y <= y1; y++) { const dy = (y - Y) * (y - Y); let i = (y * gw + x0) * 3; for (let x = x0; x <= x1; x++, i += 3) { const d = ((x - X) * (x - X) + dy) * q2; if (d < 256) { const f = FALL[d | 0]; L[i] += f * r0; L[i + 1] += f * g0; L[i + 2] += f * b0; } } }
  }
  const glow = quality() < 2;
  for (let y = 0, i = 0, j = 0; y < gh; y++) { const sy = Math.min(H - 1, y * 4) * W; for (let x = 0; x < gw; x++, i += 3, j++) {
    const v = V[j]; let r = L[i] > 1 ? 1 : L[i], g = L[i + 1] > 1 ? 1 : L[i + 1], b = L[i + 2] > 1 ? 1 : L[i + 2];
    if (glow) { const s = (sy + (x * 4 >= W ? W - 1 : x * 4)) * 4; let p = S[s] * r / 255, o = S[s + 1] * g / 255, t = S[s + 2] * b / 255; B[i] = p * p * p * 150 * v; B[i + 1] = o * o * o * 150 * v; B[i + 2] = t * t * t * 150 * v; }
    L[i] = r * v; L[i + 1] = g * v; L[i + 2] = b * v; } }
  if (glow) { const C = FL.c, g3 = gw * 3; for (let y = 1; y < gh - 1; y++) for (let i = y * g3 + 3, e = (y + 1) * g3 - 3; i < e; i++) C[i] = (B[i - 3] + B[i] * 2 + B[i + 3] + B[i - g3] + B[i + g3]) * 0.166; for (let y = 1; y < gh - 1; y++) for (let i = y * g3 + 3, e = (y + 1) * g3 - 3; i < e; i++) B[i] = (C[i - 3] + C[i] * 2 + C[i + 3] + C[i - g3] + C[i + g3]) * 0.166; }
  const g3 = gw * 3; let p = 0;
  for (let y = 0; y < H; y++) {
    const u = (y & 3) / 4, w = 1 - u; let i = (y >> 2) * g3;
    for (let x = 0; x < W; x += 4, i += 3) {
      const t = i + g3; let r = L[i] * w + L[t] * u, g = L[i + 1] * w + L[t + 1] * u, b = L[i + 2] * w + L[t + 2] * u; const dr = (L[i + 3] * w + L[t + 3] * u - r) * 0.25, dg = (L[i + 4] * w + L[t + 4] * u - g) * 0.25, db = (L[i + 5] * w + L[t + 5] * u - b) * 0.25;
      let br = 0, bg = 0, bb = 0, er = 0, eg = 0, eb = 0; if (glow) { br = B[i] * w + B[t] * u; bg = B[i + 1] * w + B[t + 1] * u; bb = B[i + 2] * w + B[t + 2] * u; er = (B[i + 3] * w + B[t + 3] * u - br) * 0.25; eg = (B[i + 4] * w + B[t + 4] * u - bg) * 0.25; eb = (B[i + 5] * w + B[t + 5] * u - bb) * 0.25; }
      for (let c = 0; c < 4; c++, p += 4) { S[p] = S[p] * r + br; S[p + 1] = S[p + 1] * g + bg; S[p + 2] = S[p + 2] * b + bb; r += dr; g += dg; b += db; br += er; bg += eg; bb += eb; }
    }
  }
  view.globalCompositeOperation = "source-over"; view.globalAlpha = 1; view.putImageData(im, 0, 0);
}
