// ---------- MENU W PIXEL ARCIE ----------
const pxCache = {};
function pxURL(key, w, h, scale, f) {                // rysuje mały obrazek i powiększa go bez rozmycia
  if (pxCache[key]) return pxCache[key]; const c = mkC(w, h), r = f(c.getContext("2d")) || c, o = mkC(r.width * scale, r.height * scale), g = o.getContext("2d"); g.imageSmoothingEnabled = false; g.drawImage(r, 0, 0, o.width, o.height); return pxCache[key] = o.toDataURL();
}
const pxImg = (url, w, alt = "") => `<img class="px" src="${url}" width="${w}" alt="${alt}">`;
const ICONS = {
  coin: g => { blob(g, "#d4912a", 8, 8, 6, 6); blob(g, "#f0b63a", 7.5, 7.5, 4.6, 4.8); R(g, "#ffe9a0", 5, 4, 2, 6); R(g, "#9c6417", 8, 5, 2, 6); },
  anvil: g => { R(g, "#8b97ad", 2, 4, 12, 4); R(g, "#c9d3e4", 2, 4, 12, 1); R(g, "#59637a", 0, 5, 3, 2); R(g, "#59637a", 6, 8, 5, 3); R(g, "#6f7b92", 4, 11, 9, 3); },
  tree: g => { blob(g, "#2f7042", 8, 5, 6, 4.5); blob(g, "#57a354", 7, 4, 4, 2.6); R(g, "#8dffd0", 4, 5, 2, 2); R(g, "#ffd24a", 10, 4, 2, 2); R(g, "#57474c", 7, 9, 3, 5); R(g, "#3a2f38", 5, 13, 7, 1); },
  sword: g => { line(g, "#dbe4f2", 5, 10, 13, 2, 2); line(g, "#ffffff", 6, 9, 13, 2); line(g, "#e8a92e", 3, 8, 7, 12, 2); line(g, "#7b5230", 1, 13, 3, 11, 2); },
  redo: g => { for (let a = 0.6; a < 5.6; a += 0.1) R(g, "#8dffd0", 7 + Math.cos(a) * 5, 8 + Math.sin(a) * 5, 2, 2); line(g, "#8dffd0", 10, 3, 14, 4, 2); line(g, "#8dffd0", 13, 0, 13, 4, 2); },
  full: g => { [[1, 1, 1, 1], [14, 1, -1, 1], [1, 14, 1, -1], [14, 14, -1, -1]].forEach(([x, y, a, b]) => { line(g, "#c9d3e4", x, y, x + a * 4, y); line(g, "#c9d3e4", x, y, x, y + b * 4); }); },
  pause: g => { R(g, "#c9d3e4", 3, 2, 4, 12); R(g, "#c9d3e4", 9, 2, 4, 12); },
  fire: g => { for (let k = -5; k <= 5; k++) { const h = 12 - Math.abs(k) * 1.7 + (k % 2) * 2; R(g, "#d1401c", 8 + k, 14 - h, 1, h); R(g, "#ff8a2c", 8 + k, 14 - h * 0.65, 1, h * 0.65); R(g, "#ffe27a", 8 + k, 14 - h * 0.3, 1, h * 0.3); } },
  ice: g => { for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4; line(g, k % 2 ? "#5fb4e0" : "#d6f6ff", 8 - Math.cos(a) * 6, 8 - Math.sin(a) * 6, 8 + Math.cos(a) * 6, 8 + Math.sin(a) * 6); } blob(g, "#fff", 8, 8, 2, 2); },
  soul: g => liquidBlob(g, 8, 8, 5, 40, LIQ_SOUL),
  lock: g => { R(g, "#59637a", 4, 2, 2, 6); R(g, "#59637a", 10, 2, 2, 6); R(g, "#59637a", 5, 1, 6, 2); R(g, "#8d6a2a", 2, 7, 12, 8); R(g, "#e0b04a", 2, 7, 12, 2); R(g, "#1a0f10", 7, 10, 2, 3); },
  gear: g => { for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; blob(g, "#8b97ad", 8 + Math.cos(a) * 5.5, 8 + Math.sin(a) * 5.5, 1.6, 1.6); } blob(g, "#8b97ad", 8, 8, 5, 5); blob(g, "#c9d3e4", 7, 7, 3, 3); blob(g, "#141925", 8, 8, 2, 2); },
  map: g => { R(g, "#d8cfb8", 1, 3, 14, 11); R(g, "#f3ead2", 1, 3, 4, 11); R(g, "#f3ead2", 10, 3, 5, 11); line(g, "#b5501e", 3, 11, 7, 7); line(g, "#b5501e", 7, 7, 11, 9); R(g, "#d1405c", 11, 5, 3, 1); R(g, "#d1405c", 12, 4, 1, 3); },
  door: g => { R(g, "#59637a", 2, 1, 12, 14); R(g, "#141925", 4, 3, 8, 12); R(g, "#8dffd0", 5, 4, 6, 11); R(g, "#e9fff8", 6, 6, 3, 9); },
  up: g => { for (let k = 0; k < 2; k++) { line(g, "#e9fff8", 8, 2 + k * 5, 3, 7 + k * 5, 2); line(g, "#e9fff8", 8, 2 + k * 5, 12, 7 + k * 5, 2); } },
  dash: g => { [3, 7, 11].forEach((y, i) => R(g, "#9fb8c8", 1 + i % 2, y, 6, 2)); line(g, "#e9fff8", 8, 2, 13, 8, 2); line(g, "#e9fff8", 13, 8, 8, 13, 2); },
  play: g => { for (let i = 0; i < 9; i++) R(g, i < 2 ? "#e9fff8" : "#8dffd0", 4 + i, 3 + i * 0.6, 1, 11 - i * 1.2); },
  crown: g => { R(g, "#c98a2b", 2, 10, 12, 4); R(g, "#ffe27a", 2, 10, 12, 1); [2, 7, 12].forEach((x, i) => { R(g, "#e8a92e", x, i === 1 ? 2 : 5, 2, 8); R(g, "#ffe27a", x, i === 1 ? 2 : 5, 2, 2); }); R(g, "#e2445c", 7, 11, 2, 2); }
};
const icon = (n, w = 24) => pxImg(pxURL("i_" + n, 16, 16, 4, g => { ICONS[n](g); const o = mkC(18, 18); o.getContext("2d").drawImage(g.canvas, 1, 1); return finish(o, 14); }), w);
// kamienne ramki (9 części) używane przez okna i przyciski
function frameURL(key, fill, edge, hi, lo, gold) {
  return pxURL("f_" + key, 24, 24, 3, g => {
    const r = rng(key.length * 31 + 3); R(g, "#05070b", 1, 0, 22, 24); R(g, "#05070b", 0, 1, 24, 22); R(g, edge, 1, 1, 22, 22); R(g, hi, 2, 1, 20, 1); R(g, hi, 1, 2, 1, 20); R(g, lo, 2, 22, 20, 1); R(g, lo, 22, 2, 1, 20); R(g, "#05070b", 4, 4, 16, 16); R(g, fill, 5, 5, 14, 14);
    for (let k = 0; k < 14; k++) { const a = 5 + r() * 14 | 0, b = r() * 2 + 2 | 0; R(g, k % 2 ? hi : lo, k % 4 < 2 ? a : b, k % 4 < 2 ? b : a, 1, 1); }
    if (gold) [[1, 1], [19, 1], [1, 19], [19, 19]].forEach(([x, y]) => { R(g, "#05070b", x - 1, y - 1, 6, 6); R(g, "#8d5a1a", x, y, 4, 4); R(g, "#e8a92e", x, y, 3, 3); R(g, "#fff0b0", x, y, 1, 1); R(g, gold, x + 1, y + 1, 2, 2); });
  });
}
// logo: litery zamieniane na piksele, złoty gradient, pęknięcia, mech i korona
function drawLogo() {
  const cv = document.getElementById("logoCanvas"); if (!cv) return; const g = cv.getContext("2d"), w = cv.width, h = cv.height; g.clearRect(0, 0, w, h);
  const t = drawLogo.t || (drawLogo.t = (() => {
    const c = mkC(w, h), q = c.getContext("2d"); q.textAlign = "center"; q.fillStyle = "#fff"; q.font = "900 44px Georgia, 'Times New Roman', serif"; q.fillText("KSIĄŻĘ", w / 2, 70, w - 40);
    q.font = "900 22px Georgia, 'Times New Roman', serif"; const word = "PODZIEMI", sp = 7, ws = [...word].map(ch => q.measureText(ch).width), tw = ws.reduce((s, v) => s + v, 0) + sp * (word.length - 1); let px = w / 2 - tw / 2; q.textAlign = "left"; [...word].forEach((ch, i) => { q.fillText(ch, px, 101); px += ws[i] + sp; });      // druga linia z rozstrzelonymi literami
    const im = q.getImageData(0, 0, w, h), d = im.data, r = rng(5), G = ["#fff3c4", "#ffe27a", "#e8a92e", "#b87a22", "#7c4c18"].map(hexRGB);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (d[i + 3] < 110) { d[i + 3] = 0; continue; } const dt = (BAYER[(x & 3) + (y & 3) * 4] / 16 - 0.5) * 5, k = G[clamp(Math.floor(y > 80 ? (y - 84 + dt) / 3.6 : (y - 36 + dt) / 7.4), 0, 4)]; d[i] = k[0]; d[i + 1] = k[1]; d[i + 2] = k[2]; d[i + 3] = 255; }
    q.putImageData(im, 0, 0); q.globalCompositeOperation = "source-atop"; for (let k = 0; k < 9; k++) { let x = 20 + r() * (w - 40), y = 36; for (; y < 72; y++) { R(q, "#5a3412", x, y); x += (r() - 0.5) * 2.2; if (r() < 0.06) break; } } q.globalCompositeOperation = "source-over";
    finish(c, 30); const a = q.getImageData(0, 0, w, h).data; for (let x = 0; x < w; x++) for (let y = 30; y < 76; y++) if (a[(y * w + x) * 4 + 3] && !a[((y - 1) * w + x) * 4 + 3]) { if (Math.sin(x * 0.21) + Math.sin(x * 0.067) > 0.35) { const l = 2 + r() * 5 | 0; R(q, "#2f7042", x, y, 1, l); R(q, "#7cc04e", x, y, 1, 1); } break; }
    const cr = mkC(40, 26), z = cr.getContext("2d"); R(z, "#c98a2b", 5, 17, 30, 6); R(z, "#ffe27a", 5, 17, 30, 1); [[5, 9], [12, 6], [18, 14], [25, 6], [32, 9]].forEach(([x, l]) => { for (let i = 0; i < l; i++) R(z, i > l - 3 ? "#fff0b0" : "#e8a92e", x + i * 0.1, 17 - i, Math.max(1, 4 - i * 0.25) | 0, 1); }); R(z, "#e2445c", 18, 19, 4, 3); R(z, "#8dffd0", 9, 19, 2, 2); R(z, "#8dffd0", 29, 19, 2, 2); finish(cr, 18); q.drawImage(cr, w / 2 - 20, 4);
    const sy = 108; line(q, "#05070b", 24, sy, w - 24, sy, 4); line(q, "#8fb6dc", 46, sy + 1, w - 30, sy + 1, 2); line(q, "#fff", 46, sy + 1, w - 26, sy + 1); R(q, "#e8a92e", 42, sy - 3, 3, 10); R(q, "#7b5230", 28, sy, 14, 4); blob(q, "#e8a92e", 27, sy + 2, 3, 3); return c;
  })());
  g.drawImage(t, 0, 0); const sx = (time * 1.6) % 420 - 60;                         // przesuwający się błysk
  g.globalCompositeOperation = "source-atop"; g.globalAlpha = 0.5; for (let y = 0; y < h; y++) R(g, "#ffffff", sx - y * 0.5, y, 7, 1); g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
  for (let k = 0; k < 9; k++) { const a = (time * 0.006 + k * 0.111) % 1; g.globalAlpha = Math.sin(a * 3.14) * 0.8; R(g, "#8dffd0", (k * 61 + Math.sin(time * 0.02 + k) * 8) % w, h - a * h, k % 3 ? 1 : 2, k % 3 ? 1 : 2); } g.globalAlpha = 1;
}
// kuźnia: kowal kuje Twój aktualny miecz (płótno 300x104)
const bigSmith = (() => { const mk = i => { const c = mkC(92, 92), g = c.getContext("2d"), hx = [74, 60, 70][i], hy = [58, 14, 34][i];
  R(g, "#2b2433", 24, 72, 10, 16); R(g, "#2b2433", 40, 72, 10, 16); R(g, "#4a3a4c", 22, 85, 14, 4); R(g, "#4a3a4c", 40, 85, 15, 4); R(g, "#6b5a6c", 22, 85, 14, 1); R(g, "#6b5a6c", 40, 85, 15, 1);
  blob(g, "#8a5540", 36, 55, 19, 19); blob(g, "#a96c4e", 32, 47, 15, 11); blob(g, "#c48562", 28, 41, 8, 4);
  R(g, "#4d321f", 27, 46, 24, 34); R(g, "#6b4a2c", 40, 46, 11, 34); R(g, "#8a6238", 48, 46, 2, 34); line(g, "#4d321f", 28, 47, 32, 34, 3); line(g, "#4d321f", 48, 47, 43, 34, 3); R(g, "#c98a2b", 20, 63, 33, 4); R(g, "#ffe27a", 20, 63, 33, 1); R(g, "#ffe27a", 40, 62, 6, 6); R(g, "#8d5a1a", 42, 64, 2, 2);
  blob(g, "#a96c4e", 39, 24, 12, 12); blob(g, "#c48562", 41, 21, 9, 7); blob(g, "#c48562", 51, 25, 3, 3); blob(g, "#a96c4e", 29, 25, 3, 4); R(g, "#fff", 44, 20, 4, 3); R(g, "#1a0f10", 46, 20, 2, 3); line(g, "#b5552a", 42, 17, 49, 18, 2);
  for (let y = 0; y < 22; y++) { const w = y < 8 ? 12 : 12 - (y - 8) * 0.6; for (let x = -w; x < w; x++) R(g, ["#9c4420", "#c95f2e", "#e08a4a"][Math.abs(Math.round(x * 0.7 + Math.sin(y * 0.6) * 2)) % 3], 43 + x * 0.95, 28 + y); } R(g, "#7c2f18", 46, 31, 5, 1); 
  for (let y = 0; y < 9; y++) R(g, y < 3 ? "#b32742" : "#8d2038", 27 - y * 0.1, 8 + y, 25, 1); R(g, "#d8566a", 30, 8, 14, 1); line(g, "#8d2038", 28, 14, 19, 20, 4); line(g, "#b32742", 27, 13, 18, 17, 2);
  const ex = (46 + hx) / 2 + (i === 1 ? 8 : -2), ey = (44 + hy) / 2 + 6; line(g, "#8a5540", 44, 43, ex, ey, 9); line(g, "#a96c4e", 44, 42, ex, ey, 5); line(g, "#8a5540", ex, ey, hx, hy, 7); line(g, "#c48562", ex, ey - 1, hx, hy, 3); R(g, "#4d321f", hx - 3, hy - 3, 9, 9);
  const d = i === 1 ? [4, -10] : i === 2 ? [12, -8] : [13, 1]; line(g, "#5a3a22", hx - d[0] * 0.4, hy - d[1] * 0.4, hx + d[0], hy + d[1], 4); const X = hx + d[0], Y = hy + d[1]; if (i === 1) { R(g, "#3b4459", X - 9, Y - 8, 20, 11); R(g, "#8b97ad", X - 9, Y - 8, 20, 3); R(g, "#c9d3e4", X - 9, Y - 8, 20, 1); } else { R(g, "#3b4459", X - 4, Y - 9, 11, 20); R(g, "#8b97ad", X - 4, Y - 9, 4, 20); R(g, "#c9d3e4", X - 4, Y - 9, 1, 20); }
  R(g, "#3a2414", 29, 67, 11, 8); R(g, "#7b5230", 29, 67, 11, 1); R(g, "#c9d3e4", 32, 63, 1, 5); R(g, "#8b97ad", 35, 64, 2, 4); for (let y = 49; y < 79; y += 3) R(g, "#3a2414", 28, y, 1, 1);      // kieszeń z narzędziami, szwy
  R(g, "#e0a43a", 40, 48, 7, 2); R(g, "#ffe27a", 40, 48, 2, 1); R(g, "#c95f2e", 41, 50, 5, 4); R(g, "#e08a4a", 42, 50, 2, 3); R(g, "#e0a43a", 41, 54, 5, 1);        // zaplot brody z obręczami
  line(g, "#5a2a18", 43, 17, 49, 16, 2); R(g, "#7a4a36", 34, 22, 3, 2); R(g, "#7a4a36", 38, 29, 2, 1);                                                                 // brew i sadza
  R(g, "#3a2414", ex - 4, ey - 3, 8, 6); R(g, "#7b5230", ex - 4, ey - 3, 8, 1); R(g, "#e0a43a", ex - 1, ey - 1, 2, 2);                                               // karwasz
  return finish(c, 14); }; return [0, 1, 2].map(mk); })();
