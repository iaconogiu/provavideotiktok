import data from './words.json';
import {ASH, BRICK, INK, NIGHT, OCRA, P, PAPER, TEAL, cl, ei, eio, eo, mix, rnd, type Press, type W} from './press';

/** Un manifesto per frase: bg = colore della carta, t0 = quando arriva, a = verso dello strappo (giri), draw = parole a tempo. */
export type Poster = {t0: number; d?: number; tr?: 'rip' | 'slap'; a?: number; bg: string; draw: (p: Press, t: number) => void};
const L = data as W[][];
const q = (l: number, a = 0, b = 99) => L[l].slice(a, b) as W[];
const T = (l: number, i = 0) => L[l][i][1];
const X0 = 130, X1 = 1790, Y0 = 120, Y1 = 960;
const pre = 0.15; // lo strappo comincia un attimo prima della parola

export const POSTERS: Poster[] = [
  // È SEMPRE MEGLIO IL RICORDO / CHE IL PRESENTE STESSO — il ricordo lascia copie di sé, il presente no
  {t0: 0, bg: PAPER, draw: (p, t) => {
    const k = eio(P(t, 0.86, 1.02)), b = p.block([{ws: q(0, 0, 3)}, {ws: q(0, 3), k: 1.7}], X0, mix(200, 110, k), X1, mix(880, 560, k));
    const r = b[4]; if (t > r.t) for (let i = 5; i > 0; i--) { const e = eo(P(t, r.t, r.t + 0.5)); p.word(r.w, r.x + i * 15 * e, r.y + i * 15 * e, r.h, {st: r.st, c: BRICK, al: 0.5 - i * 0.07}); }
    p.say(b, t, (x) => (x.i === 4 ? BRICK : INK));
    p.say(p.block([{ws: q(1)}], X0, 680, X1, 960), t, INK);
  }},
  // TRA COPPIA VINCE L'ORGOGLIO — l'orgoglio si prende tutto lo spazio
  {t0: T(2) - pre, a: 0.02, bg: BRICK, draw: (p, t) => {
    const k = eo(P(t, T(2, 3), T(2, 3) + 0.45)); p.say(p.block([{ws: q(2, 0, 2)}, {ws: q(2, 2, 3)}], X0, mix(160, 105, k), X1, mix(920, 420, k)), t, PAPER);
    const f = p.fit("L'ORGOGLIO", 1680, 480); if (t > T(2, 3)) p.word("L'ORGOGLIO", 960, 720, f.h * mix(0.55, 1, k) * (1 + 0.03 * P(t, 2.9, 3.3)), {st: f.st, c: INK});
  }},
  // VINCE SEMPRE UN TERZO — una striscia nuova spinge via le altre due
  {t0: T(3) - 0.12, tr: 'slap', a: 0.25, d: 0.26, bg: PAPER, draw: (p, t) => {
    const k = eo(P(t, T(3, 2) - 0.02, T(3, 2) + 0.28)), h = mix(340, 235, k);
    const a = p.fit('VINCE', 1660, h), b = p.fit('SEMPRE', 1660, h);
    if (t > T(3)) p.word('VINCE', 960, mix(320, 215, k), a.h * p.hit(t, T(3)), {st: a.st});
    if (t > T(3, 1)) p.word('SEMPRE', 960, mix(760, 510, k), b.h * p.hit(t, T(3, 1)), {st: b.st});
    if (t > T(3, 2) - 0.02) { p.strip(960, mix(1300, 815, k), 2100, 290, TEAL, -0.025, 7); p.c.save(); p.c.translate(960, mix(1300, 815, k)); p.c.rotate(-0.025); const u = p.block([{ws: q(3, 2)}], -640, -95, 640, 95); p.say(u, t, PAPER); p.c.restore(); }
  }},
  // SPERO GIUSTIFICHI IL FINE
  {t0: T(4) - pre, a: 0.5, bg: TEAL, draw: (p, t) => { p.say(p.block([{ws: q(4, 0, 1)}, {ws: q(4, 1, 2), k: 1.1}, {ws: q(4, 2), k: 1.5}], X0, Y0, X1, Y1), t, (b) => (b.i === 3 ? OCRA : PAPER)); }},
  // PERCHÉ USO OGNI MEZZO — tagliato a metà
  {t0: T(5) - 0.12, a: 0.27, bg: OCRA, draw: (p, t) => {
    p.say(p.block([{ws: q(5, 0, 3)}], X0, 110, X1, 330), t, INK);
    const s = T(5, 3), f = p.fit('MEZZO', 1660, 480); if (t < s) return; const d = 46 * eo(P(t, s + 0.14, s + 0.4)), c = p.c, y = 670;
    for (const g of [-1, 1]) { c.save(); c.beginPath(); c.rect(0, g < 0 ? 0 : y, 1920, g < 0 ? y : 600); c.clip(); p.word('MEZZO', 960 + g * d, y + g * d * 0.1, f.h * p.hit(t, s), {st: f.st}); c.restore(); }
    if (d > 1) { c.fillStyle = '#e9e2d3'; c.fillRect(0, y - 3, 1920, 7); }
  }},
  // NON MI FACCIO IMPIETOSIRE — una parola alla volta, ferme
  {t0: T(6) - pre, a: 0.75, bg: INK, draw: (p, t) => {
    const s = T(6, 3), b = t < T(6, 1) ? p.block([{ws: q(6, 0, 1)}], 300, 200, 1620, 880) : t < s ? p.block([{ws: q(6, 1, 2)}, {ws: q(6, 2, 3)}], X0, Y0, X1, Y1) : p.block([{ws: q(6, 3)}], 110, 300, 1810, 780);
    p.say(b, t, t < s ? PAPER : OCRA);
  }},
  // PERCHÉ ANCH'IO ERO A PEZZI — la parola si spacca e i pezzi si spostano
  {t0: T(7) - pre, a: 0.1, bg: PAPER, draw: (p, t) => {
    p.say(p.block([{ws: q(7, 0, 2)}, {ws: q(7, 2, 4), k: 0.8}], X0, 105, X1, 510), t, INK);
    const s = T(7, 4); if (t < s) return; const f = p.fit('PEZZI', 1660, 420), k = eo(P(t, s + 0.1, s + 0.5)), c = p.c, n = 9;
    for (let i = 0; i < n; i++) { const a = 130 + (i * 1660) / n, w = 1660 / n, r = rnd(i + 3) - 0.5, up = i % 2 ? 1 : -1, sk = 46 * (rnd(i * 3) - 0.5) * 2, sk2 = 46 * (rnd((i + 1) * 3) - 0.5) * 2;
      c.save(); c.translate(960 + r * 30 * k, 760 + up * (14 + 36 * Math.abs(r)) * k); c.rotate(r * 0.13 * k); c.translate(-960, -760); c.beginPath(); c.moveTo(i ? a + sk : -200, 480); c.lineTo(i < n - 1 ? a + w + sk2 : 2200, 480); c.lineTo(i < n - 1 ? a + w - sk2 : 2200, 1080); c.lineTo(i ? a - sk : -200, 1080); c.closePath(); c.clip();
      p.word('PEZZI', 960, 760, f.h * p.hit(t, s), {st: f.st, c: BRICK}); c.restore(); }
  }},
  // PER NON CHIAMARMI BASTARDO → DICEVI DIVERSO incollato sopra
  {t0: T(8) - pre, a: 0.52, bg: NIGHT, draw: (p, t) => {
    p.say(p.block([{ws: q(8, 0, 3)}], X0, 110, X1, 330), t, PAPER);
    const s = T(8, 3), f = p.fit('BASTARDO', 1680, 460); if (t > s) p.word('BASTARDO', 960, 660, f.h * p.hit(t, s), {st: f.st, c: '#a9574a'});
    const a = T(9, 0) - 0.05; if (t < a) return; const k = eo(P(t, a, a + 0.22)); p.strip(mix(3000, 960, k), 665, 1830, 500, PAPER, mix(0.2, -0.03, k), 5);
    const c = p.c; c.save(); c.translate(960, 665); c.rotate(-0.03); p.say(p.block([{ws: q(9, 0, 1)}], -820, -205, 820, -70), t, INK);
    if (t > T(9, 1)) { // ogni lettera di DIVERSO ha un carattere diverso
      const st = [6, 0, 4, 1, 6, 2, 5], h = 215, w = [...'DIVERSO'].map((l, i) => p.ratio(l, st[i]) * h), tot = w.reduce((x, y) => x + y) + 6 * 22, z = Math.min(1, 1640 / tot); let x = (-tot * z) / 2;
      [...'DIVERSO'].forEach((l, i) => { p.word(l, x + (w[i] * z) / 2, 78, h * z * p.hit(t, T(9, 1)), {st: st[i], c: i % 2 ? TEAL : BRICK}); x += (w[i] + 22) * z; }); }
    c.restore();
  }},
  // HO SACRIFICATO TUTTO — un muro di TUTTO che se ne va; E NON CONOSCO I PREMI
  {t0: T(10) - pre, a: 0.0, bg: BRICK, draw: (p, t) => {
    const s = T(10, 2), e = T(11);
    if (t < s) { p.say(p.block([{ws: q(10, 0, 1)}, {ws: q(10, 1, 2), k: 1.3}], X0, Y0, X1, Y1), t, PAPER); return; }
    for (let r = 0; r < 4; r++) { const k = ei(P(t, e - 0.02 + r * 0.04, e + 0.24 + r * 0.04)), g = r % 2 ? 1 : -1; for (let i = -1; i < 4; i++) p.word('TUTTO', 960 + (i - 1) * (p.ratio('TUTTO', 2) * 205 + 80) + (r % 2 ? 0 : 330) + g * k * 3000, 150 + r * 262, 205 * p.hit(t, s), {st: 2, c: r === 1 && i === 1 ? PAPER : INK, al: r === 1 && i === 1 ? 1 : 0.34}); }
    p.say(p.block([{ws: q(11, 0, 3)}, {ws: q(11, 3), k: 1.9}], X0, Y0, X1, Y1), t, (b) => (b.i === 4 ? INK : PAPER));
  }},
  // TI PRESTAVO IL MIO GIUBBOTTO / QUANDO AVEVI FREDDO — il giubbotto sale e il freddo smette di tremare
  {t0: T(12) - pre, a: 0.28, bg: TEAL, draw: (p, t) => {
    const k = eio(P(t, 14.52, 14.8)), s = T(12, 4), fr = T(13, 2);
    if (k < 1) p.say(p.block([{ws: q(12, 0, 2)}, {ws: q(12, 2, 4)}], X0, 110 - 700 * k, X1, 560 - 700 * k), t, PAPER);
    p.say(p.block([{ws: q(13, 0, 2)}], X0, 105, X1, 300), t, PAPER);
    const w = eio(P(t, 15.38, 15.6)), sh = (1 - w) * 7, f = p.fit('FREDDO', 1500, 300);
    if (t > fr) p.word('FREDDO', 960 + Math.sin(t * 83) * sh, 530 + Math.cos(t * 71) * sh * 0.6, f.h * p.hit(t, fr), {st: f.st, c: '#c4d0cc'});
    if (t > s) { const g = p.fit('GIUBBOTTO', 1500, 250); p.tag('GIUBBOTTO', 960, mix(mix(770, 1010, k), 838, w), g.h, OCRA, INK, t, s, {st: g.st, r: mix(-0.03, 0.012, w), px: 130, seed: 9}); }
  }},
  // TU IN CAMBIO METTEVI A POSTO — storte, poi a posto
  {t0: T(14) - pre, a: 0.5, bg: PAPER, draw: (p, t) => {
    const k = 1 - eo(P(t, T(14, 5), T(14, 5) + 0.25)); p.say(p.block([{ws: q(14, 0, 3)}, {ws: q(14, 3, 4)}, {ws: q(14, 4), k: 1.2}], X0, Y0, X1, Y1), t, (b) => (b.i === 5 ? TEAL : INK), (b) => ({r: (rnd(b.i + 2) - 0.5) * 0.42 * k, dx: (rnd(b.i + 9) - 0.5) * 120 * k, dy: (rnd(b.i + 5) - 0.5) * 90 * k}));
  }},
  // TUTTI I MIEI PROBLEMI — le lettere si rimettono in riga
  {t0: T(15) - 0.12, tr: 'slap', a: 0.5, d: 0.25, bg: INK, draw: (p, t) => {
    p.say(p.block([{ws: q(15, 0, 3)}], X0, 130, X1, 420), t, PAPER);
    const s = T(15, 3), k = 1 - eio(P(t, s + 0.08, s + 0.36)), f = p.fit('PROBLEMI', 1640, 430), w = [...'PROBLEMI'].map((l) => p.ratio(l, f.st) * f.h), tot = w.reduce((a, b) => a + b), z = 1640 / tot; if (t < s) return; let x = 140;
    [...'PROBLEMI'].forEach((l, i) => { const a = (rnd(i + 21) - 0.5) * 2; p.word(l, x + (w[i] * z) / 2, 690 + a * 75 * k, f.h * Math.min(1, z) * p.hit(t, s), {st: f.st, c: OCRA, r: a * 0.45 * k}); x += w[i] * z; });
  }},
  // MA CI VEDI? — la tabella dell'oculista, tutta di parole
  {t0: T(16) - pre, a: 0.77, bg: PAPER, draw: (p, t) => {
    const c = p.c, s = T(16, 2), b = Math.max(0, 1 - P(t, s, s + 0.16)) * 22 * (t > s ? 1 : 0);
    p.say(p.block([{ws: q(16, 0, 2)}], 420, 95, 1500, 380), t, INK);
    if (t > s) { c.save(); if (b > 0.5) c.filter = `blur(${b * p.k}px)`; const f = p.fit('VEDI?', 1000, 255); p.word('VEDI?', 960, 545, f.h, {st: f.st, c: BRICK}); c.restore(); }
    [['MA CI VEDI?', 92], ['MA CI VEDI? MA CI VEDI?', 52], ['MA CI VEDI? MA CI VEDI? MA CI VEDI?', 27]].forEach(([w, h], i) => { if (t > s + 0.08 + i * 0.07) p.word(w as string, 960, 765 + [0, 104, 172][i], h as number, {st: 4, c: INK, al: 0.85 - i * 0.12}); });
  }},
  // CHE IRONIA — si stacca un angolo e resta appesa
  {t0: T(17) - pre, a: 0.05, bg: OCRA, draw: (p, t) => {
    p.say(p.block([{ws: q(17, 0, 1)}], X0, 110, 900, 360), t, INK); const s = T(17, 1); if (t < s) return; const u = Math.max(0, t - s - 0.16), c = p.c, an = 0.2 * (1 - Math.exp(-u * 5) * Math.cos(u * 15)); const f = p.fit('IRONIA', 1560, 380);
    c.save(); c.translate(180, 480); c.rotate(u > 0 ? an : 0); c.translate(-180, -480); p.word('IRONIA', 180 + (p.ratio('IRONIA', f.st) * f.h) / 2, 610, f.h * p.hit(t, s), {st: f.st, c: INK}); c.restore();
  }},
  // RUBAMMO DUE BOCCIE — DUE è doppio, BOCCIE sparisce
  {t0: T(18) - pre, a: 0.5, bg: NIGHT, draw: (p, t) => {
    p.say(p.block([{ws: q(18, 0, 1)}], X0, 110, X1, 400), t, PAPER); const s = T(18, 1), g = p.fit('BOCCIE', 1180, 420), o = ei(P(t, 20.63, 20.76));
    if (t > s) for (let i = 0; i < 2; i++) { const e = i ? eo(P(t, s + 0.04, s + 0.2)) : 1; p.word('DUE', 310, 600 + i * 245 * e, 200 * p.hit(t, s), {st: 1, c: OCRA}); }
    if (t > T(18, 2)) p.word('BOCCIE', 1185 + o * 1900, 722 - o * 90, g.h * p.hit(t, T(18, 2)), {st: g.st, c: PAPER, r: o * 0.25});
  }},
  // QUANDO MI PRESENTASTI LA TUA COMPAGNIA — una folla della stessa parola
  {t0: T(19) - 0.12, a: 0.26, bg: BRICK, draw: (p, t) => {
    const s = T(20, 2), k = eio(P(t, T(20) - 0.06, T(20) + 0.1)); p.say(p.block([{ws: q(19, 0, 2)}, {ws: q(19, 2), k: 1.1}], X0, mix(160, 100, k), X1, mix(920, 400, k)), t, PAPER);
    if (t > s) for (let r = 0; r < 4; r++) for (let i = 0; i < 3; i++) { const e = s + 0.1 + 0.035 * (Math.abs(r - 1.5) + Math.abs(i - 1)); if (t > e) p.word('COMPAGNIA', 960 + (i - 1) * 830 + (r % 2 ? 210 : -120), 510 + r * 152, 108, {st: 3, c: INK, al: 0.15}); }
    p.say(p.block([{ws: q(20, 0, 2)}, {ws: q(20, 2), k: 1.8}], X0, 455, X1, 965), t, (b) => (b.i === 2 ? OCRA : PAPER));
  }},
  // IO ERO LA TUA BRUTTA STRADA (sbilenca) / TU LA MIA RETTA VIA (dritta)
  {t0: T(21) - pre, a: 0.0, bg: PAPER, draw: (p, t) => {
    const k = eio(P(t, T(22) - 0.1, T(22) + 0.08)), b = p.block([{ws: q(21, 0, 4)}, {ws: q(21, 4), k: 1.3}], X0, mix(170, 95, k), X1, mix(900, 470, k)); let n = 0;
    for (const x of b) { let u = x.x - x.bw / 2; for (const l of x.w) { const w = p.ratio(l, x.st) * x.h; n++; if (t >= x.t) p.word(l, u + w / 2, x.y + Math.sin(n * 1.9) * x.h * 0.13 * (x.row ? 1.2 : 0.7), x.h * 0.93 * p.hit(t, x.t), {st: x.st, r: Math.cos(n * 2.3) * 0.13, c: x.row ? BRICK : INK}); u += w; } }
    const c = p.c; if (k > 0) { c.fillStyle = TEAL; c.fillRect(0, 1080 - 545 * k, 1920, 545); p.say(p.block([{ws: q(22)}], X0, 600, X1, 950), t, PAPER); const e = eio(P(t, T(22, 4), T(22, 4) + 0.3)); c.fillStyle = PAPER; c.fillRect(0, 935, 1920 * e, 9); }
  }},
  // CI SIAMO SEGUITI ENTRAMBI — due nastri che si inseguono
  {t0: T(23) - pre, a: 0.25, bg: INK, draw: (p, t) => {
    for (const g of [0, 1]) for (let i = -2; i < 4; i++) { const st = 4, w = p.ratio('SEGUITI', st) * 150 + 90, x = ((((t - 25) * 900 + i * w) % (w * 5)) + w * 5) % (w * 5) - w; p.word('SEGUITI', g ? 1920 - x : x, g ? 950 : 130, 130, {st, c: g ? OCRA : BRICK, al: 0.85 * P(t, T(23, 2) - 0.1, T(23, 2))}); }
    p.say(p.block([{ws: q(23, 0, 3)}, {ws: q(23, 3), k: 1.25}], X0, 285, X1, 800), t, PAPER);
  }},
  // CHI HA VINTO LO SI SA
  {t0: T(24) - 0.13, tr: 'slap', a: 0.0, d: 0.25, bg: PAPER, draw: (p, t) => { p.say(p.block([{ws: q(24, 0, 3)}, {ws: q(24, 3), k: 1.3}], X0, Y0, X1, Y1), t, (b) => (b.row ? BRICK : INK)); }},
  // GIOCO TUTTO SISAL — la schedina dietro, una parola gigante alla volta
  {t0: T(25) - 0.12, a: 0.5, bg: TEAL, draw: (p, t) => {
    for (let i = 0; i < 90; i++) p.word(String(i + 1), 150 + (i % 15) * 116, 130 + Math.floor(i / 15) * 164, 52, {st: 4, c: INK, al: 0.3});
    const n = t < T(25, 1) ? 0 : t < T(25, 2) ? 1 : 2, w = q(25)[n], f = p.fit(w[0], 1680, 620); if (t > w[1]) { const h = f.h * p.hit(t, w[1], 0.3) * (1 + 0.05 * P(t, w[1], w[1] + 0.6)); p.word(w[0], 968, 552, h, {st: f.st, c: INK, al: 0.5}); p.word(w[0], 960, 540, h, {st: f.st, c: [PAPER, OCRA, PAPER][n]}); }
  }},
  // O LA BELLA VITA / O STA MALATTIA — mezzo manifesto per uno
  {t0: T(26) - pre, a: 0.75, bg: OCRA, draw: (p, t) => {
    const k = eo(P(t, T(27) - 0.08, T(27) + 0.16)), e = eio(P(t, T(27) - 0.1, T(27) + 0.06));
    p.say(p.block([{ws: q(26, 0, 3)}, {ws: q(26, 3), k: 1.3}], X0, mix(Y0, 90, e), X1, mix(Y1, 455, e)), t, INK);
    if (k > 0) { p.strip(960, mix(1500, 820, k), 2100, 620, INK, mix(0.12, 0, k), 12); p.say(p.block([{ws: q(27, 0, 2)}, {ws: q(27, 2), k: 1.5}], X0, 565, X1, 985, 24), t, (b) => (b.row ? '#a9574a' : PAPER)); }
  }},
  // FARÀ PULIZIA — tutte le parole di prima in disordine, spazzate via
  {t0: T(28) - pre, a: 0.5, bg: PAPER, draw: (p, t) => {
    const s = T(28, 1), all = L.slice(0, 27).flat(); all.forEach(([w], i) => { const x = rnd(i * 5 + 1) * 1920, y = rnd(i * 5 + 2) * 1080, d = Math.max(0, (t - s - 0.05 - x / 5200) * 1), o = ei(Math.min(1.6, d * 4.2)); if (o < 4) p.word(w, x + o * 1500, y - o * 130 * rnd(i), 48 + 46 * rnd(i * 3), {st: 2, r: (rnd(i * 5 + 3) - 0.5) * 2.4 + o * 1.2, c: [INK, BRICK, TEAL, ASH][i % 4], al: 0.5}); });
    for (const b of p.block([{ws: q(28, 0, 1)}, {ws: q(28, 1), k: 1.2}], X0, Y0, X1, Y1)) if (t > b.t) { const h = p.hit(t, b.t); p.word(b.w, b.x, b.y, b.h * h, {st: b.st, c: PAPER, stroke: 44}); p.word(b.w, b.x, b.y, b.h * h, {st: b.st, c: b.i ? TEAL : INK}); }
  }},
  // DI' CHE HO DI BUONO
  {t0: T(29) - pre, a: 0.02, bg: BRICK, draw: (p, t) => { p.say(p.block([{ws: q(29, 0, 4)}, {ws: q(29, 4), k: 1.7}], X0, Y0, X1, Y1), t, (b) => (b.row ? INK : PAPER)); }},
  // pausa: il muro resta nudo
  {t0: 33.02, d: 0.8, a: 0.27, bg: INK, draw: () => undefined},
  // GIOCO TUTTO SISAL — tre parole da cinque lettere: una griglia, le lettere girano e si fermano
  {t0: T(30) - 0.1, tr: 'slap', a: 0.25, d: 0.2, bg: PAPER, draw: (p, t) => {
    const c = p.c, cw = 318, ch = 292; q(30).forEach(([w, s], r) => [...w].forEach((l, i) => {
      const x = 960 + (i - 2) * (cw + 14), y = 540 + (r - 1) * (ch + 14), on = t >= s, cols = [INK, BRICK, TEAL]; c.save(); c.beginPath(); c.rect(x - cw / 2, y - ch / 2, cw, ch); c.clip(); c.fillStyle = on ? cols[r] : '#cfc4ae'; c.fillRect(x - cw / 2, y - ch / 2, cw, ch);
      const st = l === 'I' ? 5 : 4; if (on) { const k = 1 - eo(P(t, s, s + 0.16 + i * 0.03)); p.word(l, x, y - k * ch, 205, {st, c: PAPER}); if (k > 0.01) p.word(l, x, y - k * ch + ch, 205, {st, c: PAPER}); }
      else if (r === 0 || t > T(30)) { const v = (t * 7 + i * 0.37 + r * 0.2) % 1; for (const z of [0, 1]) p.word('AOLSTIGU'[(Math.floor(t * 7 + i * 0.37 + r * 0.2) + i * 3 + 8 - z) % 8], x, y + (v - z) * ch, 205, {st, c: '#b3a78f'}); } c.restore(); }));
  }},
  // O LA BELLA VITA
  {t0: T(31) - pre, a: 0.5, bg: TEAL, draw: (p, t) => { p.say(p.block([{ws: q(31, 0, 2)}, {ws: q(31, 2, 3), k: 1.4}, {ws: q(31, 3), k: 1.6}], X0, Y0, X1, Y1), t, (b) => (b.row ? OCRA : PAPER)); }},
  // O MUOIO SOLO — piccolo in mezzo al vuoto
  {t0: T(32) - 0.13, d: 0.25, a: 0.25, bg: INK, draw: (p, t) => { const b = p.block([{ws: q(32)}], 480, 440, 1440, 640); p.say(b, t, (x) => (x.i === 2 ? PAPER : ASH)); }},
  // PER QUELLI COME ME — uno acceso in mezzo a tanti
  {t0: T(33) - 0.08, d: 0.22, tr: 'slap', a: 0.0, bg: BRICK, draw: (p, t) => {
    const s = T(33, 3), k = eio(P(t, T(34) - 0.06, T(34) + 0.06)); if (k < 1) {
      if (t > s) for (let r = 0; r < 5; r++) for (let i = 0; i < 8; i++) if (r === 0 || r === 4 || i < 2 || i > 5) p.word('ME', 120 + i * 240, 110 + r * 215, 100, {st: 2, c: INK, al: 0.32});
      if (t < s) p.say(p.block([{ws: q(33, 0, 2)}, {ws: q(33, 2, 3), k: 1.2}], X0, Y0, X1, Y1), t, PAPER); else { p.say(p.block([{ws: q(33, 3)}], 480, 250, 1440, 830), t, PAPER); } }
  }},
  // CHE COMBATTONO SOLI
  {t0: T(34) - 0.1, a: 0.75, d: 0.25, bg: NIGHT, draw: (p, t) => {
    const s = T(34, 1), j = t > s ? Math.exp(-(t - s) * 5) * 22 : 0; p.say(p.block([{ws: q(34, 0, 1), k: 0.7}, {ws: q(34, 1, 2), k: 1.2}, {ws: q(34, 2), k: 1.5}], X0, Y0, X1, Y1), t, (b) => (b.i === 2 ? OCRA : PAPER), (b) => (b.i === 1 ? {dx: Math.sin(t * 75) * j, dy: Math.cos(t * 61) * j * 0.5} : {}));
  }},
  // ASPETTANO UN DOMANI / CHE IL SOLE LI BACIA — la O di SOLE è il sole che sale
  {t0: T(35) - pre, a: 0.27, bg: NIGHT, draw: (p, t) => {
    const c = p.c, s = T(36, 2), up = eio(P(t, 39.3, 40.3)), k = eio(P(t, T(36) - 0.1, T(36) + 0.1)), h = 330, st = 4, w = [...'SOLE'].map((l) => p.ratio(l, st) * h), tot = w.reduce((a, b) => a + b), x0 = 960 - tot / 2, ox = x0 + w[0] + w[1] / 2;
    c.fillStyle = BRICK; c.globalAlpha = 0.9 * up; c.fillRect(0, 0, 1920, 1080); c.globalAlpha = 1;
    c.fillStyle = OCRA; c.beginPath(); c.arc(ox, mix(1400, 540, up), mix(420, 188, eio(P(t, 39.9, 40.3))), 0, 7); c.fill();
    if (k < 1) p.say(p.block([{ws: q(35, 0, 1)}, {ws: q(35, 1), k: 1.2}], X0, Y0 - 1000 * k, X1, Y1 - 1000 * k), t, PAPER);
    p.say(p.block([{ws: q(36, 0, 2)}], 480, 110, 1440, 300), t, PAPER);
    if (t > s) { let x = x0; [...'SOLE'].forEach((l, i) => { if (i !== 1) p.word(l, x + w[i] / 2, 540, h * p.hit(t, s), {st, c: PAPER}); x += w[i]; }); }
    p.say(p.block([{ws: q(36, 3)}], 300, 770, 1620, 965), t, PAPER);
  }},
  // E CI DÀ PACE SOLO UN PACCO DI SOLDI — la mazzetta si impila
  {t0: T(37) - pre, a: 0.52, bg: PAPER, draw: (p, t) => {
    const a = T(37, 4), s = T(37, 8); if (t < a) { p.say(p.block([{ws: q(37, 0, 3)}, {ws: q(37, 3, 4), k: 1.6}], X0, Y0, X1, Y1), t, (b) => (b.row ? TEAL : INK)); return; }
    p.say(p.block([{ws: q(37, 4, 6)}, {ws: q(37, 6, 8), k: 1.1}], X0, 100, X1, 480), t, INK);
    for (let i = 0; i < 7; i++) { const e = i < 6 ? s - 0.36 + i * 0.06 : s; if (t > e) p.strip(960 + (rnd(i + 4) - 0.5) * 60, 935 - i * 33, 1330, 250, i % 2 ? '#587264' : '#4c6558', (rnd(i + 8) - 0.5) * 0.045, i + 20, p.hit(t, e, 0.12)); }
    if (t > s) { const f = p.fit('SOLDI', 1180, 190); p.word('SOLDI', 960 + (rnd(10) - 0.5) * 60, 737, f.h * p.hit(t, s), {st: f.st, c: PAPER, r: (rnd(14) - 0.5) * 0.045}); }
  }},
  // STARE COI BUCHI IN TASCA — buchi nella carta
  {t0: T(38) - 0.06, d: 0.26, a: 0.0, bg: OCRA, draw: (p, t) => {
    const c = p.c, s = T(38, 2); p.say(p.block([{ws: q(38, 0, 2)}, {ws: q(38, 2, 3), k: 1.5}, {ws: q(38, 3)}], X0, 105, X1, 975), t, INK);
    [[250, 395, 52], [610, 690, 40], [905, 400, 60], [1300, 655, 46], [1660, 420, 66], [1745, 690, 34], [1120, 130, 36]].forEach(([x, y, r], i) => { const e = s + 0.03 + i * 0.035; if (t < e) return; c.save(); c.translate(x, y); c.scale(eo(P(t, e, e + 0.14)), eo(P(t, e, e + 0.14)));
      for (const [g, col] of [[9, '#e9e2d3'], [0, '#0f0d0d']] as const) { c.fillStyle = col; c.beginPath(); for (let j = 0; j <= 22; j++) { const a = (j / 22) * 6.2832, d = (r + g) * (0.9 + 0.22 * rnd((j % 22) + i * 31 + g)); j ? c.lineTo(Math.cos(a) * d, Math.sin(a) * d) : c.moveTo(Math.cos(a) * d, Math.sin(a) * d); } c.fill(); } c.restore(); });
  }},
  // QUA A NESSUNO GLI PIACE
  {t0: T(39) - 0.12, tr: 'slap', a: 0.5, d: 0.25, bg: INK, draw: (p, t) => { p.say(p.block([{ws: q(39, 0, 2), k: 0.8}, {ws: q(39, 2, 3), k: 1.5}, {ws: q(39, 3)}], X0, Y0, X1, Y1), t, (b) => (b.i === 2 ? '#a9574a' : PAPER)); }},
  // PER QUELLI COME ME / CHE AMANO QUELLE COME TE — due metà che si avvicinano
  {t0: T(40) - pre, a: 0.25, bg: TEAL, draw: (p, t) => {
    const c = p.c, k = eo(P(t, T(41) - 0.1, T(41) + 0.18)), e = eio(P(t, T(41, 4) + 0.08, T(41, 4) + 0.28)), x = mix(0, 960, k);
    const half = (l: number, a: number, b: number, n: number, col: string, cm: string) => { const bs = p.block([...(n === 1 ? [{ws: q(l, 0, 2)}, {ws: q(l, 2, 3)}, {ws: q(l, 3), k: 2.2}] : [{ws: q(l, 0, 2)}, {ws: q(l, 2, 4)}, {ws: q(l, 4), k: 2.2}])], a, 120, b, 960, 30); p.say(bs, t, (z) => (z.row === 2 ? cm : col)); };
    c.save(); c.translate(-x * 0.0, 0); half(40, 130, mix(1790, 880, k), 1, PAPER, OCRA); c.restore();
    if (k > 0) { c.fillStyle = BRICK; c.fillRect(1920 - 960 * k, 0, 960, 1080); c.save(); c.translate(960 * (1 - k), 0); half(41, 1040, 1790, 2, PAPER, INK); c.restore(); }
    if (e > 0) { c.fillStyle = PAPER; c.fillRect(957, 1080 * (1 - e), 6, 1080); }
  }},
  // MA NON POSSONO DISTOGLIERE
  {t0: T(42) - pre, a: 0.02, bg: PAPER, draw: (p, t) => { p.say(p.block([{ws: q(42, 0, 3)}, {ws: q(42, 3), k: 1.3}], X0, Y0, X1, Y1), t, (b) => (b.row ? BRICK : INK)); }},
  // LA TESTA DALLA STRADA — la strada è fatta della sua parola
  {t0: T(43) - pre, a: 0.75, bg: INK, draw: (p, t) => {
    const c = p.c, s = T(43, 3), hz = 455; if (t > s) { c.save(); c.globalAlpha = P(t, s, s + 0.25); for (let i = 0; i < 11; i++) { const z = 1 + ((i - (t - s) * 1.3) % 11 + 11) % 11, k = 1 / z; c.save(); c.translate(960, hz + 720 * k); c.scale(k * 2.1, k * k * 1.5 + k * 0.1); p.word('STRADA', 0, 0, 330, {st: 5, c: ASH, al: 0.34 * Math.min(1, z - 1) * cl((11.5 - z) / 4)}); c.restore(); } c.restore(); }
    const k = eio(P(t, s - 0.06, s + 0.06)), g = P(t, 50.75, 50.95);
    if (g < 1) { c.globalAlpha = 1 - g; p.say(p.block([{ws: q(43, 0, 2)}, {ws: q(43, 2, 3)}], X0, mix(Y0, 90, k), X1, mix(Y1, 420, k)), t, PAPER); c.globalAlpha = 1; }
    const f = p.fit('STRADA', 1600, 400), m = eio(P(t, 50.7, 51.0)); if (t > s && m < 1) p.word('STRADA', 960, mix(700, 620, m), f.h * p.hit(t, s, 0.3) * (1 + 0.04 * (t - s)), {st: f.st, c: OCRA, al: 1 - m});
    if (t > 50.9) p.tag('22SIMBA', 960, 430, 210, PAPER, INK, t, 50.9, {st: 4, r: -0.025, seed: 31, px: 150});
  }},
];
