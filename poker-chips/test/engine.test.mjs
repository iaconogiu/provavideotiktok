import test from 'node:test';
import assert from 'node:assert/strict';
import { act, computePots, createTable, joinTable, viewFor } from '../lib/engine.mjs';

function setup(...names) {
  const { table: t, token } = createTable({ code: 'ABCDE', name: names[0], start: 1000 });
  const tokens = [token, ...names.slice(1).map((n) => joinTable(t, n))];
  const p = Object.fromEntries(names.map((n, i) => [n, {
    get id() { return t.players[i].id; },
    get stack() { return t.players[i].stack; },
    do: (type, data) => act(t, tokens[i], { type, ...data }),
  }]));
  return { t, p, tokens };
}
const sum = (t) => t.players.reduce((n, p) => n + p.stack + p.hand, 0);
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
  p.Bea.do('bet', { amount: 500 });
  assert.deepEqual(computePots(t).map((x) => [x.amount, x.eligible.length]), [[900, 3], [400, 2]]);
  assert.throws(() => p.Anna.do('award', win(t, [p.Carlo.id], [p.Carlo.id])), /Scegli chi vince/);
  p.Anna.do('award', win(t, [p.Carlo.id], [p.Anna.id]));
  assert.deepEqual([p.Anna.stack, p.Bea.stack, p.Carlo.stack], [900, 500, 900]);
});

test('chi passa dopo aver messo di più lascia tutto nel piatto', () => {
  const { t, p } = setup('Anna', 'Bea', 'Carlo');
  p.Anna.do('bet', { amount: 400 });
  p.Bea.do('bet', { amount: 100 });
  p.Carlo.do('bet', { amount: 100 });
  p.Anna.do('fold');
  assert.deepEqual(computePots(t).map((x) => [x.amount, x.eligible.length]), [[600, 2]]);
});

test('se passa l\'unico che ha puntato, il piatto va a chi è rimasto', () => {
  const { t, p } = setup('Anna', 'Bea');
  p.Anna.do('bet', { amount: 50 });
  p.Anna.do('fold');
  assert.deepEqual(computePots(t), [{ amount: 50, eligible: [p.Bea.id] }]);
  assert.throws(() => p.Bea.do('fold'), /un solo giocatore/);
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
    ['award', win(t, [p.Bea.id])], ['undo'], ['nextRound'], ['give', { playerId: p.Bea.id, amount: 10 }],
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

test('scelta del vincitore superata da una nuova puntata', () => {
  const { t, p } = setup('Anna', 'Bea');
  p.Anna.do('bet', { amount: 10 });
  p.Bea.do('bet', { amount: 10 });
  const stale = win(t, [p.Anna.id]);
  p.Bea.do('bet', { amount: 50 });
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
