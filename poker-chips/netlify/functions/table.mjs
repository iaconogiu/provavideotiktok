import { GameError, act, createTable, findByToken, joinTable, viewFor } from '../../lib/engine.mjs';
import { cleanCode, insertTable, loadTable, updateTable } from '../../lib/store.mjs';

export const config = { path: '/api/table' };

const json = (body, status = 200) =>
  Response.json(body, { status, headers: { 'cache-control': 'no-store' } });

async function poll(req) {
  const url = new URL(req.url);
  const token = req.headers.get('x-player') ?? '';
  const table = await loadTable(cleanCode(url.searchParams.get('code')));
  findByToken(table, token);
  if (Number(url.searchParams.get('rev')) === table.rev) return json({ same: true });
  return json({ view: viewFor(table, token) });
}

async function mutate(req) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== 'object') throw new GameError('Richiesta non valida');

  if (body.type === 'create') {
    const { table, token } = await insertTable((code) =>
      createTable({ code, name: body.name, start: body.start, ante: body.ante }));
    return json({ token, view: viewFor(table, token) });
  }

  const code = cleanCode(body.code);
  if (body.type === 'join') {
    const { table, result: token } = await updateTable(code, (t) => joinTable(t, body.name));
    return json({ token, view: viewFor(table, token) });
  }

  const token = req.headers.get('x-player') ?? '';
  const { table } = await updateTable(code, (t) => act(t, token, body));
  return json({ view: viewFor(table, token) });
}

export default async (req) => {
  try {
    if (req.method === 'GET') return await poll(req);
    if (req.method === 'POST') return await mutate(req);
    return json({ error: 'Metodo non supportato' }, 405);
  } catch (err) {
    if (err instanceof GameError) return json({ error: err.message }, err.status);
    console.error(err);
    return json({ error: 'Errore del server, riprova' }, 500);
  }
};
