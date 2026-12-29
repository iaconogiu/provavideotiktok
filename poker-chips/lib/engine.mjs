// Regole del tavolo: funzioni pure su un oggetto `table`, senza rete né storage.

export class GameError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

const MAX_PLAYERS = 12;
const MAX_CHIPS = 1_000_000_000;
const MAX_UNDO = 15;
const MAX_LOG = 40;
const MAX_SEEN = 60;

const fmt = (n) => n.toLocaleString('it-IT', { useGrouping: 'always' });
const present = (t) => t.players.filter((p) => !p.gone);
const live = (t) => t.players.filter((p) => !p.gone && !p.folded);
const potTotal = (t) => t.players.reduce((sum, p) => sum + p.hand, 0);

function chips(value, message = 'Importo non valido') {
  if (!Number.isInteger(value) || value <= 0 || value > MAX_CHIPS) throw new GameError(message);
  return value;
}

function cleanName(value) {
  const name = String(value ?? '').replace(/[\p{C}\s]+/gu, ' ').trim();
  if (!name) throw new GameError('Scrivi il tuo nome');
  if ([...name].length > 16) throw new GameError('Nome troppo lungo: massimo 16 caratteri');
  return name;
}

function addLog(t, text) {
  t.log.unshift({ at: Date.now(), text });
  t.log.length = Math.min(t.log.length, MAX_LOG);
}

/** Salva le fiches di tutti prima di una mossa, così il banco può annullarla. */
function checkpoint(t, what) {
  const state = {};
  for (const { id, stack, hand, round, folded, bought } of t.players) {
    state[id] = { stack, hand, round, folded, bought };
  }
  t.undo.push({ what, handNo: t.handNo, state });
  if (t.undo.length > MAX_UNDO) t.undo.shift();
}

function newPlayer(t, name) {
  return {
    id: crypto.randomUUID().slice(0, 8),
    token: crypto.randomUUID(),
    name,
    stack: t.start,
    bought: t.start,
    hand: 0, // messo nel piatto in questa mano
    round: 0, // messo in questo giro di puntate
    folded: false,
    gone: false,
  };
}

export function createTable({ code, name, start }) {
  const t = {
    code,
    rev: 1,
    handNo: 1,
    start: chips(start, 'Scegli con quante fiches si parte'),
    hostId: null,
    players: [],
    undo: [],
    log: [],
    seen: [],
  };
  const host = newPlayer(t, cleanName(name));
  t.players.push(host);
  t.hostId = host.id;
  addLog(t, `${host.name} apre il tavolo`);
  return { table: t, token: host.token };
}

/** Chi è uscito (o è stato rimosso) rientra con lo stesso nome e ritrova le sue fiches. */
export function joinTable(t, rawName) {
  const name = cleanName(rawName);
  const key = name.toLocaleLowerCase('it');
  let player = t.players.find((p) => p.name.toLocaleLowerCase('it') === key);
  if (player && !player.gone) {
    throw new GameError(`C'è già ${player.name} al tavolo: usa un altro nome`, 409);
  }
  if (present(t).length >= MAX_PLAYERS) {
    throw new GameError(`Tavolo pieno: massimo ${MAX_PLAYERS} giocatori`, 409);
  }
  if (player) {
    player.gone = false;
    player.token = crypto.randomUUID();
    addLog(t, `${player.name} rientra`);
  } else {
    player = newPlayer(t, name);
    t.players.push(player);
    addLog(t, `${name} si siede con ${fmt(t.start)}`);
  }
  if (t.players.find((p) => p.id === t.hostId).gone) t.hostId = player.id;
  t.rev++;
  return player.token;
}

/**
 * Divide il piatto in principale e secondari in base a quanto ha messo ognuno:
 * chi è all-in per meno concorre solo per la parte che ha coperto.
 */
export function computePots(t) {
  const total = potTotal(t);
  if (!total) return [];
  const contenders = live(t).filter((p) => p.hand > 0);
  if (!contenders.length) {
    const others = live(t).length ? live(t) : present(t);
    return [{ amount: total, eligible: others.map((p) => p.id) }];
  }
  const levels = [...new Set(contenders.map((p) => p.hand))].sort((a, b) => a - b);
  let below = 0;
  const pots = levels.map((level) => {
    const amount = t.players.reduce(
      (sum, p) => sum + Math.max(0, Math.min(p.hand, level) - below), 0);
    below = level;
    return { amount, eligible: contenders.filter((p) => p.hand >= level).map((p) => p.id) };
  });
  // Chi ha passato può aver messo più di chi è rimasto: l'eccedenza va all'ultimo piatto.
  pots.at(-1).amount += total - pots.reduce((sum, pot) => sum + pot.amount, 0);
  return pots;
}

