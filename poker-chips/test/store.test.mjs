import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setEnvironmentContext } from '@netlify/blobs';
import { BlobsServer } from '@netlify/blobs/server';
import handler from '../netlify/functions/table.mjs';

const call = async (body, token = '') => {
  const res = await handler(new Request('http://x/api/table', {
    method: 'POST', headers: { 'x-player': token }, body: JSON.stringify(body),
  }));
  return { status: res.status, ...(await res.json()) };
};
const poll = async (code, rev, token) => {
  const res = await handler(new Request(`http://x/api/table?code=${code}&rev=${rev}`, { headers: { 'x-player': token } }));
  return { status: res.status, ...(await res.json()) };
};

test('API con emulatore dello storage e mosse contemporanee', async (t) => {
  const directory = await mkdtemp(join(tmpdir(), 'fiches-'));
  const server = new BlobsServer({ directory, token: 'test' });
  // L'emulatore verifica l'etag e poi scrive in due tempi: qui le scritture vanno in fila,
  // come una scrittura condizionale atomica. Senza, perderebbe mosse per colpa sua.
  const put = server.put.bind(server);
  let queue = Promise.resolve();
  server.put = (req) => (queue = queue.then(() => put(req)));
  const { port } = await server.start();
  t.after(async () => { await server.stop(); await rm(directory, { recursive: true }); });
  const url = `http://localhost:${port}`;
  setEnvironmentContext({ edgeURL: url, uncachedEdgeURL: url, token: 'test', siteID: 'test' });

  const host = await call({ type: 'create', name: 'Anna', start: 1000 });
  const { code } = host.view;
  assert.match(code, /^[A-Z]{5}$/);

  const joined = await Promise.all(['Bea', 'Carlo', 'Dino', 'Eva'].map((name) => call({ type: 'join', code: code.toLowerCase(), name })));
  assert.deepEqual(joined.map((j) => j.status), [200, 200, 200, 200]);

  const tokens = [host.token, ...joined.map((j) => j.token)];
  const bets = await Promise.all(tokens.map((token) => call({ type: 'bet', code, amount: 10 }, token)));
  assert.deepEqual(bets.map((b) => b.status), [200, 200, 200, 200, 200]);

  const { view } = await poll(code, 0, host.token);
  assert.equal(view.players.length, 5);
  assert.equal(view.pot, 50);
  assert.deepEqual(await poll(code, view.rev, host.token), { status: 200, same: true });

  assert.equal((await poll(code, 0, 'falso')).status, 401);
  assert.equal((await call({ type: 'join', code: 'ZZZZZ', name: 'X' })).status, 404);
  assert.equal((await call({ type: 'join', code: '../..', name: 'X' })).status, 400);
});
