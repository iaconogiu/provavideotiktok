import {SHOTS2} from './shaders2';
import {COMMON, FSP, POST, SHOTS, VS, VSP} from './shaders';

export const DUR = 30;
const HALF = 15; // la seconda metà (scene s1–s12) usa un orologio locale che parte da qui
export const FPS = 60;
const FLUID0 = 8.92; // inizio della simulazione
const FLUIDN = 126;
// per le porte e lo specchio uso riprese in cui guarda in camera (nel momento cantato ha la mano sul viso)
const CLIPG = 755 / 30 - 11.35;
const CLIPH = 684 / 30 - 12.29;

// ---------- utilità di animazione ----------
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const P = (t: number, a: number, b: number) => cl((t - a) / (b - a));
const eo = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x)); // uscita esponenziale
const ei = (x: number) => x * x * x;
const eio = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const back = (x: number) => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);
/** entrata secca di una parola che inizia a s (0.15 s, con leggero superamento) */
const pop = (t: number, s: number, d = 0.15) => (t < s ? 0 : back(P(t, s, s + d)));


export type Loader = (path: string) => string;

export class Engine {
  gl: WebGL2RenderingContext;
  prog: Record<string, {p: WebGLProgram; u: Record<string, WebGLUniformLocation | null>}> = {};
  tc: HTMLCanvasElement; c: CanvasRenderingContext2D;
  tex: Record<string, WebGLTexture> = {};
  frames = new Map<string, Promise<WebGLTexture>>();
  ready = new Map<string, WebGLTexture>();
  off = HALF; // spostamento dell'orologio della scena in corso
  disp!: Int16Array;
  fbo!: WebGLFramebuffer; acc!: WebGLFramebuffer;
  mt = new Map<string, {a: number; w: number; h: number; l: number; st: string}[]>();
  vao: WebGLVertexArrayObject;
  W: number; H: number;

