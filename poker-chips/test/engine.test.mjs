import test from 'node:test';
import assert from 'node:assert/strict';
import { act, computePots, createTable, joinTable, upgrade, viewFor } from '../lib/engine.mjs';

const setup = (...names) => setupWith(0, ...names);
function setupWith(ante, ...names) {
  const { table: t, token } = createTable({ code: 'ABCDE', name: names[0], start: 1000, ante });
  const tokens = [token, ...names.slice(1).map((n) => joinTable(t, n))];
  const p = Object.fromEntries(names.map((n, i) => [n, {
    get id() { return t.players[i].id; },
    get stack() { return t.players[i].stack; },
    do: (type, data) => act(t, tokens[i], { type, ...data }),
  }]));
  return { t, p, tokens };
}
const sum = (t) => t.players.reduce((n, p) => n + p.stack + p.hand, t.carry);
const win = (t, ...ids) => ({ total: computePots(t).reduce((n, x) => n + x.amount, 0), winners: ids });

test('una mano semplice: puntate, passo, piatto assegnato', () => {
  const { t, p } = setup('Anna', 'Bea', 'Carlo');
  p.Anna.do('bet', { amount: 100 });
  p.Bea.do('bet', { amount: 100 });
  p.Carlo.do('fold');
  p.Anna.do('award', win(t, [p.Bea.id]));
  assert.deepEqual([p.Anna.stack, p.Bea.stack, p.Carlo.stack], [900, 1100, 1000]);
  assert.equal(t.handNo, 2);
  assert.ok(t.players.every((x) => !x.folded && !x.hand && !x.round));
});

test('all-in corto: piatto principale e secondario', () => {
  const { t, p } = setup('Anna', 'Bea', 'Carlo');
  p.Anna.do('give', { playerId: p.Carlo.id, amount: -700 });
  p.Carlo.do('bet', { amount: 300 });
  p.Anna.do('bet', { amount: 500 });
  assert.throws(() => p.Carlo.do('fold'), /all-in/);
  p.Bea.do('bet', { amount: 500 });
  assert.deepEqual(computePots(t).map((x) => [x.amount, x.eligible.length]), [[900, 3], [400, 2]]);
  assert.throws(() => p.Anna.do('award', win(t, [p.Carlo.id], [p.Carlo.id])), /Scegli chi vince/);
  p.Anna.do('award', win(t, [p.Carlo.id], [p.Anna.id]));
  assert.deepEqual([p.Anna.stack, p.Bea.stack, p.Carlo.stack], [900, 500, 900]);
});

test('chi passa dopo aver messo di più lascia tutto nel piatto', () => {
  const { t, p } = setup('Anna', 'Bea', 'Carlo');
  for (const x of [p.Bea, p.Carlo]) p.Anna.do('give', { playerId: x.id, amount: -900 });
  p.Anna.do('bet', { amount: 400 });
  p.Bea.do('bet', { amount: 100 });
  p.Carlo.do('bet', { amount: 100 });
  p.Anna.do('leave');
  assert.deepEqual(computePots(t).map((x) => [x.amount, x.eligible.length]), [[600, 2]]);
});

test('se esce l\'unico che ha puntato, il piatto va a chi è rimasto', () => {
  const { t, p } = setup('Anna', 'Bea');
  p.Anna.do('bet', { amount: 50 });
  assert.throws(() => p.Anna.do('fold'), /resta in gioco/);
  p.Anna.do('leave');
  assert.deepEqual(computePots(t), [{ amount: 50, eligible: [p.Bea.id] }]);
});

test('piatto diviso: la fiche dispari non si perde', () => {
  const { t, p } = setup('Anna', 'Bea', 'Carlo');
  for (const x of [p.Anna, p.Bea, p.Carlo]) x.do('bet', { amount: 5 });
  p.Anna.do('award', win(t, [p.Anna.id, p.Bea.id]));
  assert.deepEqual([p.Anna.stack, p.Bea.stack, p.Carlo.stack], [1003, 1002, 995]);
  assert.equal(sum(t), 3000);
});