const forgeRoom = (() => { const c = mkC(300, 104), g = c.getContext("2d"), r = rng(9); R(g, "#0d0809", 0, 0, 300, 104);
  for (let y = 0; y < 9; y++) for (let x = -1; x < 22; x++) { const bx = x * 15 + (y % 2) * 7, k = clamp(1.3 - Math.hypot(bx - 58, y * 10 - 60) / 175, 0.28, 1.2) * (0.9 + r() * 0.2); R(g, `rgb(${56 * k | 0},${38 * k | 0},${40 * k | 0})`, bx, y * 10, 14, 9); R(g, `rgb(${80 * k | 0},${54 * k | 0},${52 * k | 0})`, bx, y * 10, 14, 1); }
  R(g, "#1c1213", 0, 88, 300, 16); for (let x = 0; x < 300; x += 24) R(g, "#2a1c1c", x + (x % 48 ? 4 : 0), 90, 22, 5); R(g, "#4a3230", 0, 88, 300, 1);
  for (let k = 0; k < 17; k++) { const a = Math.PI * k / 16; R(g, k % 2 ? "#7a6a68" : "#94827c", 52 - Math.cos(a) * 38, 46 - Math.sin(a) * 26, 12, 10); } for (let y = 0; y < 4; y++) { R(g, y % 2 ? "#7a6a68" : "#94827c", 12, 48 + y * 10, 14, 9); R(g, y % 2 ? "#94827c" : "#7a6a68", 90, 48 + y * 10, 14, 9); }
  g.fillStyle = "#0b0607"; for (let y = 28; y < 88; y++) { const hw = y < 56 ? Math.sqrt(Math.max(0, 784 - (56 - y) ** 2)) * 1.12 : 32; g.fillRect(58 - hw, y, hw * 2, 1); }
  R(g, "#3c2416", 232, 26, 60, 4); R(g, "#7b5230", 232, 26, 60, 1); [[238, "#8b97ad"], [252, "#c9a24a"], [268, "#8b97ad"], [282, "#a36f6d"]].forEach(([x, col], i) => { R(g, "#59637a", x, 30, 1, 5); if (i % 2) { R(g, col, x - 4, 35, 9, 5); R(g, "#6b4527", x - 1, 40, 2, 14); } else { line(g, col, x, 35, x, 56, 2); R(g, "#e0a43a", x - 2, 38, 6, 2); } });
  R(g, "#3c2416", 250, 70, 34, 20); R(g, "#6b4527", 252, 70, 30, 18); R(g, "#59637a", 250, 74, 34, 2); R(g, "#59637a", 250, 84, 34, 2); for (let k = 0; k < 4; k++) line(g, ["#c9d3e4", "#8b97ad"][k % 2], 258 + k * 6, 70, 256 + k * 8, 56, 2); return c; })();
