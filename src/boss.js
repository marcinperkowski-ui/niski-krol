
// ---------- BOSSOWIE: każdy ma własny wygląd i własne ataki ----------
// fr: klatka ruchu 0-3, p: poza (0 spokojna, 1 atak). Płótno 96x84, stopy w punkcie (48, 82), postać patrzy w prawo.
const BOSS_ART = {
  "Mszarnik"(g, a, p) {                              // kamienny garb porośnięty lasem, wielkie pięści
    const b = Math.round(Math.sin(a)), S = ["#26312f", "#3c4b45", "#5a6d60", "#82957c"], M = ["#1f4a2c", "#3a7a3a", "#7cc04e"], f = p ? -24 : 0;
    blob(g, S[0], 20, 66 + f + b, 10, 9); blob(g, S[1], 19, 64 + f + b, 8, 7); line(g, S[0], 22, 60 + f, 32, 46, 8);
    R(g, S[0], 32, 70, 11, 12); R(g, S[0], 54, 70, 11, 12); R(g, S[2], 33, 70, 4, 12); R(g, S[2], 55, 70, 4, 12);
    blob(g, S[0], 46, 53 + b, 24, 20); blob(g, S[1], 45, 50 + b, 21, 17); blob(g, S[2], 41, 45 + b, 13, 9);
    [[30, 54, 40, 60], [40, 60, 44, 70], [56, 42, 62, 54]].forEach(l => line(g, S[0], l[0], l[1] + b, l[2], l[3] + b)); 
    for (let k = 0; k < 44; k++) { const t = k / 43, x = 24 + t * 42, y = 50 - Math.sin(t * 3.1) * 19 + b; R(g, M[0], x, y, 2, 7 + (k * 7 % 5)); R(g, M[1], x, y - 1, 2, 4 + (k * 3 % 3)); if (k % 2) R(g, M[2], x, y - 2, 2, 2); }
    [[34, 30, 15], [45, 27, 20], [55, 33, 12]].forEach(([x, y, h], k) => { line(g, "#5b4128", x, y + b, x + Math.sin(a + k) * 1.5, y - h + b, 2); blob(g, M[0], x, y - h + b, 8, 5.5); blob(g, M[1], x - 1, y - h - 2 + b, 6.5, 4); blob(g, M[2], x - 2, y - h - 3 + b, 3.5, 1.6); });
    blob(g, S[0], 66, 58 + b, 10, 9); blob(g, S[2], 66, 56 + b, 8, 6.5); R(g, "#0b1110", 62, 55 + b, 13, 5); R(g, "#d9ff8a", 64, 56 + b, 3, 3); R(g, "#d9ff8a", 70, 56 + b, 3, 3); R(g, S[0], 63, 63 + b, 11, 1); R(g, S[3], 65, 64 + b, 2, 3); R(g, S[3], 70, 64 + b, 2, 3); for (let k = 0; k < 5; k++) R(g, M[k % 3], 61 + k * 3, 66 + b, 2, 4 + k % 3 * 2);
    line(g, S[1], 58, 50, 78, 60 + f, 9); blob(g, S[0], 82, 68 + f - b, 11, 10); blob(g, S[2], 81, 66 + f - b, 9, 7.5); [76, 81, 86].forEach(x => R(g, S[0], x, 66 + f - b, 1, 8)); blob(g, M[1], 78, 60 + f - b, 5, 2);
  },
  "Ignaroth"(g, a, p) {                              // rozżarzone serce w klatce z żeber skały, dół spływa lawą
    const b = Math.round(Math.sin(a) * 2), S = ["#1f1114", "#3a1d1c", "#5c2d26"], F = ["#b5321c", "#ff7a2c", "#ffc04a", "#fff3c0"];
    for (let y = 0; y < 26; y++) { const w = 13 - y * 0.2 + Math.sin(y * 0.5 + a) * 2 + (y > 18 ? (y - 18) * 2 : 0); R(g, F[0], 48 - w, 56 + y, w * 2 | 0, 1); R(g, F[1], 48 - w * 0.7, 56 + y, w * 1.4 | 0, 1); if (y % 5 < 3) R(g, F[2], 48 - w * 0.3 + Math.sin(y + a) * 3, 56 + y, w * 0.5 | 0, 1); }
    blob(g, F[0], 48, 46 + b, 15, 14); blob(g, F[1], 48, 46 + b, 12, 11); const q = 6 + Math.sin(a * 2) * 1.2 + p * 2; blob(g, F[2], 48, 46 + b, q + 2, q + 2); blob(g, F[3], 48, 46 + b, q - 1, q - 1);
    for (let k = 0; k < 4; k++) [-1, 1].forEach(o => { line(g, S[1], 48 + o * 3, 34 + k * 6 + b, 48 + o * 16, 38 + k * 6 + b, 3); line(g, S[2], 48 + o * 16, 38 + k * 6 + b, 48 + o * 11, 43 + k * 6 + b, 3); }); R(g, S[1], 46, 32 + b, 4, 28);
    blob(g, S[0], 28, 35 + b, 9, 7); blob(g, S[2], 27, 33 + b, 7, 4); blob(g, S[0], 68, 35 + b, 9, 7); blob(g, S[2], 68, 33 + b, 7, 4);
    [[24, -1], [72, 1]].forEach(([x, o]) => { const hx = x + o * (p ? 8 : 5), hy = p ? 12 : 60 + b; line(g, S[1], x, 38 + b, x + o * 8, p ? 26 : 50, 5); line(g, F[1], x + o * 8, p ? 26 : 50, hx, hy, 5); blob(g, S[1], hx + 2, hy, 6, 6); blob(g, F[1], hx + 2, hy, 3.5, 3.5); if (p) blob(g, F[3], hx + 2, hy - 1, 4, 4); });
    blob(g, S[0], 49, 24 + b, 10, 9); blob(g, S[2], 49, 22 + b, 8, 6); R(g, "#120709", 45, 22 + b, 13, 6); R(g, F[2], 47, 23 + b, 4, 3); R(g, F[2], 54, 23 + b, 3, 3); for (let k = 0; k < 5; k++) R(g, F[1], 46 + k * 2.4, 29 + b + k % 2, 1, 3);
    for (let k = -5; k <= 5; k++) { const h = 16 - Math.abs(k) * 1.6 + Math.sin(a * 2 + k * 1.7) * 3; for (let i = 0; i < h; i++) R(g, F[i < h * 0.35 ? 2 : i < h * 0.7 ? 1 : 0], 48 + k * 1.8 - i * 0.35, 16 + b - i, 2, 1); }
  },
  "Lamentor"(g, a, p) {                              // smukły rycerz z lancą, tarczą i mokrym pióropuszem
    const b = Math.round(Math.sin(a)), s = p ? 5 : Math.round(Math.sin(a) * 3), S = ["#182238", "#2f4568", "#5d80ab", "#b9d8f2"];
    for (let y = 0; y < 42; y++) { const w = 4 + y * 0.28; for (let x = 0; x < w; x++) if (y < 34 || (x * 3 + y) % 5 > y - 37) R(g, x < w * 0.4 ? "#14294a" : "#23457a", 40 - x + Math.sin(y * 0.2 + a) * y * 0.05 - (p ? y * 0.25 : 0), 32 + y + b); }
    line(g, S[0], 43, 60, 40 - s, 80, 5); line(g, S[1], 50, 60, 53 + s, 80, 5); R(g, S[2], 39 - s, 79, 9, 3); R(g, S[2], 52 + s, 79, 9, 3); R(g, S[2], 51 + s * 0.5, 67, 6, 4);
    for (let y = 0; y < 28; y++) { const w = 9 - Math.abs(y - 8) * 0.22; for (let x = -w; x < w; x++) R(g, S[x < -w * 0.4 ? 0 : x < w * 0.4 ? 1 : 2], 47 + x, 34 + y + b); } for (let y = 40; y < 60; y += 5) R(g, S[0], 39, y + b, 17, 1); R(g, "#c9a24a", 39, 55 + b, 17, 2); R(g, S[3], 50, 37 + b, 2, 12);
    blob(g, S[0], 38, 36 + b, 6, 5); blob(g, S[2], 55, 36 + b, 6, 5); blob(g, S[3], 56, 34 + b, 3, 1.5);
    blob(g, S[1], 48, 24 + b, 8, 9); blob(g, S[2], 49, 21 + b, 6.5, 6); R(g, "#060a14", 48, 23 + b, 9, 3); R(g, "#bfeaff", 52, 23 + b, 3, 2); line(g, S[3], 49, 14 + b, 57, 27 + b); R(g, S[0], 50, 28 + b, 6, 1); R(g, S[0], 50, 30 + b, 6, 1);
    for (let k = 0; k < 26; k++) { const h = 6 - k * 0.15; R(g, k % 4 === 0 ? "#bfeaff" : k % 2 ? "#4f7fc9" : "#3560a5", 47 - k * 0.85, 12 + b + Math.pow(k / 12, 2) * 5 + Math.sin(a + k * 0.3) * 1.5, 2, h); }
    const ly = p ? 47 : 44, lx = p ? 96 : 84, l0 = p ? 46 : 34; line(g, "#0a1220", l0, ly + 4 + b, lx, p ? ly : 14, 3); line(g, "#8a6a3c", l0, ly + 3 + b, lx - 14, p ? ly : 22, 3); line(g, S[3], lx - 18, p ? ly : 25, lx - 2, p ? ly : 14, 3); line(g, "#fff", lx - 14, p ? ly : 23, lx - 1, p ? ly : 13);
    for (let y = 0; y < 24; y++) { const w = y < 14 ? 7 : 7 - (y - 14) * 0.7; R(g, S[0], 60 - w, 42 + y + b, w * 2, 1); R(g, S[1], 61 - w, 42 + y + b, Math.max(0, w * 2 - 2), 1); } [[60, 47], [57, 53], [63, 53]].forEach(([x, y]) => { R(g, "#8fd0ff", x, y + b, 2, 4); R(g, "#8fd0ff", x - 1, y + 2 + b, 4, 3); });
  },
  "Szronogrom"(g, a, p) {                            // czworonożny kolos z lasem kryształów na grzbiecie
    const b = Math.round(Math.sin(a)), s = Math.sin(a) * 3, S = ["#1c3550", "#30587e", "#5d93b8", "#a9dcf0"], hd = p ? 6 : 0;
    [[24, s], [38, -s], [58, s], [70, -s]].forEach(([x, o], k) => { line(g, k % 2 ? S[0] : S[1], x, 60, x + o, 78, 9); R(g, S[2], x + o, 78, 11, 4); [0, 4, 8].forEach(q => R(g, "#e8fbff", x + o + q, 80, 2, 2)); });
    const cry = (x, y, h, w, t) => { for (let i = 0; i < h; i++) { const ww = Math.max(1, Math.round(w * Math.min(1, (h - i) / (h * 0.45)))), xx = x + t * i - ww / 2; R(g, S[1], xx, y - i, ww, 1); R(g, S[3], xx, y - i, Math.max(1, ww * 0.55 | 0), 1); R(g, "#fff", xx, y - i, 1, 1); } };
    [[20, 48, 20, 6, -0.5], [28, 44, 30, 8, -0.3], [38, 42, 38, 9, -0.1], [48, 42, 34, 9, 0.08], [57, 45, 25, 7, 0.25], [33, 45, 18, 6, 0], [44, 46, 20, 7, 0.2]].forEach(([x, y, h, w, t]) => cry(x, y + b, h + p * 3, w, t));
    blob(g, S[0], 44, 56 + b, 30, 15); blob(g, S[1], 44, 53 + b, 28, 12); blob(g, S[2], 42, 48 + b, 20, 6); for (let k = 0; k < 9; k++) R(g, "#e8fbff", 18 + k * 6, 66 + b, 2, 3 + k * 5 % 6);
    blob(g, S[0], 76, 56 + b + hd, 12, 11); blob(g, S[1], 76, 54 + b + hd, 10, 8.5); blob(g, S[2], 74, 49 + b + hd, 7, 3); R(g, "#081422", 76, 52 + b + hd, 10, 4); R(g, "#fff", 79, 53 + b + hd, 3, 2); R(g, "#8fe3ff", 79, 54 + b + hd, 3, 1);
    line(g, "#e8fbff", 72, 47 + b + hd, 80, 37 + b + hd * 2, 4); line(g, S[3], 80, 37 + b + hd * 2, 92, 38 + b + hd * 2, 3); line(g, "#fff", 88, 38 + b + hd * 2, 95, 41 + b + hd * 2); R(g, "#e8fbff", 80, 62 + b + hd, 2, 4); R(g, "#e8fbff", 85, 61 + b + hd, 2, 4);
  },
  "Nićmora"(g, a, p) {                               // pajęcza królowa w porcelanowej masce
    const b = Math.round(Math.sin(a)), S = ["#1d1029", "#3c2054", "#6a3c8a", "#b083cf"];
    for (let k = 0; k < 8; k++) { const o = k < 4 ? -1 : 1, q = k % 4, s = Math.sin(a + k * 1.3) * 3, kx = 50 + o * (16 + q * 6), ky = (p && q === 3 ? 4 : 18 + q * 5) + s * 0.5, fx = 50 + o * (22 + q * 8), fy = p && q === 3 && o > 0 ? 24 : 82; line(g, S[0], 50 + o * 6, 52 + b, kx, ky, 4); line(g, S[2], 50 + o * 6, 51 + b, kx, ky, 1); line(g, S[0], kx, ky, fx + s, fy, 3); line(g, S[2], kx + 1, ky, fx + s + 1, fy, 1); }
    blob(g, S[0], 34, 48 + b, 20, 17); blob(g, S[1], 33, 45 + b, 17, 13); blob(g, S[2], 29, 38 + b, 9, 4.5); [[26, 48], [36, 44], [32, 55]].forEach(([x, y]) => { blob(g, "#e2c45a", x, y + b, 3.2, 3.2); blob(g, "#b3203c", x, y + b, 1.6, 1.6); }); line(g, "#e2c45a", 18, 50 + b, 46, 56 + b);
    blob(g, S[0], 56, 54 + b, 10, 9); blob(g, S[1], 57, 52 + b, 8, 6);
    for (let k = 0; k < 10; k++) line(g, k % 2 ? "#e9e4f4" : "#b9b2cf", 60 - k * 0.6, 34 + b, 50 - k * 1.4 + Math.sin(a + k) * 1.5, 54 + b + k, 1);
    blob(g, "#b9b2cf", 65, 43 + b, 8, 11); blob(g, "#f5f1fb", 66, 41 + b, 7, 9.5); R(g, "#1a0d20", 64, 38 + b, 3, 4); R(g, "#1a0d20", 70, 38 + b, 3, 4); R(g, "#ff5d8f", 65, 39 + b, 1, 2); R(g, "#ff5d8f", 71, 39 + b, 1, 2); line(g, "#b3203c", 65, 42 + b, 65, 47 + b); line(g, "#b3203c", 71, 42 + b, 71, 46 + b); R(g, "#b3203c", 67, 48 + b, 3, 1);
    [[60, 33, 57, 24], [64, 31, 63, 20], [69, 31, 71, 20], [73, 33, 77, 25]].forEach(l => line(g, "#e2c45a", l[0], l[1] + b, l[2], l[3] + b, 2)); R(g, "#e2c45a", 60, 32 + b, 14, 2); R(g, "#ff5d8f", 66, 31 + b, 2, 2);
    line(g, "#f5f1fb", 63, 52 + b, 65, 58 + b, 2); line(g, "#f5f1fb", 70, 51 + b, 69, 58 + b, 2);
  },
  "Topielnik"(g, a, p) {                             // widmo topielca z latarnią, zamiast nóg wodorosty
    const b = Math.round(Math.sin(a) * 2), S = ["#0f2c3c", "#1f5a6c", "#3f98a0", "#9be6da"];
    for (let k = 0; k < 7; k++) { const x0 = 36 + k * 4, L = 22 + (k * 7 % 10); for (let i = 0; i < L; i++) { const x = x0 + Math.sin(i * 0.25 + a + k) * i * 0.2, w = Math.max(1, Math.round(4 * (1 - i / L))); R(g, S[k % 3], x, 56 + i + b, w, 1); if (i % 6 === 3) R(g, "#4c8a4e", x - 2, 56 + i + b, 2, 1); } }
    for (let y = 0; y < 36; y++) { const w = 9 + y * 0.22 + Math.sin(y * 0.4 + a); for (let x = -w; x < w; x++) if (y < 30 || (x * 5 + 60 + y | 0) % 6 > y - 32) R(g, S[x < -w * 0.4 ? 0 : x < w * 0.35 ? 1 : 2], 48 + x, 28 + y + b); }
    for (let y = 36; y < 56; y += 5) { line(g, "#d8e8d8", 43, y + b, 52, y + 2 + b); } 
    blob(g, S[0], 48, 22 + b, 12, 13); blob(g, S[1], 47, 18 + b, 10, 9); blob(g, S[2], 44, 12 + b, 5, 2.5); blob(g, "#04090f", 52, 24 + b, 7.5, 8); blob(g, "#cfe6dc", 53, 25 + b, 5.5, 6.5); R(g, "#04090f", 50, 22 + b, 3, 4); R(g, "#04090f", 55, 22 + b, 3, 4); R(g, "#7fffe9", 51, 23 + b, 2, 2); R(g, "#7fffe9", 56, 23 + b, 2, 2); R(g, "#04090f", 52, 28 + b, 4, p ? 5 : 2);
    line(g, S[2], 56, 36 + b, p ? 78 : 70, p ? 26 : 42 + b, 3); line(g, "#cfe6dc", p ? 78 : 70, p ? 26 : 42 + b, p ? 82 : 73, p ? 24 : 44 + b, 3); const lx = p ? 80 : 70, ly = p ? 28 : 46 + b; line(g, "#8a6a3c", lx + 2, ly, lx + 2, ly + 5); R(g, "#8a6a3c", lx - 3, ly + 5, 11, 2); R(g, "#baffec", lx - 2, ly + 7, 9, 9); R(g, "#fff", lx + 1, ly + 9, 3, 5); R(g, "#8a6a3c", lx - 3, ly + 16, 11, 2); R(g, "#8a6a3c", lx + 6, ly + 7, 1, 9);
    line(g, S[1], 40, 36 + b, 28, 50 + b, 3); line(g, "#cfe6dc", 28, 50 + b, 24, 56 + b, 2); for (let k = 0; k < 6; k++) R(g, k % 2 ? "#6b7486" : "#9aa4b5", 30 - k, 40 + k * 4 + b, 3, 3);
  },
  "Popiołomir"(g, a, p) {                            // spalony władca: żarzące się skrzydła z popiołu i topór
    const b = Math.round(Math.sin(a)), s = Math.round(Math.sin(a) * 3), S = ["#17141a", "#332e36", "#5d5560", "#968b90"], F = ["#b5321c", "#ff7a2c", "#ffd27a"], up = p ? -10 : 0;
    [-1, 1].forEach(o => { for (let k = 0; k < 6; k++) { const ex = 48 + o * (20 + k * 4.5), ey = 14 + k * 9 + up + Math.sin(a + k * 0.5) * 2; line(g, S[k % 2 ? 1 : 0], 48 + o * 7, 36 + b, ex, ey, 4); line(g, F[0], 48 + o * 10, 36 + k + b, ex, ey + 4, 1); if (k % 2) R(g, F[1], ex, ey, 2, 3); } });
    line(g, S[0], 43, 62, 41 - s, 80, 6); line(g, S[1], 50, 62, 52 + s, 80, 6); R(g, S[2], 39 - s, 79, 10, 3); R(g, S[2], 51 + s, 79, 10, 3);
    for (let y = 0; y < 32; y++) { const w = 12 - Math.abs(y - 6) * 0.15; for (let x = -w; x < w; x++) R(g, S[x < -w * 0.4 ? 0 : x < w * 0.5 ? 1 : 2], 48 + x, 33 + y + b); } [[42, 38, 46, 48], [46, 48, 43, 58], [52, 40, 50, 52], [50, 52, 55, 62]].forEach(l => { line(g, F[0], l[0], l[1] + b, l[2], l[3] + b, 2); line(g, F[2], l[0], l[1] + b, l[2], l[3] + b); });
    blob(g, S[1], 34, 36 + b, 8, 6); blob(g, S[2], 33, 34 + b, 6, 3.5); blob(g, S[1], 63, 36 + b, 8, 6); blob(g, S[3], 64, 34 + b, 5, 2.5); [[30, 30], [35, 28], [62, 28], [67, 30]].forEach(([x, y]) => line(g, S[3], x, y + 3 + b, x, y - 4 + b, 2));
    blob(g, S[0], 49, 22 + b, 9, 10); blob(g, S[2], 50, 19 + b, 7, 6.5); R(g, "#080609", 49, 20 + b, 9, 5); R(g, F[1], 50, 21 + b, 3, 3); R(g, F[1], 55, 21 + b, 2, 3); for (let k = 0; k < 4; k++) R(g, S[3], 49 + k * 2.3, 28 + b, 1, 4);
    [[-1, 42], [1, 56]].forEach(([o, x]) => { line(g, S[2], x, 15 + b, x + o * 8, 10 + b, 3); line(g, S[3], x + o * 8, 10 + b, x + o * 7, 0 + b, 2); }); [44, 49, 54].forEach((x, k) => R(g, k === 1 ? F[2] : F[1], x, 9 + b - (k === 1 ? 3 : 0), 2, 6));
    const hx = p ? 66 : 70, hy = p ? 24 : 56; line(g, S[1], 64, 40 + b, hx, hy, 5); if (p) { line(g, "#6b4a2c", 60, 34, 84, 2, 3); for (let i = 0; i < 18; i++) { R(g, S[2], 66 + i * 1.1, 0 + i * 0.4, 3, 12 - i * 0.2); } line(g, F[1], 66, 0, 88, 8, 2); } else { line(g, "#6b4a2c", 72, 24, 72, 80, 3); for (let y = 0; y < 22; y++) { const w = 13 - Math.abs(y - 11) * 0.35; R(g, S[2], 74, 24 + y, w, 1); R(g, F[1], 74 + w - 2, 24 + y, 2, 1); } }
  },
  "Wszebór Pusty"(g, a, p) {                         // pierwszy król: pusta zbroja, pęknięta korona, wielki miecz
    const b = Math.round(Math.sin(a) * 1.5), S = ["#0c0913", "#231a33", "#443261", "#7d62a6"], G = ["#8d6a2a", "#e0b04a", "#fff0b0"];
    for (let y = 0; y < 52; y++) { const q = y / 51, w = 7 + q * 13, sh = Math.sin(y * 0.15 + a) * q * 2 - q * 4; for (let x = -w; x < w; x++) { if (y > 38 && (x * 5 + 90 | 0) % 8 < (y - 38) * 0.6) continue; R(g, S[x < -w * 0.5 ? 0 : x < w * 0.1 ? 1 : x < w * 0.7 ? 2 : 3], 47 + x + sh, 30 + y + b); } } for (let k = 0; k < 5; k++) line(g, S[0], 44 + k * 2, 44 + b, 34 + k * 6, 76 + b);
    R(g, G[0], 38, 46 + b, 19, 3); R(g, G[1], 38, 46 + b, 19, 1); R(g, G[2], 46, 45 + b, 4, 5); blob(g, "#050308", 49, 58 + b, 4, 8); blob(g, "#c9a2ff", 49, 58 + b, 1.5 + Math.sin(a) * 0.6, 4);
    blob(g, S[1], 36, 34 + b, 7, 6); blob(g, G[0], 36, 31 + b, 6, 2.5); blob(g, S[2], 58, 34 + b, 7, 6); blob(g, G[1], 58, 31 + b, 6, 2.5);
    blob(g, S[1], 48, 20 + b, 9.5, 11); blob(g, S[2], 47, 16 + b, 8, 7); blob(g, "#030206", 51, 22 + b, 7, 8); R(g, "#e6d4ff", 49, 19 + b, 2, 5); R(g, "#e6d4ff", 54, 19 + b, 2, 5); R(g, "#c9a2ff", 49, 24 + b, 1, 4); R(g, "#c9a2ff", 55, 24 + b, 1, 3);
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
      R(g, "#ffffff", x0 + (k ? 3 : 5), yy + 3, 1, 1); line(g, "#0a0614", x0 - 1, yy - 1 + (k ? 4 : 0), x0 + 9, yy - 1 + (k ? 0 : 4), 2); });        // brwi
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
  const f = [0, 1, 2, 3, 4, 5].map(i => { const c = mkC(96, 94), q = c.getContext("2d"); q.translate(0, 10); BOSS_ART[n](q, i / 4 * Math.PI * 2, i > 3 ? 1 : 0); return finish(c, 22); });
  return bossCache[n] = { f, w: f.map(white) };
}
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
function drawBoss(b) {
  const S = bossSprites(b.name), B = BOSS[b.name], cx = b.x + b.w / 2, fr = b.pose ? 4 + (time >> 3) % 2 : (time >> (b.rage ? 2 : 3)) % 4;
  if (b.thread) R(ctx, "#e9e4f4", cx, 0, 1, b.y + 6);
  ctx.globalAlpha = b.alpha * 0.8; shadowAt(cx, GROUND_BASE - 1, b.w + 12); ctx.globalAlpha = b.alpha;
  const sh = b.pose && b.stun === 0 ? (time % 4 < 2 ? 1 : 0) : 0; ctx.save(); ctx.translate(Math.round(cx) + sh, Math.round(b.y + b.h + 2)); ctx.scale(b.dir, b.thread && b.st === "ceiling" && b.t < 114 ? -1 : 1); if (b.thread && b.t < 114) ctx.translate(0, b.h); ctx.drawImage((b.flash > 6 ? S.w : S.f)[fr], -48, -94); ctx.restore(); ctx.globalAlpha = 1;
  if (b.stun > 0) for (let k = 0; k < 3; k++) { const a = time * 0.12 + k * 2.1; R(ctx, "#ffe27a", cx + Math.cos(a) * 16 - 1, b.y - 6 + Math.sin(a) * 4, 3, 3); }
  if (b.rage && time % 3 === 0) particles.push({ x: b.x + Math.random() * b.w, y: b.y + Math.random() * b.h, vx: 0, vy: -0.9, life: 20, color: "#ff5d6e", size: 1, g: 0, glow: 1 });
  if (b.name === "Błyskomór" && time % 6 === 0 && b.alpha > 0.5) { const k = time / 6 % 5 | 0, X = [24, 35, 48, 61, 72][k], Y = [44, 33, 27, 32, 43][k]; particles.push({ x: cx + (X - 48) * b.dir, y: b.y + b.h - 86 + Y, vx: (X - 48) * 0.012 * b.dir, vy: -0.55, life: 34, color: k % 2 ? "#bff8ea" : "#7fe6cf", size: 1, g: -0.004, glow: 1 }); }
  light(cx, b.y + b.h * 0.4, 88, B.light, 0.85 * b.alpha); light(cx + b.dir * 14, b.y + 10, 40, "255,240,220", 0.4 * b.alpha);
}