test('importi non validi rifiutati', () => {
  const { p } = setup('Anna', 'Bea');
  for (const amount of [0, -5, 1.5, '5', null, NaN, 1001]) {
    assert.throws(() => p.Bea.do('bet', { amount }));
  }
  for (const amount of ['5', 0, 1.5, undefined]) {
    assert.throws(() => p.Anna.do('give', { playerId: p.Bea.id, amount }));
  }
  assert.equal(p.Bea.stack, 1000);
});

test('solo il banco assegna, annulla, dà fiches o rimuove', () => {
  const { t, p } = setup('Anna', 'Bea');
  p.Anna.do('bet', { amount: 10 });
  for (const [type, data] of [
    ['award', win(t, [p.Bea.id])], ['undo'], ['nextRound'], ['noOpen'], ['ante'], ['setAnte', { amount: 5 }], ['give', { playerId: p.Bea.id, amount: 10 }],
    ['makeHost', { playerId: p.Bea.id }], ['leave', { playerId: p.Anna.id }], ['fold', { playerId: p.Anna.id }],
  ]) assert.throws(() => p.Bea.do(type, data), { status: 403 });
  assert.throws(() => p.Bea.do('constructor'), /sconosciuta/);
});

test('annulla riporta indietro anche un piatto assegnato', () => {
  const { t, p } = setup('Anna', 'Bea');
  p.Anna.do('bet', { amount: 10 });
  p.Bea.do('bet', { amount: 10 });
  p.Anna.do('award', win(t, [p.Bea.id]));
  p.Anna.do('undo');
  assert.equal(t.handNo, 1);
  assert.equal(computePots(t)[0].amount, 20);
  p.Anna.do('award', win(t, [p.Anna.id]));
  assert.deepEqual([p.Anna.stack, p.Bea.stack], [1010, 990]);
});

test('mano all\'italiana: inviti, apertura, cambio, secondo giro', () => {
  const { t, p } = setupWith(10, 'Anna', 'Bea', 'Carlo');
  assert.throws(() => p.Bea.do('bet', { amount: 50 }), /Prima si mettono gli inviti/);
  p.Anna.do('ante');
  assert.throws(() => p.Anna.do('ante'), /già nel piatto/);
  assert.equal(viewFor(t).pot, 30);
  assert.equal(viewFor(t).roundMax, 0, 'l\'invito non è una puntata da vedere');
  assert.throws(() => p.Anna.do('nextRound'), /ancora aperto/);
  assert.throws(() => p.Carlo.do('fold'), /resta in gioco/);

  p.Bea.do('bet', { amount: 50 });
  assert.equal(t.openerId, p.Bea.id);
  assert.throws(() => p.Anna.do('noOpen'), /già aperto/);
  assert.throws(() => p.Carlo.do('bet', { amount: 20 }), /servono 50/);
  p.Carlo.do('bet', { amount: 150 });
  assert.equal(t.openerId, p.Bea.id, 'chi rilancia non diventa chi ha aperto');
  p.Bea.do('bet', { amount: 100 });
  assert.throws(() => p.Anna.do('nextRound'), /Anna deve ancora/);
  p.Anna.do('fold');
  p.Anna.do('nextRound');
  assert.throws(() => p.Anna.do('nextRound'), /già state cambiate/);

  p.Bea.do('bet', { amount: 200 });
  assert.throws(() => p.Anna.do('award', win(t, [p.Bea.id])), /Carlo deve ancora/);
  p.Carlo.do('bet', { amount: 200 });
  p.Anna.do('award', win(t, [p.Carlo.id]));
  assert.deepEqual([p.Anna.stack, p.Bea.stack, p.Carlo.stack], [990, 640, 1370]);
  assert.deepEqual([t.phase, t.openerId, t.handNo], ['start', null, 2]);
});

test('nessuno apre: il piatto resta e si rimettono gli inviti', () => {
  const { t, p } = setupWith(10, 'Anna', 'Bea', 'Carlo');
  // Carlo ha solo l'invito: deve poter vincere il piatto rimasto anche senza altre fiches.
  p.Anna.do('give', { playerId: p.Carlo.id, amount: -990 });
  p.Anna.do('ante');
  p.Anna.do('noOpen');
  assert.deepEqual([t.phase, t.carry, t.handNo], ['start', 30, 2]);
  p.Anna.do('ante');
  assert.deepEqual(computePots(t).map((x) => [x.amount, x.eligible.length]), [[30, 3], [20, 2]]);
  p.Anna.do('undo');
  p.Anna.do('undo');
  assert.deepEqual([t.phase, t.carry, t.handNo], ['open', 0, 1]);
  p.Anna.do('noOpen');
  p.Anna.do('ante');
  p.Anna.do('award', win(t, [p.Carlo.id], [p.Bea.id]));
  assert.deepEqual([p.Anna.stack, p.Bea.stack, p.Carlo.stack, t.carry], [980, 1000, 30, 0]);
});

