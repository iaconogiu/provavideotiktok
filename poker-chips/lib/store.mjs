import { getStore } from '@netlify/blobs';
import { GameError, upgrade } from './engine.mjs';

const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ'; // senza I, L, O: a voce e a occhio si confondono
const ATTEMPTS = 12;

const store = () => getStore({ name: 'tavoli', consistency: 'strong' });

export function newCode() {
  // 253 = 23 * 11: scartare il resto tiene uniforme la scelta delle lettere.
  let code = '';
  while (code.length < 5) {
    const [byte] = crypto.getRandomValues(new Uint8Array(1));
    if (byte < 253) code += ALPHABET[byte % ALPHABET.length];
  }
  return code;
}

export function cleanCode(value) {
  const code = String(value ?? '').trim().toUpperCase();
  if (!/^[A-Z]{5}$/.test(code)) throw new GameError('Il codice ha 5 lettere');
  return code;
}

async function read(code) {
  const found = await store().getWithMetadata(code, { type: 'json' });
  if (!found) throw new GameError(`Nessun tavolo con codice ${code}`, 404);
  upgrade(found.data);
  return found;
}

export const loadTable = async (code) => (await read(code)).data;

export async function insertTable(build) {
  for (let i = 0; i < ATTEMPTS; i++) {
    const result = build(newCode());
    const { modified } = await store().setJSON(result.table.code, result.table, { onlyIfNew: true });
    if (modified) return result;
  }
  throw new GameError('Non riesco a creare il tavolo, riprova', 503);
}

/**
 * Leggi, modifica, scrivi solo se nel frattempo nessun altro ha scritto; altrimenti ricomincia.
 * Così due puntate nello stesso istante non si cancellano a vicenda.
 */
export async function updateTable(code, change) {
  for (let i = 0; i < ATTEMPTS; i++) {
    const { data: table, etag } = await read(code);
    const rev = table.rev;
    const result = change(table);
    if (table.rev === rev) return { table, result };
    const { modified } = await store().setJSON(code, table, { onlyIfMatch: etag });
    if (modified) return { table, result };
    await new Promise((r) => setTimeout(r, Math.random() * 60 * (i + 1)));
  }
  throw new GameError('Troppe mosse insieme, riprova', 503);
}
