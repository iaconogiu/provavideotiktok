import {AVG, COPY, GRAIN, MAIN, VS, WEAR} from './shaders';
import {CIELI, P, STRADA, T, Vernice, cielo, cl, eio, eo, mix} from './strada';

export const FPS = 60, DUR = 41, W = 1920, H = 1080;
const F = 2300; // focale: a distanza 1 un tratto riempie lo schermo
const FLASH: [number, number][] = [[0, 0.35], [T(0, 2), 0.3], [T(0, 3), 0.55], [T(1, 2), 0.6], [T(2, 4), 0.35], [T(3, 7), 0.45], [T(4, 9), 0.4], [T(5, 3), 0.5], [T(5, 7), 0.6], [T(7, 2), 0.45], [T(7, 4), 0.5], [T(8, 4), 0.45], [T(8, 8), 0.6], [T(10, 2), 0.45], [T(10, 4), 0.5], [T(11), 0.65]];
/** ora del giorno: [istante, 0 notte … 1 giorno fatto] */
const LUCE: [number, number][] = [[0, 0], [9, 0.06], [18, 0.3], [21.5, 0.42], [22.6, 0.56], [24.5, 0.66], [32.5, 0.74], [34, 0.86], [36.2, 0.93], [38, 1]];
type Cam = {x: number; y: number; r: number; p: number; d: number};