test('chi è senza fiches o arriva a mano iniziata resta fuori fino alla prossima', () => {
  const { t, p } = setupWith(10, 'Anna', 'Bea', 'Carlo');
  p.Anna.do('give', { playerId: p.Carlo.id, amount: -1000 });
  p.Anna.do('ante');
  joinTable(t, 'Dino');
  assert.deepEqual(t.players.map((x) => x.folded), [false, false, true, true]);
  p.Anna.do('award', win(t, [p.Bea.id]));
  assert.ok(t.players.every((x) => !x.folded));
});

test('il banco cambia l\'invito', () => {
  const { t, p } = setupWith(10, 'Anna', 'Bea');
  p.Anna.do('ante');
  p.Anna.do('setAnte', { amount: 20 });
  assert.equal(t.phase, 'open', 'la mano in corso continua');
  p.Anna.do('award', win(t, [p.Bea.id]));
  p.Anna.do('ante');
  assert.equal(viewFor(t).pot, 40);
  for (const amount of [-1, 1.5, '5', null]) assert.throws(() => p.Anna.do('setAnte', { amount }));
});

test('un tavolo salvato con la versione precedente si può continuare', () => {
  const { t, p } = setup('Anna', 'Bea');
  p.Anna.do('bet', { amount: 10 });
  for (const key of ['ante', 'phase', 'openerId', 'carry']) delete t[key];
  for (const x of t.players) delete x.inCarry;
  upgrade(t);
  p.Bea.do('bet', { amount: 10 });
  p.Anna.do('nextRound');
  p.Anna.do('award', win(t, [p.Bea.id]));
  assert.deepEqual([p.Anna.stack, p.Bea.stack], [990, 1010]);
});

test('scelta del vincitore superata da una nuova puntata', () => {
  const { t, p } = setup('Anna', 'Bea');
  p.Anna.do('bet', { amount: 10 });
  p.Bea.do('bet', { amount: 10 });
  const stale = win(t, [p.Anna.id]);
  p.Bea.do('bet', { amount: 50 });
  assert.throws(() => p.Anna.do('award', stale), /Anna deve ancora/);
  p.Anna.do('bet', { amount: 50 });
  assert.throws(() => p.Anna.do('award', stale), /cambiato/);
});

test('la stessa mossa reinviata conta una volta', () => {
  const { p } = setup('Anna', 'Bea');
  assert.equal(p.Bea.do('bet', { amount: 10, actionId: 'x' }), true);
  assert.equal(p.Bea.do('bet', { amount: 10, actionId: 'x' }), false);
  assert.equal(p.Bea.stack, 990);
});

test('uscire e rientrare con lo stesso nome conserva le fiches', () => {
  const { t, p, tokens } = setup('Anna', 'Bea');
  assert.throws(() => joinTable(t, 'bea'), /C'è già/);
  p.Bea.do('bet', { amount: 100 });
  p.Bea.do('leave');
  assert.throws(() => p.Bea.do('bet', { amount: 1 }), { status: 401 });
  const token = joinTable(t, ' BEA ');
  assert.notEqual(token, tokens[1]);
  assert.equal(p.Bea.stack, 900);
  assert.equal(sum(t), 2000);
});

test('se esce chi tiene il banco, passa a un altro', () => {
  const { t, p } = setup('Anna', 'Bea');
  p.Anna.do('leave');
  assert.equal(t.hostId, p.Bea.id);
  p.Bea.do('leave');
  joinTable(t, 'Carlo');
  assert.equal(t.hostId, t.players[2].id);
});

test('la vista non contiene i token', () => {
  const { t, tokens } = setup('Anna', 'Bea');
  const text = JSON.stringify(viewFor(t, tokens[0]));
  for (const token of tokens) assert.ok(!text.includes(token));
});