function drawForgeScene() {
  const cv = document.getElementById("forgeCanvas"); if (!cv) return; const g = cv.getContext("2d"), t = time % 70, hit = t >= 44 && t < 51, fr = t < 12 ? 0 : t < 20 ? 2 : t < 38 ? 1 : t < 43 ? 2 : 0, col = getAttackColor(), glow = (x, y, w, h, c, a) => { g.globalCompositeOperation = "lighter"; g.globalAlpha = a; g.drawImage(lightSprite(c), x, y, w, h); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; };
  g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.imageSmoothingEnabled = false; g.drawImage(forgeRoom, 0, 0);
  for (let x = 0; x < 58; x++) { const h = (25 + Math.sin(x * 0.7 + time * 0.2) * 5 + Math.sin(x * 0.31 - time * 0.15) * 7 + Math.sin(x * 1.3 + time * 0.31) * 3) * (1 - Math.pow(Math.abs(x - 29) / 33, 2)); R(g, "#8f2415", 29 + x, 88 - h * 1.45, 1, h * 1.45); R(g, "#d9481f", 29 + x, 88 - h * 1.1, 1, h * 1.1); R(g, "#ff8a2c", 29 + x, 88 - h * 0.75, 1, h * 0.75); R(g, "#ffd96a", 29 + x, 88 - h * 0.4, 1, h * 0.4); } for (let k = 0; k < 8; k++) blob(g, k % 2 ? "#3a1a14" : "#5c2418", 34 + k * 7, 88, 5, 4);
  // kowadło na pniu, na nim miecz gracza
  R(g, "#2a1912", 188, 78, 26, 12); R(g, "#5a3a22", 189, 78, 24, 11); R(g, "#7b5230", 189, 78, 6, 11); R(g, "#8f6238", 189, 78, 24, 1); R(g, "#05060c", 178, 60, 50, 19); R(g, "#454f66", 180, 61, 44, 9); R(g, "#c9d3e4", 180, 61, 44, 1); R(g, "#6f7b92", 180, 62, 44, 2); for (let k = 0; k < 10; k++) R(g, "#454f66", 224 + k, 62 + k * 0.3, 1, 6 - k * 0.5); R(g, "#05060c", 178, 70, 10, 9); R(g, "#05060c", 214, 70, 20, 9); R(g, "#454f66", 190, 70, 22, 5); R(g, "#59637a", 184, 75, 34, 4);
  R(g, "#05060c", 160, 55, 76, 6); R(g, "#7b5230", 161, 57, 12, 3); blob(g, "#e0a43a", 161, 58, 2, 2); R(g, "#e0a43a", 173, 53, 3, 10); for (let i = 0; i < 56; i++) { const heat = clamp(1 - Math.abs(i - 24) / 20, 0, 1), th = i > 50 ? 1 : 4; R(g, mix(mix(col, "#ff7a2c", heat * 0.85), "#ffffff", hit ? heat * 0.8 : heat * 0.25), 176 + i, 56, 1, th); } R(g, "#fff", 178, 56, 50, 1);
  g.drawImage(bigSmith[fr], 108, 2);
  if (hit) for (let k = 0; k < 22; k++) { const a = -0.15 - k * 0.135, d = (t - 43) * (2.4 + k % 5 * 0.8); R(g, k % 3 ? "#ffe27a" : "#fff", 201 + Math.cos(a) * d, 55 + Math.sin(a) * d * 0.8 + (t - 43) * (t - 43) * 0.18, k % 2 ? 2 : 1, 1); }
  if (t === 44) tone("square", 1320, 1180, 0.07, 0.05);
  for (let k = 0; k < 9; k++) { const a = (time * 0.011 + k * 0.111) % 1; g.globalAlpha = 1 - a; R(g, "#ffb35c", 42 + (k * 17) % 36 + Math.sin(time * 0.05 + k) * 5, 84 - a * 76, 1 + k % 2, 1); } g.globalAlpha = 1;
  glow(-40, -30, 200, 190, "255,120,40", 0.42 + Math.sin(time * 0.2) * 0.06); glow(168, 26, 66, 60, "255,140,60", 0.45); if (hit) glow(146, 0, 110, 110, "255,225,160", 0.75);
}
function swordImg(s) {                               // każdy miecz ma inny kształt (rysunek w swords.js)
  return pxImg(pxURL("s_" + s.id + s.owned, 72, 24, 3, g => finish(drawBlade(g, s), 12)), 216, s.name);
}
const bar = (v, max) => `<span class="pbar">${Array.from({ length: max }, (x, i) => `<i class="${i < v ? "on" : ""}"></i>`).join("")}</span>`;
const price = (n, can) => `<span class="${can ? "" : "poor"}">${n}</span> ${icon("coin", 18)}`;