/** Un solo viaggio di camera su una strada: le parole sono vernice sull'asfalto, il giorno nasce lungo la canzone. */
export class Engine {
  gl: WebGL2RenderingContext; prog: Record<string, WebGLProgram> = {}; tex: Record<string, WebGLTexture> = {}; fb: Record<string, WebGLFramebuffer> = {}; live: Vernice; sk: Vernice; arr!: WebGLTexture;
  constructor(public cv: HTMLCanvasElement, public url: (p: string) => string) {
    const gl = (this.gl = cv.getContext('webgl2', {antialias: false, preserveDrawingBuffer: true, alpha: false})!);
    gl.getExtension('EXT_color_buffer_float'); gl.bindVertexArray(gl.createVertexArray()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    for (const [k, s] of Object.entries({MAIN, GRAIN, WEAR, COPY, AVG})) this.prog[k] = this.mk(s, k);
    this.live = new Vernice(cv.width, cv.height); this.sk = new Vernice(cv.width, cv.height);
    for (const k of ['Live', 'Sky', 'F', 'C']) this.mt(k, cv.width, cv.height, k === 'C'); this.mt('G', 1024, 1024, false, true); this.mt('Wr', 2048, 2048, false, true);
  }
  mt(k: string, w: number, h: number, hf: boolean, rep = false) {
    const gl = this.gl, x = (this.tex[k] = gl.createTexture()!); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, hf ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, hf ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, rep ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    for (const q of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, q, rep ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    const b = (this.fb[k] = gl.createFramebuffer()!); gl.bindFramebuffer(gl.FRAMEBUFFER, b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, x, 0);
  }
  mk(fs: string, n: string) {
    const gl = this.gl, p = gl.createProgram()!;
    for (const [ty, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]] as const) { const x = gl.createShader(ty)!; gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(n + ': ' + gl.getShaderInfoLog(x)); gl.attachShader(p, x); }
    gl.linkProgram(p); return p;
  }
  async init() {
    for (const [n, f] of [['BarlowC', 'barlow-condensed'], ['BarlowS', 'barlow-semi-condensed'], ['BarlowN', 'barlow']]) { const x = new FontFace(n, `url(${this.url(`asfalto/${f}.woff2`)})`, {weight: '900'}); await x.load(); document.fonts.add(x); }
    const gl = this.gl; for (const [p, k, n] of [['GRAIN', 'G', 1024], ['WEAR', 'Wr', 2048]] as const) { gl.useProgram(this.prog[p]); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb[k]); gl.viewport(0, 0, n, n); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindTexture(gl.TEXTURE_2D, this.tex[k]); gl.generateMipmap(gl.TEXTURE_2D); }
    // i tratti già percorsi restano dipinti per terra
    const w = Math.round(this.cv.width * 0.75), h = Math.round(this.cv.height * 0.75), pr = new Vernice(w, h), A = gl.TEXTURE_2D_ARRAY; this.arr = gl.createTexture()!; gl.bindTexture(A, this.arr); gl.texStorage3D(A, 6, gl.RGBA8, w, h, STRADA.length);
    STRADA.forEach((s, i) => { pr.begin(); s.draw(pr, STRADA[i + 1]?.t0 ?? DUR); pr.end(); gl.texSubImage3D(A, 0, 0, 0, i, w, h, 1, gl.RGBA, gl.UNSIGNED_BYTE, pr.cv); });
    gl.generateMipmap(A); gl.texParameteri(A, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(A, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(A, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  /** posa della camera su un tratto: si avvicina piano e ruota appena */
  pose(i: number, t: number): Cam { const s = STRADA[i], e = STRADA[i + 1]?.t0 ?? DUR, k = cl((t - s.t0) / Math.max(0.8, e - s.t0), 0, 1.4), g = i % 2 ? 1 : -1; return {x: s.x, y: s.y, r: s.r + g * 1.1 * (k - 0.5), p: s.pitch, d: s.d * (1.13 - 0.05 * k)}; }
  cam(t: number): Cam {
    let i = 0; while (i + 1 < STRADA.length && STRADA[i + 1].t0 <= t) i++;
    const m = (a: Cam, b: Cam, k: number): Cam => ({x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), r: mix(a.r, b.r, k), p: mix(a.p, b.p, k), d: mix(a.d, b.d, k)});
    let c = this.pose(i, t); const s = STRADA[i], far = i ? Math.hypot(s.x - STRADA[i - 1].x, s.y - STRADA[i - 1].y) : 0, D = far > 1300 ? 0.36 : 0.3;
    if (i) { const x = P(t, s.t0, s.t0 + D), k = x < 0.35 ? 0.5 * Math.pow(x / 0.35, 2.2) : 1 - 0.5 * Math.pow(1 - (x - 0.35) / 0.65, 3); let a = this.pose(i - 1, t); const z = this.alza(a, i - 1, s.t0); a = z; c = m(a, c, k); c.d += 0.12 * Math.sin(Math.PI * k); }
    return this.alza(c, i, t);
  }
  /** quando canta BEAUTIFUL DAY lo sguardo si alza all'orizzonte */
  alza(c: Cam, i: number, t: number): Cam { const s = CIELI.find((q) => q.i === i); if (!s) return c; const k = eio(P(t, s.a - 0.34, s.a + 0.1)); return {...c, p: mix(c.p, 97.2, k), d: mix(c.d, 0.42, k), y: c.y + 260 * k + 26 * Math.max(0, t - s.a)}; }

  sub(t: number, f: number, to: string) {
    const gl = this.gl; let i = 0; while (i + 1 < STRADA.length && STRADA[i + 1].t0 <= t) i++;
    const s = STRADA[i]; this.live.begin(); s.draw(this.live, t); this.live.end(); const sa = cielo(this.sk, t);
    for (const [k, p] of [['Live', this.live], ['Sky', this.sk]] as const) if (k === 'Live' || sa) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex[k]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, p.cv); }
    let fl = 0, sh = 0; for (const [a, v] of FLASH) if (t >= a) { fl = Math.max(fl, v * 0.85 * Math.exp(-(t - a) * 15)); sh += v * Math.exp(-(t - a) * 11) * Math.sin((t - a) * 60); }
    const c = this.cam(t), y = (c.r * Math.PI) / 180, p = (c.p * Math.PI) / 180 + sh * 0.006, D = c.d * F, r = [Math.cos(y), Math.sin(y)], v = [-Math.sin(y), Math.cos(y)], sp = Math.sin(p), cp = Math.cos(p);
    const fw = [v[0] * sp, v[1] * sp, -cp], up = [v[0] * cp, v[1] * cp, sp], ro = sh * 0.008, R = [r[0], r[1], 0].map((a, j) => a * Math.cos(ro) + up[j] * Math.sin(ro)), U = up.map((a, j) => a * Math.cos(ro) - [r[0], r[1], 0][j] * Math.sin(ro));
    const low = P(c.p, 62, 92), pos = [c.x - fw[0] * D * (1 - low), c.y - fw[1] * D * (1 - low) - 900 * low * 1, Math.max(210, mix(D * Math.max(cp, 0), 210, low))];
    let l = 0; for (let j = 0; j + 1 < LUCE.length; j++) if (t >= LUCE[j][0]) l = mix(LUCE[j][1], LUCE[j + 1][1], P(t, LUCE[j][0], LUCE[j + 1][0]));
    const q = this.prog.MAIN, u = (n: string) => gl.getUniformLocation(q, n); gl.useProgram(q); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb[to]); gl.viewport(0, 0, this.cv.width, this.cv.height);
    (['G', 'Wr', 'Live', 'Sky'] as const).forEach((n, j) => { gl.activeTexture(gl.TEXTURE0 + j); gl.bindTexture(gl.TEXTURE_2D, this.tex[n]); gl.uniform1i(u(n), j); }); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.arr); gl.uniform1i(u('Old'), 4);
    gl.uniform2f(u('uR'), this.cv.width, this.cv.height); gl.uniform3fv(u('cp'), pos); gl.uniform3fv(u('cr'), R); gl.uniform3fv(u('cu'), U); gl.uniform3fv(u('cf'), fw);
    const bp: number[] = [], bs: number[] = []; let n = 0; for (let j = Math.max(0, i - 4); j <= i; j++) { const b = STRADA[j], a = (b.r * Math.PI) / 180; bp.push(b.x, b.y, Math.cos(a), Math.sin(a)); bs.push(960, 540 * (b.ky ?? 1), j === i ? -1 : j, 0); n++; }
    gl.uniform4fv(u('bp[0]'), bp); gl.uniform4fv(u('bs[0]'), bs); gl.uniform1i(u('bn'), n);
    const o: Record<string, number> = {L: l, wet: 0.85 * P(t, 21, 24.6), f, flash: fl, fl: F, sy: 20, skyA: sa}; for (const k in o) gl.uniform1f(u(k), o[k]); gl.uniform2f(u('sd'), 0, 1); gl.uniform3f(u('skc'), 1, 1, 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  blit(p: string, a: string, to: string | null, w?: number) { const gl = this.gl, q = this.prog[p]; gl.useProgram(q); gl.bindFramebuffer(gl.FRAMEBUFFER, to ? this.fb[to] : null); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex[a]); gl.uniform1i(gl.getUniformLocation(q, 'A'), 0); if (w) { gl.uniform1f(gl.getUniformLocation(q, 'w'), w); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); } gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND); }
  async frame(f: number, n = 0) {
    const gl = this.gl, now = f / FPS; if (!n) n = STRADA.some((s) => now > s.t0 - 0.02 && now < s.t0 + 0.34) || CIELI.some((s) => now > s.a - 0.36 && now < s.a + 0.2) ? 12 : 4;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb.C); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    for (let j = 0; j < n; j++) { this.sub(Math.min(DUR - 1e-3, (f + (j / n) * 0.5) / FPS), f, 'F'); this.blit('AVG', 'F', 'C', 1 / n); }
    this.blit('COPY', 'C', null);
  }
}
void eo;
