import {AVG, COPY, MAIN, VS, WEAR} from './shaders';
import {BH, BW, CH, CW, Carta, NX, NY, P, type Page, SCENE, SPIN, T, cl, eo, mix, rnd} from './tabellone';

export const FPS = 60, DUR = 43.5, W = 1920, H = 1080;
const F = 2600, TD = 0.2;
const FLASH: [number, number][] = [[0, 0.3], [T(1, 2), 0.45], [T(1, 3), 0.4], [T(2, 5), 0.4], [T(3, 2), 0.45], [T(5, 2), 0.4], [T(6, 3), 0.55], [T(8, 6), 0.55], [T(9, 6), 0.6], [T(10, 6), 0.4], [T(11, 4), 0.4], [T(14, 4), 0.45], [T(15, 4), 0.45], [T(16, 5), 0.4], [T(17, 6), 0.55], [T(19, 6), 0.4], [T(20, 2), 0.6], [T(21, 1), 0.5], [T(22, 2), 0.55], [T(23, 2), 0.5], [T(23, 5), 0.55], [T(24, 4), 0.35]];
const back = (x: number) => { if (x >= 1) return 1; const c = 1.25, u = x - 1; return 1 + (c + 1) * u * u * u + c * u * u; };
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

/** Un cartellone vero in 3D: ogni lamella è un prisma che gira da una frase all'altra, parola per parola. */
export class Engine {
  gl: WebGL2RenderingContext; prog: Record<string, WebGLProgram> = {}; tex: Record<string, WebGLTexture> = {}; fb: Record<string, WebGLFramebuffer> = {}; u: Record<string, WebGLUniformLocation | null> = {};
  ca: Carta; pages: Page[] = []; cur = -9; data = new Float32Array(NX * NY * 4);
  constructor(public cv: HTMLCanvasElement, public url: (p: string) => string) {
    const gl = (this.gl = cv.getContext('webgl2', {antialias: false, preserveDrawingBuffer: true, alpha: false})!);
    gl.getExtension('EXT_color_buffer_float'); gl.bindVertexArray(gl.createVertexArray());
    for (const [k, s] of Object.entries({MAIN, WEAR, COPY, AVG})) this.prog[k] = this.mk(s, k);
    const k = Math.min(1, cv.width / 1920); this.ca = new Carta(Math.round(BW * k), Math.round(BH * k));
    this.mt('F', cv.width, cv.height, false); this.mt('C', cv.width, cv.height, true); this.mt('Wr', 2048, 2048, false, true);
    for (const n of ['Pa', 'Pb', 'Cel']) { const x = (this.tex[n] = gl.createTexture()!); gl.bindTexture(gl.TEXTURE_2D, x); const q = n === 'Cel' ? gl.NEAREST : gl.LINEAR; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, q); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, q); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE); }
  }
  mt(k: string, w: number, h: number, hf: boolean, rep = false) {
    const gl = this.gl, x = (this.tex[k] = gl.createTexture()!); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, hf ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, hf ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
    for (const q of [gl.TEXTURE_MAG_FILTER, gl.TEXTURE_MIN_FILTER]) gl.texParameteri(gl.TEXTURE_2D, q, gl.LINEAR); for (const q of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, q, rep ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    const b = (this.fb[k] = gl.createFramebuffer()!); gl.bindFramebuffer(gl.FRAMEBUFFER, b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, x, 0);
  }
  mk(fs: string, n: string) {
    const gl = this.gl, p = gl.createProgram()!;
    for (const [ty, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]] as const) { const x = gl.createShader(ty)!; gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(n + ': ' + gl.getShaderInfoLog(x)); gl.attachShader(p, x); }
    gl.linkProgram(p); return p;
  }
  async init() {
    const x = new FontFace('Mona', `url(${this.url('facce/mona.woff2')})`, {weight: '200 900', stretch: '75% 125%'}); await x.load(); document.fonts.add(x);
    this.pages = SCENE.map((s, i) => this.ca.page(s, i)); const gl = this.gl; gl.useProgram(this.prog.WEAR); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb.Wr); gl.viewport(0, 0, 2048, 2048); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  page(n: string, i: number) { const gl = this.gl; this.ca.paint(this.pages[Math.max(0, i)]); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex[n]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.ca.cv); }
  /** stato di ogni lamella: giro, numero di facce da passare, cosa c'era e cosa arriva */
  cells(t: number, k: number) {
    const p = this.pages[k], d = this.data, f0 = p.ws[0], ox = f0.x / CW, oy = f0.y / CH; let hit = p.ws[0]; for (const w of p.ws) if (w.t - 0.06 <= t) hit = w; const ht = t - hit.t + 0.06;
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const c = j * NX + i, n = p.cell[c], w = n >= 0 ? p.ws[n] : null, row = Math.max(0, p.ws.findIndex((q) => q.j0 <= j && q.j1 > j)), jj = p.ws[row].j0, r0 = rnd(c + k * 31);
      // cambio di scena: un'onda che parte dalla prima parola
      let ts = k ? p.t0 + 0.0042 * Math.abs(i - ox) + 0.016 * Math.abs((p.ax ? j : jj) + 0.5 - oy) + 0.02 * r0 : -2, dur = TD, from = 0, to = 0, N = 1;
      const pos = w ? (p.dir > 0 ? i * CW - (w.x - 500) : w.x + 500 - i * CW) / 1000 : 0, tw = w ? w.t - (w.spin > 1 ? 0.19 : 0.075) + cl(pos) * (w.t - p.ws[0].t < 0.01 ? 0.05 : 0.07) + (p.ax ? 0.008 * (j - w.j0) : 0) : 1e9;
      if (w && (n === 0 || tw - ts < 0.1)) ts = 1e9; else if (w) dur = Math.min(TD, tw - ts);
      let a: number; if (t >= tw) { from = ts > 1e8 ? 0 : 1; to = 1; N = w!.spin; a = tw; dur = N > 1 ? 0.3 + 0.03 * N + 0.05 * r0 : 0.19; } else if (t >= ts) a = ts; else { a = 1e9; from = 0; }
      const x = a > 1e8 ? 0 : P(t, a, a + dur); let ph = N > 1 ? N * eo(x * 0.98) * (x >= 1 ? 1 : 1) : back(x); if (N > 1 && x >= 1) ph = N;
      // la parola che arriva dà uno scossone alle lamelle intorno
      const ds = Math.hypot(i * CW - hit.x, (j * CH - hit.y) * 1.2) / 900, q = ht - ds * 0.16; if (q > 0) ph += 0.085 * Math.exp(-q * 7) * Math.sin(q * 30) * Math.exp(-ds * 1.1) * (x >= 1 || x <= 0 ? 1 : 0.3);
      ph += 0.006 * Math.sin(t * 1.9 + i * 0.35 + j * 0.9);
      const o = ((NY - 1 - j) * NX + i) * 4; d[o] = ph; d[o + 1] = N; d[o + 2] = from + 2 * to; d[o + 3] = (p.dir > 0 ? 1 : 0) + 2 * p.ax;
    }
  }
  sub(t: number, f: number, j: number, to: string) {
    const gl = this.gl; let k = 0; while (k + 1 < this.pages.length && this.pages[k + 1].t0 <= t) k++;
    if (k !== this.cur) { this.page('Pa', k - 1); this.page('Pb', k); this.cur = k; }
    this.cells(t, k); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex.Cel); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, NX, NY, 0, gl.RGBA, gl.FLOAT, this.data);
    let fl = 0, sh = 0; for (const [a, v] of FLASH) if (t >= a) { fl = Math.max(fl, v * 0.75 * Math.exp(-(t - a) * 15)); sh += v * Math.exp(-(t - a) * 9); }
    // camera: una posa per scena, con passaggio morbido e lenta avanzata
    const pose = (i: number, tt: number) => { const s = i % 2 ? 1 : -1, e = this.pages[i + 1]?.t0 ?? DUR, q = cl((tt - Math.max(0, this.pages[i].t0)) / (e - Math.max(0, this.pages[i].t0)), 0, 1.3); return [s * (0.12 + 0.12 * rnd(i * 3 + 1)) * (1.15 - 0.55 * q), (rnd(i * 5 + 2) - 0.5) * 0.24, mix(1.07, 1.0, q), s * 0.012 * (rnd(i + 9) - 0.2)]; };
    const A = pose(Math.max(0, k - 1), t), B = pose(k, t), m = k ? 1 - Math.pow(1 - P(t, this.pages[k].t0, this.pages[k].t0 + 0.5), 4) : 1, [yw, pt, di, ro] = A.map((a, i) => mix(a, B[i], m));
    const D = F * (di - 0.035 * sh), ce = [BW / 2, BH / 2, 0], cy = Math.cos(yw), sy = Math.sin(yw), cq = Math.cos(pt), sq = Math.sin(pt), fw = [-sy * cq, -sq, -cq], rt = [cy, 0, -sy], up = [-sy * sq, cq, -cy * sq], cr = Math.cos(ro), sr = Math.sin(ro);
    fw[2] = -cy * cq; const R = rt.map((a, i) => a * cr + up[i] * sr), U = up.map((a, i) => a * cr - rt[i] * sr), pos = ce.map((a, i) => a - fw[i] * D);
    const q = this.prog.MAIN, u = (n: string) => (this.u[n] ??= gl.getUniformLocation(q, n)); gl.useProgram(q); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb[to]); gl.viewport(0, 0, this.cv.width, this.cv.height);
    ['Cel', 'Pa', 'Pb', 'Wr'].forEach((n, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, this.tex[n]); gl.uniform1i(u(n), i); });
    gl.uniform2f(u('uR'), this.cv.width, this.cv.height); gl.uniform2f(u('jt'), ((j * 0.7549) % 1) - 0.5, ((j * 0.5698) % 1) - 0.5); gl.uniform2f(u('BB'), BW, BH); gl.uniform2f(u('NN'), NX, NY);
    gl.uniform3fv(u('cp'), pos); gl.uniform3fv(u('cr'), R); gl.uniform3fv(u('cu'), U); gl.uniform3fv(u('cf'), fw); gl.uniform3fv(u('bg'), rgb(this.pages[k].bg)); gl.uniform3fv(u('pal[0]'), SPIN.flatMap(rgb));
    const l = [-0.52, 0.5, 0.69], ln = Math.hypot(...l); gl.uniform3fv(u('ld'), l.map((a) => a / ln)); gl.uniform1f(u('fl'), F); gl.uniform1f(u('f'), f); gl.uniform1f(u('flash'), fl); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  blit(p: string, a: string, to: string | null, w?: number) { const gl = this.gl, q = this.prog[p]; gl.useProgram(q); gl.bindFramebuffer(gl.FRAMEBUFFER, to ? this.fb[to] : null); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex[a]); gl.uniform1i(gl.getUniformLocation(q, 'A'), 0); if (w) { gl.uniform1f(gl.getUniformLocation(q, 'w'), w); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); } gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND); }
  async frame(f: number, n = 0) {
    const gl = this.gl, now = f / FPS; if (!n) n = this.pages.some((p) => (now > p.t0 - 0.02 && now < p.t0 + 0.4) || p.ws.some((w) => now > w.t - 0.15 && now < w.t + (w.spin > 1 ? 0.45 : 0.2))) ? 6 : 4;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb.C); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    for (let j = 0; j < n; j++) { this.sub(Math.min(DUR - 1e-3, (f + (j / n) * 0.5) / FPS), f, j, 'F'); this.blit('AVG', 'F', 'C', 1 / n); }
    this.blit('COPY', 'C', null);
  }
}