const actions = {
  bet(t, me, { amount }) {
    chips(amount);
    if (me.folded) throw new GameError('Hai passato: aspetta la prossima mano');
    if (amount > me.stack) throw new GameError(`Hai solo ${fmt(me.stack)} fiches`);
    checkpoint(t, `puntata di ${me.name}`);
    me.stack -= amount;
    me.hand += amount;
    me.round += amount;
    addLog(t, `${me.name} mette ${fmt(amount)}${me.stack ? '' : ' ed è all-in'}`);
  },

  fold(t, me, { playerId }) {
    const p = playerId && playerId !== me.id ? target(t, me, playerId) : me;
    if (p.folded) throw new GameError(`${p.name} ha già passato`);
    if (!live(t).some((o) => o !== p && (o.stack > 0 || o.hand > 0))) {
      throw new GameError('È rimasto un solo giocatore: assegna il piatto');
    }
    checkpoint(t, `${p.name} passa`);
    p.folded = true;
    addLog(t, `${p.name} passa`);
  },

  nextRound(t, me) {
    requireHost(t, me);
    if (!t.players.some((p) => p.round > 0)) throw new GameError('Nessuno ha puntato in questo giro');
    checkpoint(t, 'fine giro');
    for (const p of t.players) p.round = 0;
    addLog(t, 'Nuovo giro di puntate');
  },

  award(t, me, { winners, total }) {
    requireHost(t, me);
    const pots = computePots(t);
    if (!pots.length) throw new GameError('Il piatto è vuoto');
    // Se qualcuno ha puntato mentre il banco sceglieva, la scelta non vale più.
    if (total !== potTotal(t) || !Array.isArray(winners) || winners.length !== pots.length) {
      throw new GameError('Il piatto è cambiato: scegli di nuovo', 409);
    }
    const won = new Map();
    pots.forEach((pot, i) => {
      const ids = pot.eligible.filter((id) => Array.isArray(winners[i]) && winners[i].includes(id));
      if (!ids.length || ids.length !== new Set(winners[i]).size) {
        throw new GameError('Scegli chi vince ogni piatto', 409);
      }
      const share = Math.floor(pot.amount / ids.length);
      const odd = pot.amount % ids.length;
      ids.forEach((id, n) => won.set(id, (won.get(id) ?? 0) + share + (n < odd ? 1 : 0)));
    });
    checkpoint(t, 'piatto assegnato');
    for (const p of t.players) {
      if (won.has(p.id)) {
        p.stack += won.get(p.id);
        addLog(t, `${p.name} incassa ${fmt(won.get(p.id))}`);
      }
      p.hand = 0;
      p.round = 0;
      p.folded = false;
    }
    t.handNo++;
  },

  give(t, me, { playerId, amount }) {
    requireHost(t, me);
    const p = target(t, me, playerId);
    if (!Number.isInteger(amount) || !amount) throw new GameError('Importo non valido');
    if (p.stack + amount < 0) throw new GameError(`${p.name} ha solo ${fmt(p.stack)} fiches`);
    if (p.stack + amount > MAX_CHIPS) throw new GameError('Troppe fiches');
    checkpoint(t, `fiches a ${p.name}`);
    p.stack += amount;
    p.bought += amount;
    addLog(t, amount > 0
      ? `Il banco dà ${fmt(amount)} a ${p.name}`
      : `Il banco toglie ${fmt(-amount)} a ${p.name}`);
  },

  undo(t, me) {
    requireHost(t, me);
    const last = t.undo.pop();
    if (!last) throw new GameError('Niente da annullare');
    for (const p of t.players) Object.assign(p, last.state[p.id]);
    t.handNo = last.handNo;
    addLog(t, `Annullato: ${last.what}`);
  },

  makeHost(t, me, { playerId }) {
    requireHost(t, me);
    const p = target(t, me, playerId);
    t.hostId = p.id;
    addLog(t, `${p.name} ora tiene il banco`);
  },

  leave(t, me, { playerId }) {
    const p = playerId && playerId !== me.id ? target(t, me, playerId) : me;
    p.gone = true;
    p.token = null;
    if (p.hand > 0) p.folded = true;
    if (t.hostId === p.id && present(t).length) t.hostId = present(t)[0].id;
    addLog(t, `${p.name} lascia il tavolo`);
  },
};

function requireHost(t, me) {
  if (t.hostId !== me.id) throw new GameError('Può farlo solo chi tiene il banco', 403);
}

/** Un altro giocatore: solo il banco può agire su di lui. */
function target(t, me, playerId) {
  requireHost(t, me);
  const p = present(t).find((o) => o.id === playerId);
  if (!p) throw new GameError('Giocatore non trovato', 404);
  return p;
}

export function findByToken(t, token) {
  const me = typeof token === 'string' && token && t.players.find((p) => p.token === token);
  if (!me) throw new GameError('Non sei più a questo tavolo', 401);
  return me;
}

/** Applica una mossa. `actionId` evita che un reinvio dopo un errore di rete conti due volte. */
export function act(t, token, { type, actionId, ...data }) {
  const me = findByToken(t, token);
  if (actionId && t.seen.includes(actionId)) return false;
  if (!Object.hasOwn(actions, type)) throw new GameError('Mossa sconosciuta');
  actions[type](t, me, data);
  if (typeof actionId === 'string' && actionId.length <= 40) {
    t.seen.push(actionId);
    if (t.seen.length > MAX_SEEN) t.seen.shift();
  }
  t.rev++;
  return true;
}

/** Quello che vede un giocatore: mai i token degli altri. */
export function viewFor(t, token) {
  const me = t.players.find((p) => p.token && p.token === token);
  return {
    code: t.code,
    rev: t.rev,
    handNo: t.handNo,
    start: t.start,
    meId: me?.id ?? null,
    hostId: t.hostId,
    pot: potTotal(t),
    pots: computePots(t),
    roundMax: Math.max(0, ...t.players.map((p) => p.round)),
    undo: t.undo.at(-1)?.what ?? null,
    log: t.log,
    players: present(t).map(({ id, name, stack, bought, hand, round, folded }) => (
      { id, name, stack, bought, hand, round, folded })),
  };
}