// wybór rozdziału strzałkami
function chapterMove(d) { const s = document.getElementById("levelSelect"), v = clamp(+s.value + d, 0, state.unlockedLevel); if (v !== +s.value) { s.value = v; play("click"); } chapterSync(); }
function chapterSync() {
  const s = document.getElementById("levelSelect"), v = +(s.value || 0), L = LEVELS[v], n = L.name.split(". ");
  document.getElementById("chapterName").innerHTML = `<small>ROZDZIAŁ ${n[0]} / ${LEVELS.length}</small>${n[1]}<em>${L.boss ? "Boss: " + L.bossName : "Bez bossa"}</em>`;
  document.getElementById("chPrev").disabled = v <= 0; document.getElementById("chNext").disabled = v >= state.unlockedLevel;
}
function diffMove(d) { const v = clamp((state.difficulty === undefined ? 1 : state.difficulty) + d, 0, DIFFS.length - 1); if (v !== state.difficulty) { state.difficulty = v; play("click"); saveGame(); updateUI(); } diffSync(); }
function diffSync() { const d = D(), i = DIFFS.indexOf(d); document.getElementById("diffName").innerHTML = `<span style="color:${d.c}">${d.name}</span><em>${d.info}</em>`; document.getElementById("dfPrev").disabled = i === 0; document.getElementById("dfNext").disabled = i === DIFFS.length - 1; }
function menuSetup() {
  applySkin(state.skin); applyMotif();
  const lab = { btnForge: ["anvil", "Kuźnia", "C"], btnSkills: ["tree", "Skille", "V"], btnInv: ["sword", "Ekwipunek", "I"], btnLookTop: ["crown", "Wygląd", "L"], btnRestart: ["redo", "Restart", "R"], btnFullscreen: ["full", "Pełny ekran", "F"], btnPause: ["pause", "Pauza", "ESC"] };
  for (const id in lab) document.getElementById(id).innerHTML = `${icon(lab[id][0], 18)}<span>${lab[id][1]}</span><kbd>${lab[id][2]}</kbd>`;
  document.querySelectorAll(".tb").forEach(b => b.innerHTML = icon(b.dataset.i, 64)); const tp = document.getElementById("tPause"); if (tp) tp.innerHTML = icon("pause", 22);
  document.querySelectorAll("[data-icon]").forEach(e => e.insertAdjacentHTML("afterbegin", icon(e.dataset.icon, 22)));
  document.getElementById("chPrev").onclick = () => chapterMove(-1); document.getElementById("chNext").onclick = () => chapterMove(1);
  document.getElementById("dfPrev").onclick = () => diffMove(-1); document.getElementById("dfNext").onclick = () => diffMove(1); diffSync();
  document.getElementById("btnLook").onclick = () => openLook("startModal"); document.getElementById("btnLookTop").onclick = openLookTop;
  // "Nowa gra" pyta, zanim skasuje postęp
  const ng = document.getElementById("btnNewGame"), go = ng.onclick, txt = ng.querySelector("span"); let ask = false;
  ng.onclick = () => { if ((state.unlockedLevel > 0 || state.ng) && !ask) { ask = true; txt.textContent = "Na pewno? Postęp zniknie"; setTimeout(() => { ask = false; txt.textContent = "Nowa gra"; }, 3500); return; } ask = false; txt.textContent = "Nowa gra"; state.ng = 0; go(); };
  window.addEventListener("keydown", e => {           // obsługa menu klawiaturą
    if ((activeModal !== "startModal" && activeModal !== "pauseModal") || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    const B = [...document.querySelectorAll("#" + activeModal + " .menu-btn")], i = B.indexOf(document.activeElement);
    if (e.code === "ArrowDown" || e.code === "KeyS") { B[(i + 1) % B.length].focus(); play("click"); e.preventDefault(); }
    if (e.code === "ArrowUp" || e.code === "KeyW") { B[(i - 1 + B.length) % B.length].focus(); play("click"); e.preventDefault(); }
    if (activeModal === "startModal" && (e.code === "ArrowLeft" || e.code === "ArrowRight")) { chapterMove(e.code === "ArrowLeft" ? -1 : 1); e.preventDefault(); }
  });
}
function pauseInfo() { document.getElementById("btnBackEdit").hidden = !custom; document.getElementById("pauseInfo").innerHTML = `<b>${curL().name}</b><span>${icon("coin", 18)} ${state.coins}</span><span>${icon("crown", 18)} ${player.hp}/${player.maxHp}</span><span style="color:${D().c}">${D().name}</span>${state.ng ? `<span>Nowa Gra +${state.ng}</span>` : ""}`; }
function menuDraw() { if (activeModal === "startModal") drawLogo(); if (activeModal === "skills") drawSkillTree(); if (activeModal === "forge") drawForgeScene(); if (activeModal === "look") drawLook(); if (activeModal === "editorModal") edStep(); }

