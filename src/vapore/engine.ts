import {AVG, COPY, MAIN, VS, WEAR} from './shaders';
import {GW, P, type Pag, SCENE, T, Vetro, cl, mix, rnd} from './vetro';

export const FPS = 60, DUR = 31, W = 1920, H = 1080;
const FLASH: [number, number][] = [[0, 0.35], [T(0, 5), 0.5], [T(1, 2), 0.35], [T(1, 4), 0.4], [T(2, 6), 0.55], [T(3, 4), 0.55], [T(4, 3), 0.35], [T(4, 5), 0.35], [T(5, 3), 0.4], [T(5, 6), 0.35], [T(6, 2), 0.35], [T(6, 5), 0.45], [T(7, 1), 0.45], [T(7, 3), 0.35], [T(8, 3), 0.35], [T(8, 5), 0.55], [T(9, 1), 0.4], [T(9, 5), 0.4], [T(10, 3), 0.4], [T(10, 6), 0.5], [T(11, 0), 0.35], [T(11, 4), 0.5], [T(12, 3), 0.4], [T(12, 5), 0.35], [T(12, 8), 0.4], [T(13, 2), 0.35], [T(13, 5), 0.5], [T(14, 4), 0.65], [T(15, 2), 0.35], [T(15, 5), 0.35], [T(15, 7), 0.55], [T(16, 1), 0.35]];
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

/** Vetro appannato: le parole si aprono nel vapore o si formano col fiato, e colano. */
export class Engine {
  gl: WebGL2RenderingContext; prog: Record<string, WebGLProgram> = {}; tex: Record<string, WebGLTexture> = {}; fb: Record<string, WebGLFramebuffer> = {}; u: Record<string, WebGLUniformLocation | null> = {};
  v: Vetro; pg: Pag[] = []; cur = -1;
  constructor(public cv: HTMLCanvasElement, public url: (p: string) => string) {
    const gl = (this.gl = cv.getContext('webgl2', {antialias: false, preserveDrawingBuffer: true, alpha: false})!);
    gl.getExtension('EXT_color_buffer_float'); gl.bindVertexArray(gl.createVertexArray());
    for (const [k, s] of Object.entries({MAIN, WEAR, COPY, AVG})) this.prog[k] = this.mk(s, k);
    const k = cv.width / 1920; this.v = new Vetro(Math.round(GW * k), Math.round(1188 * k)); this.mt('F', cv.width, cv.height, false); this.mt('C', cv.width, cv.height, true); this.mt('Wr', 2048, 2048, false, true);
    for (const n of ['Ma', 'Mb']) { const x = (this.tex[n] = gl.createTexture()!); gl.bindTexture(gl.TEXTURE_2D, x); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE); }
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
    const x = new FontFace('MPlus', `url(${this.url('vapore/mplus.woff2')})`, {weight: '900'}); await x.load(); document.fonts.add(x);
    this.pg = SCENE.map((s, i) => this.v.pag(s, i)); const gl = this.gl; gl.useProgram(this.prog.WEAR); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb.Wr); gl.viewport(0, 0, 2048, 2048); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  carica(n: string, k: number, t: number) { const gl = this.gl; this.v.dipingi(this.pg[k], t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex[n]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.v.cv); gl.generateMipmap(gl.TEXTURE_2D); }
  sub(t: number, f: number, j: number, to: string) {
    const gl = this.gl; let k = 0; while (k + 1 < this.pg.length && this.pg[k + 1].t0 <= t) k++; const p = this.pg[k], o = Math.max(0, k - 1);
    if (k !== this.cur) { this.carica('Ma', o, p.t0); this.cur = k; } this.carica('Mb', k, t);
    let fl = 0, sh = 0; for (const [a, v] of FLASH) if (t >= a) { fl = Math.max(fl, v * 0.62 * Math.exp(-(t - a) * 15)); sh += v * Math.exp(-(t - a) * 9); }
    const pose = (i: number, tt: number) => { const z = Math.max(0, this.pg[i].t0), e = this.pg[i + 1]?.t0 ?? DUR, q = cl((tt - z) / (e - z), 0, 1.3), g = i % 2 ? 1 : -1; return [g * 16 * (q - 0.5), (rnd(i * 7) - 0.5) * 30, 0.985 + 0.045 * q, g * (0.012 + 0.022 * rnd(i * 3 + 1)) * (1 - 0.4 * q)]; };
    const A = pose(o, t), B = pose(k, t), m = k ? 1 - Math.pow(1 - P(t, p.t0, p.t0 + 0.4), 4) : 1, c = A.map((a, i) => mix(a, B[i], m)), u0 = P(t, p.t0, p.t0 + (p.s.m ? 0.2 : 0.24));
    const q = this.prog.MAIN, u = (n: string) => (this.u[n] ??= gl.getUniformLocation(q, n)); gl.useProgram(q); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb[to]); gl.viewport(0, 0, this.cv.width, this.cv.height);
    ['Ma', 'Mb', 'Wr'].forEach((n, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, this.tex[n]); gl.uniform1i(u(n), i); });
    gl.uniform2f(u('uR'), this.cv.width, this.cv.height); gl.uniform2f(u('jt'), ((j * 0.7549) % 1) - 0.5, ((j * 0.5698) % 1) - 0.5); gl.uniform4f(u('cam'), c[0], c[1], c[2] * (1 + 0.045 * sh), c[3]);
    gl.uniform3fv(u('A[0]'), this.pg[o].s.col.flatMap(rgb)); gl.uniform3fv(u('B[0]'), p.s.col.flatMap(rgb)); gl.uniform4f(u('tr'), p.s.m ? -200 + 2900 * u0 : 150 + 2300 * Math.pow(u0, 1.2), !k || u0 >= 1 ? 1 : 0, 0, 0); gl.uniform2f(u('md'), this.pg[o].s.m, p.s.m); gl.uniform2f(u('ce'), p.cx, p.cy);
    gl.uniform1f(u('f'), f); gl.uniform1f(u('t'), t); gl.uniform1f(u('flash'), fl); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  blit(p: string, a: string, to: string | null, w?: number) { const gl = this.gl, q = this.prog[p]; gl.useProgram(q); gl.bindFramebuffer(gl.FRAMEBUFFER, to ? this.fb[to] : null); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex[a]); gl.uniform1i(gl.getUniformLocation(q, 'A'), 0); if (w) { gl.uniform1f(gl.getUniformLocation(q, 'w'), w); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); } gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND); }
  async frame(f: number, n = 0) {
    const gl = this.gl, now = f / FPS; if (!n) n = this.pg.some((p) => now > p.t0 - 0.02 && now < p.t0 + 0.3) ? 5 : 3; gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb.C); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    for (let j = 0; j < n; j++) { this.sub(Math.min(DUR - 1e-3, (f + (j / n) * 0.5) / FPS), f, j, 'F'); this.blit('AVG', 'F', 'C', 1 / n); }
    this.blit('COPY', 'C', null);
  }
}
