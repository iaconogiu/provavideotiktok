import {AVG, COPY, MAIN, PAPERFS, VS} from './shaders';
import {POSTERS, type Poster} from './posters';
import {Press} from './press';

export const FPS = 60, DUR = 52.5, W = 1920, H = 1080;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/** lampi a schermo intero sulle parole forti: [istante, forza] */
const FLASH: [number, number][] = [[2.793, 0.55], [9.759, 0.6], [12.127, 0.45], [20.266, 0.3], [27.12, 0.75], [27.557, 0.6], [29.879, 0.4], [33.9, 0.8], [34.442, 0.6], [37.38, 0.75], [37.97, 0.4], [42.905, 0.5], [46.319, 0.45], [47.607, 0.45], [49.83, 0.7]];

/** Muro di manifesti: ogni frase è un manifesto di sole parole (canvas 2D) che viene strappato o coperto dal successivo (WebGL). */
export class Engine {
  gl: WebGL2RenderingContext; prog: Record<string, WebGLProgram> = {}; tex: Record<string, WebGLTexture> = {}; fb: Record<string, WebGLFramebuffer> = {};
  pa: Press; pb: Press; bid = -1;
  constructor(public cv: HTMLCanvasElement, public url: (p: string) => string) {
    const gl = (this.gl = cv.getContext('webgl2', {antialias: false, preserveDrawingBuffer: true, alpha: false})!);
    gl.getExtension('EXT_color_buffer_float'); gl.bindVertexArray(gl.createVertexArray());
    for (const [k, s] of Object.entries({MAIN, PAPERFS, COPY, AVG})) this.prog[k] = this.mk(s, k);
    this.pa = new Press(cv.width, cv.height); this.pb = new Press(cv.width, cv.height);
    for (const k of ['A', 'B', 'N', 'F', 'C']) {
      const x = (this.tex[k] = gl.createTexture()!); gl.bindTexture(gl.TEXTURE_2D, x);
      const f = k === 'C' ? gl.RGBA16F : gl.RGBA8; gl.texImage2D(gl.TEXTURE_2D, 0, f, cv.width, cv.height, 0, gl.RGBA, k === 'C' ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
      for (const q of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, q, gl.LINEAR);
      for (const q of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, q, k === 'N' ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE);
      if (k > 'B') { const b = (this.fb[k] = gl.createFramebuffer()!); gl.bindFramebuffer(gl.FRAMEBUFFER, b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, x, 0); }
    }
  }
  mk(fs: string, n: string) {
    const gl = this.gl, p = gl.createProgram()!;
    for (const [ty, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]] as const) { const x = gl.createShader(ty)!; gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(n + ': ' + gl.getShaderInfoLog(x)); gl.attachShader(p, x); }
    gl.linkProgram(p); return p;
  }
  async init() {
    const f = new FontFace('Manifesto', `url(${this.url('manifesti/archivo.woff2')})`, {weight: '100 900', stretch: '62% 125%'});
    await f.load(); document.fonts.add(f);
    this.pass('PAPERFS', 'N', {}, {}); 
  }
  pass(p: string, to: string | null, tx: Record<string, string>, un: Record<string, number | number[]>, blend = false) {
    const gl = this.gl, q = this.prog[p]; gl.useProgram(q); gl.bindFramebuffer(gl.FRAMEBUFFER, to ? this.fb[to] : null); gl.viewport(0, 0, this.cv.width, this.cv.height);
    gl.uniform2f(gl.getUniformLocation(q, 'uR'), this.cv.width, this.cv.height); let i = 0;
    for (const n in tx) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, this.tex[tx[n]]); gl.uniform1i(gl.getUniformLocation(q, n), i++); }
    for (const n in un) { const v = un[n], l = gl.getUniformLocation(q, n); if (typeof v === 'number') gl.uniform1f(l, v); else gl.uniform2f(l, v[0], v[1]); }
    if (blend) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); } gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND);
  }
  up(k: string, pr: Press) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex[k]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pr.cv); }
  print(pr: Press, p: Poster, t: number) { pr.begin(p.bg); p.draw(pr, t); pr.end(); }

  sub(t: number, f: number, to: string | null) {
    let i = 0; while (i + 1 < POSTERS.length && POSTERS[i + 1].t0 <= t) i++;
    const p = POSTERS[i], k = i ? cl((t - p.t0) / (p.d ?? 0.34)) : 1, rip = (p.tr ?? 'rip') === 'rip';
    if (i && this.bid !== i - 1) { this.print(this.pb, POSTERS[i - 1], p.t0 + 0.001); this.up('B', this.pb); this.bid = i - 1; }
    this.print(this.pa, p, t); this.up('A', this.pa);
    let fl = 0, sh = 0; for (const [s, a] of FLASH) if (t >= s) { fl = Math.max(fl, a * Math.exp(-(t - s) * 15)); sh += a * Math.exp(-(t - s) * 11) * Math.sin((t - s) * 62) * 11; }
    const a = (p.a ?? 0) * 6.2832, end = POSTERS[i + 1]?.t0 ?? DUR;
    this.pass('MAIN', to, {A: 'A', B: 'B', N: 'N'}, {k: rip ? k : 1 - Math.pow(1 - k, 3.2), mode: rip ? 1 : 2, sd: [i + 1, i + 1], dir: [Math.cos(a), Math.sin(a)], rem: rip && i ? 1 : 0,
      zoom: 1.012 + 0.022 * cl((t - p.t0) / (end - p.t0)) + 0.03 * fl, pan: [sh * 0.5, sh], f, flash: fl, grain: 0.035});
  }
  async frame(f: number, n = 0) {
    const now = f / FPS; if (!n) n = POSTERS.some((p) => p.t0 > 0 && now > p.t0 - 0.02 && now < p.t0 + (p.d ?? 0.34)) || FLASH.some(([s]) => now > s - 0.1 && now < s + 0.15) ? 8 : 4;
    const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb.C); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    for (let j = 0; j < n; j++) { this.sub(Math.min(DUR - 1e-3, (f + (j / n) * 0.55) / FPS), f, 'F'); this.pass('AVG', 'C', {A: 'F'}, {w: 1 / n}, true); }
    this.pass('COPY', null, {A: 'C'}, {});
  }
}
