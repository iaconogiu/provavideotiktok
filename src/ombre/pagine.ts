import {cl, eo, mix, P, rnd} from '../manifesti/press';
export {cl, eo, mix, P, rnd};
/** Parole come blocchi solidi visti dall'alto. Il foglio misura 2304x1296 (lo schermo ne inquadra 1920x1080). */
export const BW = 2304, BH = 1296, SX = 1536, SY = 864, MAXL = 64;
const CREMA = '#e6dcc8', INK = '#2a2e35', SENAPE = '#c29a52', CRETA = '#a5604a', ARDESIA = '#56636f', PRUGNA = '#5b4d5c', SALVIA = '#7d8a74', PESCA = '#d0a587', POLVERE = '#9fabae', SABBIA = '#d6c7aa', MARE = '#4c6b70';
type Pz = [string, number, string?]; // parola, istante, colore
type Riga = {w: Pz[]; k?: number; W?: number};
export type Foglio = {bg: string; c: string; rows: Riga[]; W?: number; cam: [number, number, number]; /* imbardata, inclinazione, rollio (gradi) */ al?: number};
// un ritornello: SARÀ 0, UN .42, BEAUTIFUL .58, MORNING .98
const R = [9.76, 12.51, 15.26, 20.8, 23.55, 26.32], C = (i: number) => { const s = R[i] - 0.04; return {s, u: s + 0.42, b: s + 0.58, m: s + 0.98}; };
const a = C(0), b = C(1), c = C(2), d = C(3), e = C(4), f = C(5);
export const FOGLI: Foglio[] = [
  {bg: ARDESIA, c: CREMA, cam: [4, 20, 0], rows: [{w: [['100', 0], ['MILA', 0.1]], k: 0.8}, {w: [['GIRI', 0.42, SENAPE]], k: 1.3}]},
  {bg: CRETA, c: CREMA, cam: [-7, 24, 0], rows: [{w: [['E', 0.87], ['NON', 0.97], ['È', 1.08]]}, {w: [['MICA', 1.2, INK]], k: 1.25}, {w: [['SOLO', 1.5], ['QUESTO', 1.8]], k: 0.8}]},
  {bg: PRUGNA, c: PESCA, cam: [10, 28, -4], rows: [{w: [['YO', 2.93]]}]},
  {bg: SALVIA, c: CREMA, cam: [-5, 22, 0], rows: [{w: [['PERÒ', 4.6], ['NON', 4.98]], k: 0.9}, {w: [['VUOI', 5.2]]}, {w: [['DIRLE', 5.42, INK]], k: 1.1}]},
  {bg: SENAPE, c: INK, cam: [6, 24, 0], rows: [{w: [['NON', 5.78], ['HO', 5.96]], k: 1.1}, {w: [['SO', 6.16, CREMA], ['O', 6.72, CREMA], ['O', 7.48, CREMA], ['O', 8.18, CREMA], ['LDI', 8.7, CREMA]], k: 0.9, W: 1700}], al: 1},
  {bg: MARE, c: CREMA, cam: [-6, 22, 0], rows: [{w: [['SARÀ', a.s], ['UN', a.u]], k: 0.8}, {w: [['BEAUTIFUL', a.b, SENAPE]]}, {w: [['MORNING', a.m]], k: 1.1}]},
  {bg: PESCA, c: INK, cam: [8, 26, 0], rows: [{w: [['SARÀ', b.s], ['UN', b.u]], k: 1.1}, {w: [['BEAUTIFUL', b.b, CRETA]]}]},
  {bg: ARDESIA, c: CREMA, cam: [-8, 26, -5], rows: [{w: [['MORNING', b.m]]}, {w: [['MORNING', 13.73, PESCA]]}, {w: [['MORNING', 14.42, SENAPE]]}]},
  {bg: SABBIA, c: CRETA, cam: [5, 22, 0], rows: [{w: [['SARÀ', c.s]], k: 1.2}, {w: [['UN', c.u, MARE], ['BEAUTIFUL', c.b, MARE]], k: 0.8}, {w: [['MORNING', c.m, CRETA]], k: 1.1}]},
  {bg: PRUGNA, c: CREMA, cam: [-9, 26, 4], rows: [{w: [['YEAH', 17.86]]}]},
  {bg: SENAPE, c: INK, cam: [9, 26, -4], rows: [{w: [['YEAH', 18.51]]}]},
  {bg: CRETA, c: CREMA, cam: [-4, 22, 3], rows: [{w: [['YEAH', 19.22]]}, {w: [['YEAH', 19.56, PESCA]]}]},
  {bg: POLVERE, c: INK, cam: [7, 24, 0], rows: [{w: [['SARÀ', d.s], ['UN', d.u]], k: 0.8}, {w: [['BEAUTIFUL', d.b, CREMA]]}, {w: [['MORNING', d.m, CREMA]], k: 1.1}]},
  {bg: SALVIA, c: CREMA, cam: [-8, 26, 4], rows: [{w: [['SARÀ', e.s], ['UN', e.u]], k: 1.1}, {w: [['BEAUTIFUL', e.b, INK]]}]},
  {bg: PESCA, c: CRETA, cam: [7, 26, 5], rows: [{w: [['MORNING', e.m]]}, {w: [['MORNING', 24.78, INK]]}, {w: [['MORNING', 25.46, CREMA]]}]},
  {bg: '#d9bf85', c: INK, cam: [-5, 22, 0], rows: [{w: [['SARÀ', f.s], ['UN', f.u]], k: 0.8}, {w: [['BEAUTIFUL', f.b, CRETA]]}, {w: [['MORNING', f.m, CRETA]], k: 1.1}]},
  {bg: '#e0d0ac', c: CRETA, cam: [6, 24, 0], rows: [{w: [['BEAUTIFUL', 28.9]]}, {w: [['BEAUTIFUL', 29.6, INK]]}, {w: [['MORNING', 30.28]], k: 1.2}]},
  {bg: '#e6dabd', c: INK, cam: [0, 20, 0], rows: [{w: [['22SIMBA', 31.15]], W: 1150}]},
];
export type Let = {ch: string; x: number; w: number; t: number; c: string; i: number};
export type Impag = {f: Foglio; t0: number; L: Let[]; base: {y: number; h: number; n0: number; n1: number}[]; wx: number; wy: number};
const CAP = 0.795;
export class Tipografo {
  cv = document.createElement('canvas'); c: CanvasRenderingContext2D;
  constructor() { this.cv.width = SX; this.cv.height = SY; this.c = this.cv.getContext('2d', {willReadFrequently: true})!; }
  lay(f: Foglio): Impag {
    const c = this.c; c.setTransform(1, 0, 0, 1, 0, 0); c.font = '400 200px Bowlby'; c.fontKerning = 'none'; const u = 200 * CAP, G = 0.08, SP = 0.42, wd = (s: string) => c.measureText(s).width / u;
    const rw = (r: Riga) => r.w.reduce((a, [w]) => a + [...w].reduce((x, l) => x + wd(l) + G, -G), 0) + r.w.slice(1).reduce((a, [w]) => a + (/^(O|LDI)$/.test(w) ? G : SP), 0);
    const gap = 62, H = 850 - gap * (f.rows.length - 1), tk = f.rows.reduce((a, r) => a + (r.k ?? 1), 0), hs = f.rows.map((r) => Math.min((r.W ?? f.W ?? 1560) / rw(r), (H * (r.k ?? 1)) / tk * 1.25)), sc = Math.min(1, H / hs.reduce((a, b) => a + b, 0));
    let y = BH / 2 - (hs.reduce((a, b) => a + b * sc, 0) + gap * (f.rows.length - 1)) / 2 + (/[ÀÈÒ]/.test(f.rows[0].w.map((q) => q[0]).join('')) ? 24 : 0); const L: Let[] = [], base: Impag['base'] = [];
    f.rows.forEach((r, ri) => { const h = hs[ri] * sc; let x = BW / 2 - (rw(r) * h) / 2; const n0 = L.length; r.w.forEach(([w, t, col], wi) => { if (wi) x += (/^(O|LDI)$/.test(w) ? G : SP) * h; [...w].forEach((ch, k) => { const q = wd(ch) * h; L.push({ch, x, w: q, t: t + k * 0.006, c: col ?? f.c, i: L.length}); x += q + (k < w.length - 1 ? G * h : 0); }); }); base.push({y: y + h, h, n0, n1: L.length}); y += h + gap; });
    return {f, t0: L[0].t - 0.09, L, base, wx: L[0].x + 200, wy: base[0].y - base[0].h / 2};
  }
  /** distanza dal bordo delle lettere (px del foglio, negativa dentro) e numero della lettera */
  campo(m: Impag): {sd: Float32Array; id: Uint8Array} {
    const c = this.c, k = SX / BW; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, SX, SY); c.setTransform(k, 0, 0, k, 0, 0); c.fillStyle = '#fff'; c.textBaseline = 'alphabetic'; c.fontKerning = 'none';
    for (const b of m.base) { c.font = `400 ${b.h / CAP}px Bowlby`; for (let i = b.n0; i < b.n1; i++) c.fillText(m.L[i].ch, m.L[i].x, b.y); }
    const px = c.getImageData(0, 0, SX, SY).data, N = SX * SY, INF = 1e12, o = new Float64Array(N), n = new Float64Array(N), id = new Uint8Array(N), sd = new Float32Array(N);
    for (let i = 0; i < N; i++) { const a = px[i * 4] / 255; o[i] = a === 1 ? 0 : a === 0 ? INF : Math.max(0, 0.5 - a) ** 2; n[i] = a === 1 ? INF : a === 0 ? 0 : Math.max(0, a - 0.5) ** 2; }
    edt(o); edt(n); for (let i = 0; i < N; i++) sd[i] = (Math.sqrt(o[i]) - Math.sqrt(n[i])) / k;
    for (let j = 0; j < SY; j++) { const y = (j + 0.5) / k; let b = m.base[0]; for (let q = 1; q < m.base.length; q++) if (y > m.base[q - 1].y + 16) b = m.base[q]; let l = b.n0; for (let i = 0; i < SX; i++) { const x = (i + 0.5) / k; while (l + 1 < b.n1 && x > (m.L[l].x + m.L[l].w + m.L[l + 1].x) / 2) l++; id[j * SX + i] = l; } }
    return {sd, id};
  }
}
function edt(g: Float64Array) { const M = Math.max(SX, SY), f = new Float64Array(M), v = new Uint16Array(M), z = new Float64Array(M + 1); for (let x = 0; x < SX; x++) e1(g, x, SX, SY, f, v, z); for (let y = 0; y < SY; y++) e1(g, y * SX, 1, SX, f, v, z); }
function e1(g: Float64Array, o: number, s: number, n: number, f: Float64Array, v: Uint16Array, z: Float64Array) {
  v[0] = 0; z[0] = -1e20; z[1] = 1e20; f[0] = g[o]; for (let q = 1, k = 0, r = 0; q < n; q++) { f[q] = g[o + q * s]; const q2 = q * q; let u: number; do { r = v[k]; u = (f[q] - f[r] + q2 - r * r) / (q - r) / 2; } while (u <= z[k] && --k > -1); k++; v[k] = q; z[k] = u; z[k + 1] = 1e20; }
  for (let q = 0, k = 0; q < n; q++) { while (z[k + 1] < q) k++; const r = v[k]; g[o + q * s] = f[r] + (q - r) * (q - r); }
}
