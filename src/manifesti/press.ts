/** Strumenti da tipografo su canvas 2D: parole sempre a proporzioni naturali (si sceglie la larghezza del carattere, non si stira). */
export const PAPER = '#e2d8c4', INK = '#1f1d1d', BRICK = '#94483a', TEAL = '#34565a', OCRA = '#bf9858', ASH = '#8f887b', NIGHT = '#2a2f3b';
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const P = (t: number, a: number, b: number) => cl((t - a) / (b - a));
export const eo = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
export const ei = (x: number) => x * x * x;
export const eio = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const rnd = (i: number) => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const ST = ['ultra-condensed', 'extra-condensed', 'condensed', 'semi-condensed', 'normal', 'semi-expanded', 'expanded'];
export type W = [string, number];
export type Box = {w: string; t: number; x: number; y: number; h: number; st: number; bw: number; row: number; i: number};
export type Row = {ws: W[]; k?: number; c?: string};
export type Opt = {c?: string; r?: number; s?: number; al?: number; st?: number; align?: 'left' | 'center'; stroke?: number};

export class Press {
  cv: HTMLCanvasElement; c: CanvasRenderingContext2D; k: number;
  m = new Map<string, number>(); cap = 0.686; lay = new Map<string, Box[]>();
  constructor(w: number, h: number) { this.cv = document.createElement('canvas'); this.cv.width = w; this.cv.height = h; this.c = this.cv.getContext('2d', {willReadFrequently: true})!; this.k = w / 1920; }
  begin(bg: string) { const c = this.c; c.setTransform(this.k, 0, 0, this.k, 0, 0); c.globalAlpha = 1; c.fillStyle = bg; c.fillRect(0, 0, 1920, 1080); c.save(); }
  end() { this.c.restore(); }
  font(size: number, st: number) { const c = this.c as CanvasRenderingContext2D & {letterSpacing: string}; c.font = `900 ${size}px Manifesto`; c.fontStretch = ST[st] as 'normal'; c.letterSpacing = -size * 0.012 + 'px'; c.textBaseline = 'alphabetic'; }
  /** larghezza della parola per altezza maiuscola 1 */
  ratio(w: string, st: number) { const k = w + st; let v = this.m.get(k); if (v == null) { this.c.save(); this.font(200, st); v = this.c.measureText(w).width / (200 * this.cap); this.c.restore(); this.m.set(k, v); } return v; }
  /** parola centrata in (x,y), h = altezza delle maiuscole */
  word(w: string, x: number, y: number, h: number, o: Opt = {}) {
    if (h < 1) return; const c = this.c, st = o.st ?? 2, bw = this.ratio(w, st) * h; c.save(); c.translate(x, y); if (o.r) c.rotate(o.r); if (o.s != null) c.scale(o.s, o.s);
    c.globalAlpha *= o.al ?? 1; this.font(h / this.cap, st); const px = o.align === 'left' ? 0 : -bw / 2;
    if (o.stroke) { c.strokeStyle = o.c ?? INK; c.lineWidth = o.stroke; c.lineJoin = 'round'; c.strokeText(w, px, h / 2); } else { c.fillStyle = o.c ?? INK; c.fillText(w, px, h / 2); } c.restore();
  }
  /** la parola più grande che entra in bw x bh, senza deformarla */
  fit(w: string, bw: number, bh: number) { let b = {h: 0, st: 0}; for (let st = 0; st < 7; st++) { const h = Math.min(bh, bw / this.ratio(w, st)); if (h >= b.h - 0.5) b = {h, st}; } return b; }
  /** blocco tipografico: righe giustificate a tutta larghezza, ognuna con la sua misura */
  block(rows: Row[], x0: number, y0: number, x1: number, y1: number, gap = 34): Box[] {
    const key = JSON.stringify([rows, x0, y0, x1, y1, gap]); const old = this.lay.get(key); if (old) return old;
    const bw = x1 - x0, bh = y1 - y0 - gap * (rows.length - 1), tk = rows.reduce((a, r) => a + (r.k ?? 1), 0), SP = 0.44;
    const rw = (r: Row, st: number) => r.ws.reduce((a, [w]) => a + this.ratio(w, st), 0) + SP * (r.ws.length - 1);
    const q = rows.map((r) => { const h = (bh * (r.k ?? 1)) / tk; let b = {st: 0, h: 0, d: 1e9}; for (let st = 0; st < 7; st++) { const hh = bw / rw(r, st), d = Math.abs(Math.log(hh / h)); if (d < b.d) b = {st, h: Math.min(hh, h * 1.45), d}; } return b; });
    const sum = q.reduce((a, b) => a + b.h, 0), f = Math.min(1, bh / sum); let y = y0 + (y1 - y0 - sum * f - gap * (rows.length - 1)) / 2; const out: Box[] = []; let n = 0;
    rows.forEach((r, ri) => { const h = q[ri].h * f, st = q[ri].st, tw = rw(r, st) * h; let x = (x0 + x1) / 2 - tw / 2; r.ws.forEach(([w, t]) => { const a = this.ratio(w, st) * h; out.push({w, t, x: x + a / 2, y: y + h / 2, h, st, bw: a, row: ri, i: n++}); x += a + SP * h; }); y += h + gap; });
    this.lay.set(key, out); return out;
  }
  /** colpo di timbro: la parola arriva intera e si assesta in un decimo di secondo */
  hit(t: number, s: number, amt = 0.22) { return 1 + amt * Math.pow(1 - P(t, s, s + 0.11), 2); }
  say(bs: Box[], t: number, col: string | ((b: Box) => string), f?: (b: Box) => Opt & {dx?: number; dy?: number}) {
    for (const b of bs) if (t >= b.t) { const o = f?.(b) ?? {}; this.word(b.w, b.x + (o.dx ?? 0), b.y + (o.dy ?? 0), b.h, {st: b.st, c: typeof col === 'string' ? col : col(b), ...o, s: (o.s ?? 1) * this.hit(t, b.t)}); }
  }
  poly(w: number, h: number, seed: number, g = 0, am = 5) {
    const c = this.c, n = (l: number) => Math.max(3, Math.round(l / 17)); c.beginPath(); let i = seed * 97, f = true;
    const pt = (x: number, y: number) => { f ? c.moveTo(x, y) : c.lineTo(x, y); f = false; };
    const a = w / 2 + g, b = h / 2 + g; const e = (L: number, fn: (k: number, j: number) => void) => { const m = n(L); for (let k = 0; k < m; k++) fn(k / m, (rnd(i++) - 0.5) * 2 * am); };
    e(w, (k, j) => pt(-a + 2 * a * k, -b + j)); e(h, (k, j) => pt(a + j, -b + 2 * b * k)); e(w, (k, j) => pt(a - 2 * a * k, b + j)); e(h, (k, j) => pt(-a + j, b - 2 * b * k)); c.closePath();
  }
  /** striscia di carta strappata, con bordo bianco e ombra */
  strip(x: number, y: number, w: number, h: number, col: string, r = 0, seed = 1, s = 1) {
    const c = this.c; c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s);
    for (const [d, a] of [[22, 0.1], [14, 0.14], [8, 0.18]]) { c.save(); c.translate(d * 0.5, d); c.fillStyle = `rgba(15,12,10,${a})`; this.poly(w, h, seed, 5); c.fill(); c.restore(); }
    c.fillStyle = '#e9e2d3'; this.poly(w, h, seed + 1, 5, 6); c.fill(); c.fillStyle = col; this.poly(w, h, seed, -1, 4); c.fill(); c.restore();
  }
  /** parola su striscia incollata */
  tag(w: string, x: number, y: number, h: number, bg: string, c: string, t: number, s0: number, o: {r?: number; st?: number; seed?: number; px?: number} = {}) {
    if (t < s0) return; const st = o.st ?? 2, bw = this.ratio(w, st) * h, s = this.hit(t, s0, 0.3); this.strip(x, y, bw + (o.px ?? h * 0.5), h * 1.42, bg, o.r ?? 0, o.seed ?? 3, s); this.word(w, x, y, h, {st, c, r: o.r, s});
  }
}
