import {AVG, COPY, MAIN, VS, WEAR} from './shaders';
import {BH, BW, FOGLI, Impag, P, SX, SY, Tipografo, cl, eo, mix, rnd} from './pagine';
import livelli from './livelli.json';

export const FPS = 60, DUR = 34, W = 1920, H = 1080;
const F = 2600, LV = livelli as number[][];
const FLASH: [number, number][] = [[0, 0.35], [0.42, 0.5], [1.2, 0.35], [2.93, 0.55], [5.42, 0.35], [6.16, 0.4], [6.72, 0.3], [7.48, 0.3], [8.18, 0.3], [8.7, 0.4], [10.3, 0.4], [10.7, 0.5], [13.05, 0.35], [13.45, 0.55], [13.73, 0.3], [14.42, 0.35], [15.8, 0.3], [16.2, 0.5], [17.86, 0.55], [18.51, 0.55], [19.22, 0.5], [21.34, 0.35], [21.74, 0.5], [24.09, 0.35], [24.49, 0.55], [26.86, 0.4], [27.26, 0.6], [28.9, 0.35], [29.6, 0.35], [30.28, 0.5]];
/** il sole: [istante, giri fatti (azimut), altezza in gradi, quanto è giorno] — prima corre (100 mila giri), poi cammina */
const SOLE: [number, number, number, number][] = [[0, 0.1, 22, 0.1], [0.38, 0.35, 22, 0.15], [0.95, 4.15, 24, 0.3], [2.3, 4.42, 20, 0.12], [2.9, 4.5, 19, 0.1], [3.15, 5.1, 19, 0.16], [4.5, 5.42, 19, 0.12], [6, 5.62, 22, 0.25], [9.3, 6.38, 20, 0.18], [9.7, 7.06, 17, 0.25], [12.3, 7.2, 19, 0.38], [12.6, 7.86, 18, 0.42], [15, 8.02, 21, 0.5], [15.4, 8.1, 20, 0.5], [17.6, 8.22, 23, 0.55], [18, 8.72, 22, 0.5], [18.7, 9.1, 22, 0.55], [19.4, 9.62, 22, 0.55], [20.6, 9.92, 21, 0.5], [21, 10.08, 21, 0.62], [23.3, 10.2, 24, 0.7], [23.7, 10.86, 22, 0.72], [26, 11.03, 25, 0.8], [26.5, 11.1, 23, 0.86], [28.7, 11.2, 27, 0.95], [31, 11.3, 32, 1], [34, 11.34, 34, 1]];
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const su = (x: number) => { if (x >= 1) return 1; if (x <= 0) return 0; const c = 1.9, u = x - 1; return 1 + (c + 1) * u * u * u + c * u * u; };