  constructor(public cv: HTMLCanvasElement, public url: Loader) {
    this.W = cv.width; this.H = cv.height;
    const gl = cv.getContext('webgl2', {antialias: false, preserveDrawingBuffer: true, alpha: false})!;
    this.gl = gl;
    gl.getExtension('EXT_color_buffer_float');
    this.vao = gl.createVertexArray()!; gl.bindVertexArray(this.vao);
    for (const k in SHOTS) this.prog[k] = this.mk(VS, COMMON + SHOTS[k], k);
    for (const k in SHOTS2) this.prog[k] = this.mk(VS, COMMON + SHOTS2[k], k);
    this.prog.POST = this.mk(VS, POST, 'POST');
    this.prog.PTS = this.mk(VSP, FSP, 'PTS');
    this.tc = document.createElement('canvas'); this.tc.width = this.W; this.tc.height = this.H;
    this.c = this.tc.getContext('2d', {willReadFrequently: true})!;
    this.tex.T = this.t2(); this.tex.V = this.t2(); this.tex.V0 = this.t2();
    const t = (f: number) => {
      const x = this.t2(); gl.texImage2D(gl.TEXTURE_2D, 0, f, this.W, this.H, 0, gl.RGBA, f === gl.RGBA8 ? gl.UNSIGNED_BYTE : gl.HALF_FLOAT, null);
      const b = gl.createFramebuffer()!; gl.bindFramebuffer(gl.FRAMEBUFFER, b);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, x, 0); return [x, b] as const;
    };
    [this.tex.F, this.fbo] = t(gl.RGBA8); [this.tex.A, this.acc] = t(gl.RGBA16F);
  }
  mk(vs: string, fs: string, name: string) {
    const gl = this.gl, p = gl.createProgram()!;
    for (const [ty, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
      const h = gl.createShader(ty)!; gl.shaderSource(h, s); gl.compileShader(h);
      if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(name + ': ' + gl.getShaderInfoLog(h));
      gl.attachShader(p, h);
    }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(name + ': ' + gl.getProgramInfoLog(p));
    const u: Record<string, WebGLUniformLocation | null> = {};
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i)!.name; u[a] = gl.getUniformLocation(p, a); }
    return {p, u};
  }
  t2(mip = false) {
    const gl = this.gl, x = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, x);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return x;
  }
  async img(path: string, mip = false) {
    let q = this.frames.get(path);
    if (!q) {
      q = (async () => {
        const i = new Image(); i.crossOrigin = 'anonymous'; i.src = this.url(path); await i.decode();
        const gl = this.gl, x = this.t2(mip); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i);
        if (mip) gl.generateMipmap(gl.TEXTURE_2D);
        this.ready.set(path, x); return x;
      })();
      this.frames.set(path, q);
    }
    return q;
  }
  async init() {
    const f = new FontFace('AnybodyR', `url(${this.url('reel/anybody.woff2')})`, {weight: '100 900', stretch: '50% 150%'} as FontFaceDescriptors);
    await f.load(); (document.fonts as unknown as {add: (f: FontFace) => void}).add(f);
    this.disp = new Int16Array(await (await fetch(this.url('reel/disp.bin'))).arrayBuffer());
    await this.img('reel/ombre.png'); await this.img('reel/cicatrici.png');
  }
  /** fotogramma del cantante (30 fps) all'istante t della scena; off = orologio */
  pp(t: number, off = this.off) { return `reel/q/${String(cl(Math.floor((t + off) * 30 + 0.01), 0, 899)).padStart(3, '0')}.webp`; }
  ff(t: number) { return cl(Math.floor((t - FLUID0) * 60 + 0.01), 0, FLUIDN - 1); }

  // ---------- testo che riempie un riquadro (font a larghezza variabile) ----------
  met(w: string) {
    let m = this.mt.get(w); if (m) return m;
    const c = this.c; m = [];
    for (const st of ['ultra-condensed', 'extra-condensed', 'condensed', 'semi-condensed', 'normal', 'semi-expanded', 'expanded', 'extra-expanded']) {
      c.font = '900 200px AnybodyR'; (c as unknown as {letterSpacing: string}).letterSpacing = '9px'; (c as unknown as {fontStretch: string}).fontStretch = st;
      const q = c.measureText(w), cap = c.measureText('H').actualBoundingBoxAscent;
      const wd = q.actualBoundingBoxLeft + q.actualBoundingBoxRight;
      m.push({a: wd / cap, w: wd, h: cap, l: q.actualBoundingBoxLeft, st});
    }
    this.mt.set(w, m); return m;
  }
  /** disegna w riempiendo esattamente il riquadro centrato in (x,y); ch = canale 'r' dietro, 'g' davanti, 'b' extra */
  tx(w: string, x: number, y: number, bw: number, bh: number, ch = 'g', o: {r?: number; al?: number; sk?: number; ref?: number} = {}) {
    if (bw < 2 || bh < 2) return;
    const m = this.met(w), a = o.ref ?? bw / bh; let b = m[0];
    for (const k of m) if (Math.abs(Math.log(k.a / a)) < Math.abs(Math.log(b.a / a))) b = k;
    const c = this.c; c.save(); c.translate(x, y); if (o.r) c.rotate(o.r); if (o.sk) c.transform(1, 0, o.sk, 1, 0, 0);
    c.scale(bw / b.w, bh / b.h); c.font = '900 200px AnybodyR'; (c as unknown as {letterSpacing: string}).letterSpacing = '9px'; (c as unknown as {fontStretch: string}).fontStretch = b.st;
    c.globalAlpha = o.al ?? 1; c.fillStyle = ch === 'r' ? '#f00' : ch === 'g' ? '#0f0' : '#00f';
    c.fillText(w, -b.w / 2 + b.l, b.h / 2); c.restore();
  }
  /** riga di parole con spazi veri: ogni parola ha la sua larghezza e il suo istante */
  row(y: number, h: number, ws: [string, number][], t: number, ch = 'g', o: {k?: number; dy?: number; x0?: number; x1?: number; g?: number} = {}) {
    const x0 = o.x0 ?? 60, x1 = o.x1 ?? 1020, gap = o.g ?? h * 0.4, nat = ws.map(([w]) => this.met(w)[4].a), tot = nat.reduce((a, b) => a + b);
    let x = x0; ws.forEach(([w, s], i) => { const bw = (nat[i] / tot) * (x1 - x0 - gap * (ws.length - 1)); this.tx(w, x + bw / 2, y + (o.dy ?? 0), bw, h * pop(t, s) * (o.k ?? 1), ch, {ref: bw / h}); x += bw + gap; });
  }
  text(fn: () => void) {
    const c = this.c, k = this.W / 1080; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#000'; c.fillRect(0, 0, this.W, this.H);
    c.setTransform(k, 0, 0, k, 0, 0); c.globalCompositeOperation = 'lighter'; fn();
    const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, this.tex.T); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.tc);
  }
  /** trasformazione di camera sul testo: zoom s attorno a (x,y) */
  cam(s: number, x: number, y: number, fn: () => void, r = 0) { const c = this.c; c.save(); c.translate(x, y); c.scale(s, s); c.rotate(r); c.translate(-x, -y); fn(); c.restore(); }

  draw(name: string, t: number, un: Record<string, number | number[] | WebGLTexture>, o: {blend?: boolean; pt?: number; perf?: boolean} = {}) {
    const gl = this.gl, {p, u} = this.prog[name]; gl.useProgram(p); let unit = 0;
    const bind = (n: string, x: WebGLTexture) => { if (u[n] == null) return; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(u[n], unit++); gl.activeTexture(gl.TEXTURE0); };
    gl.uniform2f(u.uR, this.W, this.H); gl.uniform1f(u.t, t); bind('uT', this.tex.T);
    if (u.uP && !un.uP) bind('uP', this.ready.get(this.pp(t))!);
    for (const k in un) {
      const v = un[k];
      if (v instanceof WebGLTexture) bind(k, v);
      else if (typeof v === 'number') gl.uniform1f(u[k], v);
      else if (k === 't1' || k === 't2') gl.uniform1fv(u[k + '[0]'], v as number[]);
      else if (k === 'uB') gl.uniform4fv(u['uB[0]'], v as number[]);
      else { const l = (v as number[]).length; if (u[k] == null) continue; if (l === 2) gl.uniform2fv(u[k], v as number[]); else if (l === 3) gl.uniform3fv(u[k], v as number[]); else if (l === 4) gl.uniform4fv(u[k], v as number[]); else gl.uniformMatrix3fv(u[k], false, v as number[]); }
    }
    if (o.pt) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.drawArrays(gl.POINTS, 0, o.pt); gl.disable(gl.BLEND); return; }
    if (o.blend) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); }
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND);
  }

  // ================= REGIA =================
  scene(T: number) {
    if (T < HALF) { this.off = 0; this.first(T); return; }
    this.off = HALF; const t = T - HALF;
    if (t < 1.52) this.s1(t);
    else if (t < 3.7) this.s2(t);
    else if (t < 5.42) this.s3(t);
    else if (t < 7.56) { if (t > 6.18) this.s5(t); if (t < 6.62) this.s4(t); }
    else if (t < 11.0) { if (t < 9.06) this.s6(t); if (t > 8.84) this.s7(t); }
    else if (t < 11.76) this.s8(t);
    else if (t < 12.62) this.s9(t);
    else if (t < 13.24) this.s10(t);
    else { if (t > 14.26) this.s12(t); if (t < 14.5) this.s11(t); }
  }

  // ================= PRIMA METÀ (0–15 s) =================
  first(t: number) {
    if (t < 1.74) this.fA(t);
    else if (t < 3.52) this.fB(t);
    else if (t < 7.12) { if (t > 5.4) this.fD(t); if (t < 5.68) this.fC(t); }
    else if (t < 8.84) this.fE(t);
    else if (t < 12.29) { if (t > 10.4) this.fG(t); if (t < 10.66) this.fF(t); }
    else this.fH(t);
  }
  // AMORE SOPPRESSO DA RABBIA REPRESSO: pressa
  fA(t: number) {
    const st = [0.32, 0.8, 1.32], lv = [0, 330, 610, 880]; let y = 0, sh = 0;
    st.forEach((s, i) => { const k = P(t, s - 0.02, s + 0.08); y = mix(y, lv[i + 1], k * k * (3 - 2 * k)); if (t > s + 0.05) sh = Math.exp(-(t - s - 0.05) * 14) * Math.sin((t - s) * 70); });
    const end = ei(P(t, 1.56, 1.72)); y = mix(y, 2000, end);
    const am = [430, 270, 130, 44]; let h = am[0]; st.forEach((s, i) => { h = mix(h, am[i + 1], P(t, s - 0.02, s + 0.08)); });
    const w = eo(P(t, 0, 0.2)), top = y + (y < 1 ? 150 * (1 - P(t, 0.3, 0.34)) : 0) + 24;
    const cy = (top + h + 6) / 1080;
    this.text(() => {
      this.tx('AMORE', 540, top + h / 2, mix(820, 1000, w), h, 'r', {ref: 1000 / Math.max(h, 180)});
      if (t > 0.3) this.tx('SOPPRESSO', 540, 180, 990, 220, 'g');
      this.row(470, 200, [['DA', 0.78], ['RABBIA', 0.88]], t);
      if (t > 1.3) this.tx('REPRESSO', 540, 745, 990, 220, 'b');
    });
    this.draw('A', t, {a: [0.5, cy, mix(0.36, 0.385, P(t, 0, 1.6)), y / 1080], b: [sh * 0.012, 0, 0, 0]});
  }
  // NO PRESSO POI FINIRÀ A SOGNARE IN GRANDE: volo tra le nuvole
  fB(t: number) {
    const o1 = ei(P(t, 2.5, 2.64)), wh = ei(P(t, 3.36, 3.52)), g = eo(P(t, 3.14, 3.4));
    this.text(() => {
      if (o1 < 1) this.cam(1 + o1 * 5, 540, 860, () => {
        this.row(330, 260, [['NO', 1.74], ['PRESSO', 1.82]], t); this.row(1330, 280, [['POI', 2.14], ['FINIRÀ', 2.24]], t);
      });
      if (t > 2.6) {
        this.row(300, 200, [['A', 2.62], ['SOGNARE', 2.72]], t);
        const k = pop(t, 3.06); this.tx('IN', 540, 520, 300, 170 * k, 'g', {ref: 300 / 170});
        if (t > 3.14) this.tx('GRANDE', 540, 1080, mix(520, 1010, g) * (1 + 0.25 * P(t, 3.3, 3.52)), mix(300, 860, g) * (1 + 0.25 * P(t, 3.3, 3.52)), 'r');
      }
    });
    this.draw('B', t, {a: [eo(P(t, 1.74, 2.3)), (t - 1.7) * 0.42 + 0.5 * ei(P(t, 3.1, 3.52)), 0, wh * 1.6]});
  }
  // IL TRENO PROMESSO PER STAR BENE CON SÉ STESSO
  fC(t: number) {
    const K = 12, u = P(t, 3.3, 4.96), X = K - 11.5 * Math.pow(1 - u, 2.6), go = ei(P(t, 5.44, 5.68)), sk = -0.35 * Math.pow(1 - u, 1.6);
    this.text(() => {
      const o1 = 1 - ei(P(t, 4.8, 4.92)), of = -go * 1500;
      if (o1 > 0.01) {
        this.row(130, 170, [['IL', 3.46], ['TRENO', 3.64]], t, 'g', {k: o1}); if (t > 3.88) this.tx('PROMESSO', 540, 335, 960 * pop(t, 3.88, 0.12), 170 * o1, 'g', {sk, ref: 960 / 170});
      } else { this.row(130, 170, [['CON', 4.92], ['SÉ', 5.18]], t, 'g', {g: 125, x0: 60 + of, x1: 1020 + of}); this.tx('STESSO', 540 + of, 335, 960, 170 * pop(t, 5.32), 'g', {ref: 960 / 170}); }
      if (t > 4.26) this.row(1620, 170, [['PER', 4.28], ['STAR', 4.42], ['BENE', 4.66]], t, 'g', {x0: 50 + of, x1: 900 + of});
    });
    this.draw('C', t, {a: [X + go * 1.5, K + 1.02, t, K]}, {blend: true});
  }
  // È SOPPRESSO ED È SULLE SUE GAMBE: le lettere si alzano in piedi
  fD(t: number) {
    const up = pop(t, 6.66, 0.24), fl = 1530, h = mix(150, 420, cl(up)), base = mix(fl, 1090, up);
    this.text(() => {
      const sq = eo(P(t, 5.96, 6.08));
      this.row(mix(560, 200, sq), mix(330, 120, sq), [['È', 5.56]], t, 'r', {x0: 60, x1: 180});
      if (t > 5.64) this.tx('SOPPRESSO', 625, mix(560, 200, sq), 790, mix(560, 120, sq) * pop(t, 5.64, 0.12), 'r', {ref: 790 / mix(560, 120, sq)});
      this.row(mix(1000, 380, eo(P(t, 6.62, 6.8))), 190, [['ED', 6.0], ['È', 6.14]], t, 'r', {x0: 60, x1: 560});
      this.row(mix(1000, 380, eo(P(t, 6.62, 6.8))), 190, [['SULLE', 6.22]], t, 'r', {x0: 610, x1: 1020}); 
      if (t > 6.52 && t < 6.66) this.row(1330, 260, [['SUE', 6.52]], t, 'r'); else if (t >= 6.66) this.row(540, 110, [['SUE', 6.0]], t, 'r', {x0: 60, x1: 330});
      if (t > 6.66) this.tx('GAMBE', 540, base - h / 2, 980, h, 'g');
    });
    this.draw('D', t, {a: [base / 1080, fl / 1080, P(t, 6.72, 6.85), eio(P(t, 6.98, 7.12))]});
  }
  // SI ERA CONCESSO UNA NOTTE D'ECCESSO: palla a specchi
  fE(t: number) {
    const z = ei(P(t, 8.6, 8.84)), o = 1 - z;
    this.text(() => {
      this.row(150, 150, [['SI', 7.12], ['ERA', 7.24]], t, 'g', {k: o, g: 125}); if (t > 7.4) this.tx('CONCESSO', 540, 340, 960, 170 * pop(t, 7.4) * o, 'g', {ref: 960 / 170});
      this.row(1330, 170, [['UNA', 7.79], ['NOTTE', 8.02]], t, 'g', {k: o});
      if (t > 8.32) this.tx("D'ECCESSO", 540, 1580, 990, 260 * pop(t, 8.32, 0.12) * o, 'b', {ref: 990 / 260});
    });
    this.draw('E', t, {a: [mix(mix(0.02, 0.33, eo(P(t, 7.1, 7.5))), 4, z), P(t, 8.76, 8.84), 0.76, 0]});
  }
  // DEL RESTO ERA LEI → CHE SI FECE DA PADRE: tabellone
  fF(t: number) {
    const s1 = ['DEL', 'RESTO', 'ERA', 'LEI', ''], s2 = ['CHE', 'SI', 'FECE', 'DA', 'PADRE'];
    const cell = (w: string, r: number, ch: string) => [...w].forEach((c, i) => this.tx(c, (0.02 + (i + 0.5) * 0.192) * 1080, (0.115 + (r + 0.5) * 0.31) * 1080, c === 'I' ? 70 : 148, 236, ch));
    this.text(() => { s1.forEach((w, r) => cell(w, r, 'r')); s2.forEach((w, r) => cell(w, r, 'g')); });
    this.draw('F', t, {t1: [8.74, 8.9, 9.16, 9.34, 99], t2: [9.5, 9.63, 9.75, 10.04, 10.16], a: [ei(P(t, 10.44, 10.66)) * 0.6, mix(1.06, 1, eo(P(t, 8.84, 9.4))) + 0.02 * (t - 8.8), 0, 0]}, {blend: true});
  }
  // NON HA MAI DOVUTO CHIEDERE PERMESSO: porte che si spalancano
  fG(t: number) {
    const cam = 6.6 * eo(P(t, 10.4, 12.0)) * 0.25 + 4.95 * Math.pow(P(t, 10.4, 11.62), 0.95);
    this.text(() => {
      this.row(170, 170, [['NON', 10.58], ['HA', 10.7], ['MAI', 10.84]], t); if (t > 10.98) this.tx('DOVUTO', 540, 375, 960, 180 * pop(t, 10.98), 'g', {ref: 960 / 180});
      if (t > 11.4) this.tx('CHIEDERE', 540, 1475, 960, 180 * pop(t, 11.4), 'g', {ref: 960 / 180}); if (t > 11.78) this.tx('PERMESSO', 540, 1690, 990, 200 * pop(t, 11.78, 0.12), 'g', {ref: 990 / 200});
    });
    this.draw('G', t, {uP: this.ready.get(this.pp(t, CLIPG))!, a: [cam, 0.5, 0.56, 0.36]});
  }
  // CI HO FATTO DA SPECCHIO SUL COMPORTAMENTO ALLE AULE: riflesso, griglia di specchi, ritorno a lui
  fH(t: number) {
    const k = eio(P(t, 13.26, 13.5)), q = eo(P(t, 12.29, 12.55));
    this.text(() => {
      const w1 = 1 - ei(P(t, 13.24, 13.32));
      this.row(120, 140, [['CI', 12.25], ['HO', 12.32], ['FATTO', 12.4]], t, 'r', {k: w1}); if (t > 12.78) this.row(300, 130, [['DA', 12.78]], t, 'r', {k: w1, x0: 60, x1: 330});
      if (t > 12.97) this.tx('SPECCHIO', 540, 1062, 1000, 180 * pop(t, 12.97, 0.12), 'r', {ref: 1000 / 180});
      const o = 1 - ei(P(t, 14.6, 14.74));
      this.row(130, 150, [['SUL', 13.32]], t, 'g', {k: o, x0: 60, x1: 420}); if (t > 13.46) this.tx('COMPORTAMENTO', 540, 335, mix(400, 1000, pop(t, 13.46)), 210 * o, 'g');
      this.row(1720, 190, [['ALLE', 14.08], ['AULE', 14.35]], t, 'g', {k: o});
    });
    this.draw('HH', t, {uP: this.ready.get(this.pp(t, CLIPH))!, a: [k * 1.25, 0, 1 + eo(P(t, 13.46, 13.8)) + eo(P(t, 14.06, 14.45)), 0], b: [q, q * 0.9, 0.5, mix(0.5, 0.355, q)]});
    // iride: torna lui, nella stessa inquadratura con cui parte la scena dopo
    const ir = eio(P(t, 14.6, 14.92));
    if (ir > 0) { this.text(() => 0); this.draw('IRIS', t, {a: [0.5, 0.7, 0.36, ir * 1.15]}, {blend: true}); }
  }

  // 1 — SE LA VIVE COME NON BASTASSE: la scritta non basta mai, continua a moltiplicarsi dietro di lui
  s1(t: number) {
    const z = ei(P(t, 1.12, 1.52)), sc = mix(0.36, 0.385, eo(P(t, 0, 1.2))) * (1 + 0.05 * (1 - eo(P(t, 0.96, 1.3))) * (t > 0.96 ? 1 : 0));
    const Z = Math.pow(26, z), hx = 0.5, hy = 0.70;
    const fx = hx, fy = hy + sc * 0.17; // punto sul berretto
    const mv = (v: number, f: number, g: number) => g + (v - f) * Z;
    const gy = mix(fy, 0.889, z), cx = mv(hx, fx, 0.5), cy = mv(hy, fy, gy);
    this.text(() => {
      const back_ = () => {
        const q = eo(P(t, 0.94, 1.12));
        if (q < 1) {
          const up = -q * 900;
          this.row(230 + up, 320, [['SE', 0.12], ['LA', 0.2]], t, 'r');
          const v = pop(t, 0.32); this.tx('VIVE', 540, 410 + 185 * v + up, 980, 370 * v, 'r', {ref: 980 / 370});
        }
        if (q > 0) for (let i = 0; i < 9; i++) { // fisarmonica di righe
          const ph = (n: number) => { const k = n - (t - 0.94) * 2.6; return 150 * k + 46 * Math.sin(k * 1.15 + 1) + (1 - q) * 1500; };
          const y0 = ph(i), y1 = ph(i + 1); this.tx('BASTASSE', 540, (y0 + y1) / 2, 1010, (y1 - y0) * 0.86, 'r');
        }
      };
      this.cam(Z > 1 ? Math.pow(Z, 0.5) : 1, 540, fy * 1080, back_);
      this.cam(Math.pow(Z, 0.8), 540, fy * 1080, () => {
        this.row(1455, 170, [['COME', 0.48], ['NON', 0.78]], t);
        this.tx('BASTASSE', 540, 1665, mix(300, 980, pop(t, 0.96, 0.2)) * (t > 0.96 ? 1 : 0), 220, 'g');
      });
    });
    this.draw('S1', t, {a: [cx, cy, sc * Z, 0], b: [1 - z, Math.pow(P(t, 1.38, 1.5), 2), 0, 0]});
  }

  // 2 — ABBASTANZA / FELICI: gocce che diventano un sorriso, e il sorriso crolla
  s2(t: number) {
    const g = eio(P(t, 2.22, 2.56)), flip = P(t, 3.1, 3.42), cur = mix(1, -1, flip <= 0 ? 0 : back(flip));
    const dive = Math.pow(P(t, 3.34, 3.64), 2.2), B: number[] = [];
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4 + 0.6, T_ = t - 1.46, rise = eo(P(t, 1.46 + i * 0.03, 2.0 + i * 0.03));
      const ax = 0.40 * Math.sin(a + T_ * 1.7), ay = mix(-1.5, 0.2 + 0.42 * Math.cos(a * 1.7 + T_ * 2.1), rise), az = 0.34 * Math.cos(a * 0.9 + T_ * 2.6), ar = 0.1 + 0.075 * ((i * 37) % 10) / 10;
      let sx, sy, sz = 0.0, sr;
      if (i < 2) { sx = i ? 0.2 : -0.2; sy = 0.46; sr = 0.098 * (1 - 0.25 * Math.exp(-Math.pow((t - 2.95) / 0.05, 2))); }
      else { const k = (i - 5) / 3; sx = k * 0.31; sy = 0.12 + cur * 0.17 * (k * k - 0.45); sr = 0.066; }
      B.push(mix(ax, sx, g), mix(ay, sy, g), mix(az, sz, g), mix(ar, sr, g) * (0.2 + 0.8 * rise));
    }
    const wob = Math.sin(t * 2) * 0.03;
    // camera: tuffo dentro l'occhio
    const cz = mix(mix(2.0, 1.72, P(t, 1.46, 3.3)), 0.105, dive), cx = mix(wob, 0.2, eio(P(t, 3.3, 3.52))), cy = mix(0, 0.46, eio(P(t, 3.3, 3.52)));
    this.text(() => {
      const o1 = 1 - eo(P(t, 2.26, 2.42));
      if (o1 > 0.01) {
        const dy = -(1 - o1) * 700;
        this.row(260, 180, [['COME', 1.46], ['NON', 1.58], ['SIA', 1.72]], t, 'g', {dy});
        if (t > 1.86) { const w = eo(P(t, 1.86, 2.26)); this.tx('ABBASTANZA', 540, 900 + dy * 0.2, mix(260, 1000, w), mix(980, 560, w) * o1, 'r'); }
      }
      const f = Math.pow(8, dive), sag = flip > 0 ? eo(flip) : 0;
      this.cam(f, 720, 600, () => {
        this.row(1220, 160, [['PER', 2.3], ['ESSER', 2.5]], t);
        const n = 'FELICI', ws = [190, 180, 160, 80, 190, 80]; let x = 540 - (ws.reduce((a, b) => a + b) + 5 * 20) / 2;
        for (let i = 0; i < 6; i++) { // le lettere cadono quando il sorriso crolla
          const k = pop(t, 2.7 + i * 0.012), s = sag * (0.5 + ((i * 7) % 5) / 5);
          this.tx(n[i], x + ws[i] / 2, 1480 + s * 70 + Math.pow(P(t, 3.25 + i * 0.02, 3.8), 2) * 500, ws[i], 300 * k, 'g', {ref: ws[i] / 300, r: s * (i % 2 ? 0.16 : -0.13)}); x += ws[i] + 20;
        }
      });
    });
    this.draw('S2', t, {uB: B, uCam: [cx, cy, cz], a: [mix(0.22, 0.12, g), P(t, 3.6, 3.66), 0, 0]});
  }

  // 3 — DENTRO: si entra nella sua sagoma, ancora e ancora
  s3(t: number) {
    const zt = 1 + (t - 3.66) * 3.1 + 2.2 * ei(P(t, 5.0, 5.42));
    this.text(() => {
      const o1 = ei(P(t, 4.4, 4.56));
      if (o1 < 1) this.cam(1 + 0.1 * (t - 3.7) + o1 * 5, 540, 900, () => {
        this.row(530, 240, [['NON', 3.74], ['SA', 3.96]], t); this.row(815, 240, [['CHE', 4.08], ['HA', 4.2]], t);
        const d = pop(t, 4.28, 0.12); this.tx('DENTRO', 540, 1130, 980, 330 * d, 'g', {ref: 980 / 330});
      });
      const o2 = ei(P(t, 5.26, 5.42));
      if (t > 4.46 && o2 < 1) this.cam(1 + 0.09 * (t - 4.48) + o2 * 5, 540, 900, () => {
        this.row(640, 260, [['TUTTE', 4.48], ['LE', 4.74]], t, 'g', {x0: 90, x1: 990});
        this.tx('RISPOSTE', 540, 995, mix(400, 900, pop(t, 4.94)), t > 4.94 ? 350 : 0, 'g');
      });
    });
    this.draw('S3', t, {a: [zt, 9.0, 0, 0]});
  }

  // 4 — CICATRICI: la superficie si apre, dentro brucia
  s4(t: number) {
    const cut = eo(P(t, 5.62, 5.86)) * 1.0, brk = ei(P(t, 6.22, 6.6)) * 0.62;
    this.text(() => this.tx('SOTTO', 540, 330, mix(500, 980, pop(t, 5.42)), 300 * pop(t, 5.42), 'r', {ref: 980 / 300}));
    this.draw('S4', t, {uD: this.ready.get('reel/cicatrici.png')!, a: [P(t, 5.4, 6.25), brk, 1, cut], b: [mix(1.0, 1.09, P(t, 5.38, 6.6)), mix(-2.6, -0.7, eio(P(t, 5.38, 6.4))), 0.55 + 0.45 * Math.sin(t * 9) * P(t, 5.7, 6), 0]}, {blend: true});
  }

  // 5 — INVISIBILI: c'è, ma si vede solo da come piega le linee
  s5(t: number) {
    const k = eo(P(t, 6.3, 6.8)), out = eio(P(t, 7.28, 7.56));
    this.text(() => {
      const o = 1 - ei(P(t, 7.3, 7.46));
      this.row(260, 230, [['MA', 6.36], ['SONO', 6.46]], t, 'g', {k: o});
      this.tx('INVISIBILI', 540, 1300, mix(200, 1000, pop(t, 6.66, 0.22)), t > 6.66 ? 400 * o : 0, 'g');
    });
    this.draw('S5', t, {a: [0.5, mix(0.5, 0.42, P(t, 6.2, 7.5)), mix(0.44, 0.5, P(t, 6.2, 7.5)), 1], b: [k * (1 - out), mix(0.5, 0.1, out), 0, P(t, 7.5, 7.56)]});
  }

  // 6 — IO L'HO AMATA: le linee si sciolgono in polvere e diventano un cuore
  s6(t: number) {
    const beat = (s: number) => (t < s ? 0 : Math.exp(-(t - s) * 9)), bt = beat(8.42) + beat(8.66) * 1.3 + 0.5 * beat(8.0);
    const ex = ei(P(t, 8.76, 9.08));
    this.text(() => 0);
    this.draw('S6', t, {a: [P(t, 7.7, 8.2) * (1 + bt), 0, 0, 0]});
    const boom = 1 + ex * 2;
    this.draw('PTS', t, {a: [P(t, 7.46, 8.1), bt, mix(-1.1, 0.42, eio(P(t, 7.5, 9.0))), ex * 1.4], b: [1, boom * cl(P(t, 7.5, 7.56) + 0.0), 0, 0]}, {pt: 90000});
    this.text(() => {
      const f = 1 + ex * 3, o1 = 1 - ei(P(t, 8.42, 8.56));
      this.row(220, 170, [['UNO', 7.52], ['DIRÀ', 7.78]], t, 'g', {k: o1}); this.row(425, 170, [['DI', 8.1], ['LEI', 8.26]], t, 'g', {k: o1, g: 135});
      this.cam(f, 540, 730, () => {
        this.row(1250, 200, [['IO', 8.42], ["L'HO", 8.52]], t);
        const k = pop(t, 8.66, 0.12); this.tx('AMATA', 540, 1540, 990, 320 * k * (1 + 0.15 * beat(8.66)), 'g', {ref: 990 / 320});
      });
    });
    this.draw('S6T', t, {}, {blend: true});
  }

  // 7 — LIVIDI: fluido vero, il testo viene trascinato dall'inchiostro
  s7(t: number) {
    const gl = this.gl, up = (x: WebGLTexture, f: number) => {
      const n = 90 * 160 * 2, s = this.disp.subarray(f * n, (f + 1) * n), q = new Float32Array(n); for (let i = 0; i < n; i++) q[i] = s[i] / 32767;
      gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, 90, 160, 0, gl.RG, gl.FLOAT, q);
    };
    const second = t >= 10.02, fl = P(t, 10.62, 10.98);
    up(this.tex.V, this.ff(t)); up(this.tex.V0, this.ff(second ? 10.5 : 9.5));
    this.text(() => {
      const c = 1 + 0.05 * (t - 8.9);
      this.cam(c, 540, 900, () => {
        if (!second) {
          this.row(430, 220, [['MA', 8.94], ['AVEVA', 9.12]], t);
          this.tx("L'ANIMA", 540, 860, 960, 560 * pop(t, 9.42), 'g', {ref: 960 / 560});
        } else {
          this.row(470, 250, [['PIENA', 10.02], ['DI', 10.38]], t);
          this.tx('LIVIDI', 540, 970, 960, 620 * pop(t, 10.48), 'g', {ref: 960 / 620});
        }
      });
    });
    const f = this.ready.get(`reel/f/${String(this.ff(t)).padStart(3, '0')}.webp`)!;
    // prima dell'arrivo della voce la parola resta ferma, poi viene portata via
    const pull = second ? Math.pow(P(t, 10.66, 11.0), 2) * 1.3 : Math.pow(P(t, 9.6, 10.1), 2) * 0.42;
    this.draw('S7', t, {uF: f, uV: this.tex.V, uV0: this.tex.V0, a: [t < 9.1 ? 1.7 * eio(P(t, 8.84, 9.06)) : 9, pull, ei(fl) * 1.15, 0]}, {blend: true});
  }

  // 8 — ABBRACCIO: due corpi si incatenano attorno alla parola
  s8(t: number) {
    const k = eo(P(t, 10.92, 11.5)), out = ei(P(t, 11.56, 11.78));
    const eu = (x: number, y: number, z: number) => { // matrice (colonne) R = Rz Ry Rx
      const [a, b, c, d, e, f] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y), Math.cos(z), Math.sin(z)];
      return [c * e, c * f, -d, b * d * e - a * f, b * d * f + a * e, b * c, a * d * e + b * f, a * d * f - b * e, a * c];
    };
    const dr = (t - 11) * 0.5;
    this.text(() => {
      this.cam(1 + out * 7, 540, 960, () => {
        this.row(280, 170, [['CHE', 10.92], ['AD', 11.06], ['OGNI', 11.18]], t);
        if (t > 11.32) { const s = pop(t, 11.32, 0.14); this.tx('ABBRACCIO', 540, 960, 1000 * mix(0.5, 1, s), 400 * mix(0.5, 1, s), 'r', {ref: 2.5}); }
      });
    });
    this.draw('S8', t, {
      uA: eu(mix(1.4, 0.3, k), mix(2.6, 0.02, k) + dr * 0.4, 0.2), uBm: eu(mix(-0.6, 1.22, k), mix(-2.4, -0.12, k) - dr * 0.5, mix(1.2, 0.12, k)),
      uPa: [mix(-1.6, -0.2, k), mix(0.8, 0.05, k), 0, 0.37], uPb: [mix(1.6, 0.2, k), mix(-0.8, -0.1, k), 0, 0.37],
      a: [mix(0.03, 0.088, k), mix(mix(2.4, 2.05, k), 0.25, out), P(t, 11.68, 11.76), 0],
    });
  }

  // 9 — SPERANZA: luce volumetrica che si spegne
  s9(t: number) {
    const on = eo(P(t, 11.72, 11.95)), off = P(t, 12.44, 12.6), fl = off > 0 && off < 1 ? (Math.sin(t * 190) > 0 ? 1 : 0.35) : 1;
    const L = on * (1 - off * off) * fl * (t > 12.14 ? 1.15 : 0.75);
    this.text(() => {
      this.cam(1 + 0.08 * (t - 11.72), 540, 700, () => {
        this.row(320, 220, [['NON', 11.72], ['LESSE', 11.86]], t, 'r');
        this.tx('SPERANZA', 540, 630, mix(700, 970, pop(t, 12.14)), t > 12.14 ? 330 : 0, 'r');
      });
    });
    this.draw('S9', t, {a: [0.5, mix(0.86, 0.83, P(t, 11.72, 12.6)), mix(0.37, 0.4, P(t, 11.72, 12.6)), 0], b: [mix(0.15, 0.85, eio(P(t, 11.7, 12.6))), 0.48, cl(L, 0, 1.2), 0]});
  }

  // 10 — OMBRE: lettere vere in 3D, il sole gira
  s10(t: number) {
    const up = pop(t, 12.8, 0.26), out = ei(P(t, 13.06, 13.24)), k = P(t, 12.6, 13.24);
    this.text(() => {
      const o = 1 - out;
      this.row(300, 230, [['MA', 12.62], ['SOLO', 12.78]], t, 'g', {k: o});
    });
    this.draw('S10', t, {uD: this.ready.get('reel/ombre.png')!, a: [mix(mix(0.5, 0.62, k), 1.35, out), mix(-0.35, 0.22, eio(k)), mix(mix(2.05, 1.85, k), 1.2, out), Math.max(up, 0.02)], b: [mix(-1.0, 0.75, eio(k)), mix(0.75, 0.42, k), P(t, 13.16, 13.24), 0]});
  }

  // 11 — PASSATI IRRIPETIBILI: le sue versioni di prima, in fila dietro di lui
  s11(t: number) {
    const sp = eo(P(t, 13.24, 13.7)), out = ei(P(t, 14.26, 14.5));
    this.text(() => {
      this.row(215, 190, [['DI', 13.18], ['PASSATI', 13.32]], t, 'r');
      const w = pop(t, 13.72, 0.18);
      if (t > 13.72) {
        this.tx('IRRIPETIBILI', 540, 1440, mix(300, 1000, w), 250, 'g');
        for (let i = 1; i < 4; i++) { const s = 13.72 + i * 0.14; if (t > s) this.tx('IRRIPETIBILI', 540, 1440 + 125 + i * 78 - 20, 1000, 56 * pop(t, s), i % 2 ? 'b' : 'g', {ref: 1000 / 56}); }
      }
    });
    const un: Record<string, number | number[] | WebGLTexture> = {a: [sp, mix(0.65, 0.615, P(t, 13.24, 14.4)), mix(0.37, 0.395, P(t, 13.24, 14.4)), 0], b: [P(t, 13.2, 13.62) * 6.5, out * 1.6, 0, 0]};
    for (let k = 1; k <= 6; k++) { un['e' + k] = this.ready.get(this.pp(t - k * 0.3))!; }
    this.draw('S11', t, un, {blend: true});
  }

  // 12 — firma; l'ultimo colore è il primo: il video ricomincia da solo
  s12(t: number) {
    const k = pop(t, 14.34, 0.2), s = eo(P(t, 14.4, 14.85)), out = eio(P(t, 14.86, 15));
    this.text(() => {
      if (k <= 0) return;
      this.cam(1.03 - 0.03 * s, 540, 880, () => {
        this.tx('22', 540, 760, 860, 660 * k * (1 - out * 0), 'g', {ref: 860 / 660}); this.tx('SIMBA', 540, 1240, 860 * pop(t, 14.44, 0.18), 220, 'g', {ref: 860 / 220});
      });
    });
    this.draw('S12', t, {a: [0.95 * s, 0, 0, 0]});
  }

  // quanti sotto-fotogrammi per la sfocatura di movimento
  sub(T: number) { const t = T - HALF; return T < HALF ? (T > 1.7 && T < 3.55 ? 4 : 5) : (t > 1.5 && t < 3.72) || (t > 10.98 && t < 11.76) || (t > 12.6 && t < 13.24) ? 3 : 5; }

  /** immagini che servono all'istante T */
  needs(T: number): string[] {
    const t = T - HALF, o: string[] = [];
    if (T < HALF) {
      if (T < 1.76) o.push(this.pp(T, 0));
      if (T > 3.4 && T < 5.75) o.push(this.pp(T, 0));
      if (T > 10.4 && T < 12.3) o.push(this.pp(T, CLIPG));
      if (T > 12.2) o.push(this.pp(T, CLIPH));
      if (T > 14.58) o.push(this.pp(T, 0));
      return o;
    }
    if (t < 1.6 || (t > 3.6 && t < 5.5) || (t > 6.1 && t < 7.7) || (t > 11.7 && t < 12.7) || t > 13.2) o.push(this.pp(t, HALF));
    if (t > 13.2) for (let k = 1; k <= 6; k++) o.push(this.pp(t - k * 0.3, HALF));
    if (t > 8.8 && t < 11.05) o.push(`reel/f/${String(this.ff(t)).padStart(3, '0')}.webp`);
    return o;
  }

  async frame(f: number, subs?: number) {
    const t = f / FPS, gl = this.gl;
    const need = new Set([...this.needs(t), ...this.needs(Math.min(t + 0.5 / FPS, DUR - 1e-4))]);
    await Promise.all([...need].map((x) => this.img(x, x.includes('/q/'))));
    for (const [k, x] of this.ready) if (/\/(q|f)\//.test(k) && !need.has(k) && this.ready.size > 24) { gl.deleteTexture(x); this.ready.delete(k); this.frames.delete(k); }
    const N = subs ?? this.sub(t);
    gl.viewport(0, 0, this.W, this.H);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.acc); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    for (let i = 0; i < N; i++) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      this.scene(Math.min(t + (i / N) * (0.5 / FPS), DUR - 1e-4));
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.acc); gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, 1 / N); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE);
      this.post(t, this.tex.F, 0, 0, true); gl.disable(gl.BLEND);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    let hit = 0; for (const h of [...[0.32, 0.8, 1.32, 3.18, 5.68, 6.7, 8.36, 9.42, 10.24, 11.82, 13.01, 13.5].map((x) => x - HALF), 0.96, 1.86, 2.7, 4.28, 4.94, 5.62, 6.66, 8.66, 10.48, 11.32, 12.14, 12.8, 13.72, 14.34]) if (t - HALF >= h) hit = Math.max(hit, Math.exp(-(t - HALF - h) * 16));
    this.post(t, this.tex.A, 0.0015 + 0.013 * hit, 0.075, false); gl.finish();
  }
  post(t: number, src: WebGLTexture, ca: number, gn: number, raw: boolean) {
    const gl = this.gl, {p, u} = this.prog[raw ? 'COPY' : 'POST'] ?? (this.prog.COPY = this.mk(VS, `#version 300 es
precision highp float;out vec4 O;uniform sampler2D uS;void main(){O=vec4(texelFetch(uS,ivec2(gl_FragCoord.xy),0).rgb,1);}`, 'COPY'));
    gl.useProgram(p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, src); gl.uniform1i(u.uS, 0);
    if (!raw) { gl.uniform2f(u.uR, this.W, this.H); gl.uniform1f(u.t, t); gl.uniform1f(u.ca, ca); gl.uniform1f(u.gn, gn); }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