/** Lettere solide viste dall'alto: il sole gira, le ombre corrono, dalla notte al mattino. */
export class Engine {
  gl: WebGL2RenderingContext; prog: Record<string, WebGLProgram> = {}; tex: Record<string, WebGLTexture> = {}; fb: Record<string, WebGLFramebuffer> = {}; u: Record<string, WebGLUniformLocation | null> = {};
  tp = new Tipografo(); pg: Impag[] = []; cur = -1;
  constructor(public cv: HTMLCanvasElement, public url: (p: string) => string) {
    const gl = (this.gl = cv.getContext('webgl2', {antialias: false, preserveDrawingBuffer: true, alpha: false})!);
    gl.getExtension('EXT_color_buffer_float'); gl.bindVertexArray(gl.createVertexArray()); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    for (const [k, s] of Object.entries({MAIN, WEAR, COPY, AVG})) this.prog[k] = this.mk(s, k);
    this.mt('F', cv.width, cv.height, false); this.mt('C', cv.width, cv.height, true); this.mt('Wr', 2048, 2048, false, true);
    for (const n of ['Sd', 'Id']) { const x = (this.tex[n] = gl.createTexture()!); gl.bindTexture(gl.TEXTURE_2D, x); const q = n === 'Id' ? gl.NEAREST : gl.LINEAR; for (const w of [gl.TEXTURE_MAG_FILTER, gl.TEXTURE_MIN_FILTER]) gl.texParameteri(gl.TEXTURE_2D, w, q); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE); }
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
    const x = new FontFace('Bowlby', `url(${this.url('ombre/bowlby.woff2')})`); await x.load(); document.fonts.add(x);
    this.pg = FOGLI.map((f) => this.tp.lay(f)); const gl = this.gl; gl.useProgram(this.prog.WEAR); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb.Wr); gl.viewport(0, 0, 2048, 2048); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  carica(k: number) {
    const gl = this.gl, {sd, id} = this.tp.campo(this.pg[k]); gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.tex.Sd); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, SX, SY, 0, gl.RED, gl.FLOAT, sd); gl.bindTexture(gl.TEXTURE_2D, this.tex.Id); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8UI, SX, SY, 0, gl.RED_INTEGER, gl.UNSIGNED_BYTE, id); this.cur = k;
  }
  sub(t: number, f: number, j: number, to: string) {
    const gl = this.gl; let k = 0; while (k + 1 < this.pg.length && this.pg[k + 1].t0 <= t) k++; if (k !== this.cur) this.carica(k);
    const p = this.pg[k], nx = this.pg[k + 1]?.t0 ?? 1e9, giu = 1 - Math.pow(P(t, nx - 0.11, nx - 0.005), 2), LL = new Float32Array(256), bg = rgb(p.f.bg); let hm = 2;
    const fi = Math.min(LV[0].length - 1, Math.max(0, Math.floor(t * 60)));
    for (const l of p.L) {
      const a = su(P(t, l.t - 0.045, l.t + 0.13)) * giu, on = P(t, l.t - 0.045, l.t - 0.01) * (giu > 0.02 ? 1 : 0), lv = t < 31.4 ? LV[(l.i * 3 + k) % 8][fi] : 0, calma = P(t, l.t + 0.15, l.t + 0.5);
      const h = a * (66 + 58 * lv * calma + 26 * Math.exp(-Math.max(0, t - l.t) * 7)), col = rgb(l.c); col.forEach((v, q) => (LL[l.i * 4 + q] = mix(bg[q], v, on))); LL[l.i * 4 + 3] = Math.max(0, h); hm = Math.max(hm, h + 1);
    }
    let fl = 0, sh = 0; for (const [a, v] of FLASH) if (t >= a) { fl = Math.max(fl, v * 0.7 * Math.exp(-(t - a) * 15)); sh += v * Math.exp(-(t - a) * 8); }
    let s = SOLE[0].slice(1); for (let i = 0; i + 1 < SOLE.length; i++) if (t >= SOLE[i][0]) { const q = P(t, SOLE[i][0], SOLE[i + 1][0]), e = SOLE[i + 1][0] - SOLE[i][0] < 0.7 ? q * q * (3 - 2 * q) : q; s = [1, 2, 3].map((n) => mix(SOLE[i][n], SOLE[i + 1][n], e)); }
    const az = s[0] * Math.PI * 2 + 0.9, el = (s[1] * Math.PI) / 180, g = s[2], ld = [Math.cos(az) * Math.cos(el), Math.sin(az) * Math.cos(el), Math.sin(el)], m3 = (a: number[], b: number[]) => a.map((v, i) => mix(v, b[i], g)), up0 = 1 / Math.sin(el);
    const sc = m3([0.50, 0.58, 0.78], [1.18, 0.98, 0.72]).map((v) => v * up0 * 0.72), ac = m3([0.24, 0.28, 0.38], [0.36, 0.40, 0.47]);
    const pose = (i: number, tt: number) => { const [a, b, c] = this.pg[i].f.cam, e = this.pg[i + 1]?.t0 ?? DUR, z = Math.max(0, this.pg[i].t0), q = cl((tt - z) / (e - z), 0, 1.3); return [a * (1.25 - 0.7 * q), b, c * (1.2 - 0.4 * q), mix(1.08, 1.0, q)]; };
    const A = pose(Math.max(0, k - 1), t), Bp = pose(k, t), m = k ? 1 - Math.pow(1 - P(t, p.t0, p.t0 + 0.45), 4) : 1, [yw, pt, ro, di] = A.map((a, i) => mix(a, Bp[i], m)), rd = Math.PI / 180;
    // camera quasi a piombo: l'imbardata gira attorno al foglio, l'inclinazione mostra lo spessore
    const D = F * (di - 0.04 * sh), q = pt * rd, y = yw * rd * 2.2, fw = [Math.sin(y) * Math.sin(q), Math.cos(y) * Math.sin(q), -Math.cos(q)], r0 = ro * rd + 0.0, rt0 = [Math.cos(q) * 0 + 1, 0, 0]; // base
    const dt = rt0[0] * fw[0], rx = [1 - dt * fw[0], -dt * fw[1], -dt * fw[2]], rl = Math.hypot(...rx), rt = rx.map((v) => v / rl), up = [rt[1] * fw[2] - rt[2] * fw[1], rt[2] * fw[0] - rt[0] * fw[2], rt[0] * fw[1] - rt[1] * fw[0]], cr = Math.cos(r0), sr = Math.sin(r0);
    const Rr = rt.map((a, i) => a * cr + up[i] * sr), U = up.map((a, i) => a * cr - rt[i] * sr), pos = [BW / 2, BH / 2, 30].map((a, i) => a - fw[i] * D);
    const pr = this.prog.MAIN, u = (n: string) => (this.u[n] ??= gl.getUniformLocation(pr, n)); gl.useProgram(pr); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb[to]); gl.viewport(0, 0, this.cv.width, this.cv.height);
    ['Sd', 'Id', 'Wr'].forEach((n, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, this.tex[n]); gl.uniform1i(u(n), i); });
    gl.uniform2f(u('uR'), this.cv.width, this.cv.height); gl.uniform2f(u('jt'), ((j * 0.7549) % 1) - 0.5, ((j * 0.5698) % 1) - 0.5);
    const v3: Record<string, number[]> = {cp: pos, cr: Rr, cu: U, cf: fw, bg, bg0: rgb(this.pg[Math.max(0, k - 1)].f.bg), ld, sc, ac}; for (const n in v3) gl.uniform3fv(u(n), v3[n]);
    gl.uniform4f(u('wi'), p.wx, BH - p.wy, k ? 2600 * Math.pow(P(t, p.t0, p.t0 + 0.26), 1.3) : 1e5, 0); gl.uniform4fv(u('L[0]'), LL); gl.uniform1f(u('hm'), hm); gl.uniform1f(u('fl'), F); gl.uniform1f(u('f'), f); gl.uniform1f(u('flash'), fl); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  blit(p: string, a: string, to: string | null, w?: number) { const gl = this.gl, q = this.prog[p]; gl.useProgram(q); gl.bindFramebuffer(gl.FRAMEBUFFER, to ? this.fb[to] : null); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex[a]); gl.uniform1i(gl.getUniformLocation(q, 'A'), 0); if (w) { gl.uniform1f(gl.getUniformLocation(q, 'w'), w); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); } gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND); }
  async frame(f: number, n = 0) {
    const gl = this.gl; if (!n) n = 5; gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb.C); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    for (let j = 0; j < n; j++) { this.sub(Math.min(DUR - 1e-3, (f + (j / n) * 0.5) / FPS), f, j, 'F'); this.blit('AVG', 'F', 'C', 1 / n); }
    this.blit('COPY', 'C', null);
  }
}
void eo; void rnd;
