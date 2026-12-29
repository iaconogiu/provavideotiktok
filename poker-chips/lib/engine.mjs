// Regole del tavolo: funzioni pure su un oggetto `table`, senza rete né storage.
//
// Una mano di poker all'italiana passa per tre fasi:
//   'start' si mettono gli inviti (saltata se l'invito è 0)
//   'open'  carte date, primo giro: qualcuno apre, oppure si rifà la mano e il piatto resta
//   'draw'  carte cambiate, secondo e ultimo giro

export class GameError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

const MAX_PLAYERS = 8; // oltre, le carte non bastano per il cambio
const MAX_CHIPS = 1_000_000_000;
const MAX_UNDO = 15;
const MAX_LOG = 40;
const MAX_SEEN = 60;

const fmt = (n) => n.toLocaleString('it-IT', { useGrouping: 'always' });
const present = (t) => t.players.filter((p) => !p.gone);
const live = (t) => t.players.filter((p) => !p.gone && !p.folded);
const potTotal = (t) => t.players.reduce((sum, p) => sum + p.hand, t.carry);
const roundMax = (t) => Math.max(0, ...t.players.map((p) => p.round));
const firstPhase = (t) => (t.ante ? 'start' : 'open');

function chips(value, message = 'Importo non valido') {
  if (!Number.isInteger(value) || value <= 0 || value > MAX_CHIPS) throw new GameError(message);
  return value;
}

function anteAmount(value) {
  return value === 0 ? 0 : chips(value, 'Invito non valido');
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
  for (const { id, stack, hand, round, folded, bought, inCarry } of t.players) {
    state[id] = { stack, hand, round, folded, bought, inCarry };
  }
  const { handNo, phase, openerId, carry, ante } = t;
  t.undo.push({ what, table: { handNo, phase, openerId, carry, ante }, state });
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
    inCarry: false, // ha fiches nel piatto rimasto da mani non aperte
    gone: false,
  };
}

/** Porta alla forma attuale i tavoli salvati prima delle regole all'italiana. */
export function upgrade(t) {
  if (t.phase) return t;
  Object.assign(t, { ante: 0, phase: 'open', openerId: null, carry: 0, undo: [] });
  for (const p of t.players) p.inCarry = false;
  return t;
}

export function createTable({ code, name, start, ante = 0 }) {
  const t = {
    code,
    rev: 1,
    handNo: 1,
    start: chips(start, 'Scegli con quante fiches si parte'),
    ante: anteAmount(ante),
    phase: 'open',
    openerId: null, // chi ha aperto: dopo il cambio parla per primo
    carry: 0, // piatto rimasto da mani in cui nessuno ha aperto
    hostId: null,
    players: [],
    undo: [],
    log: [],
    seen: [],
  };
  t.phase = firstPhase(t);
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
    player.folded = t.players.some((p) => p.hand > 0); // a mano iniziata aspetta la prossima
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
  const contenders = live(t).filter((p) => p.hand > 0 || p.inCarry);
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
  pots[0].amount += t.carry;
  // Chi ha passato può aver messo più di chi è rimasto: l'eccedenza va all'ultimo piatto.
  pots.at(-1).amount += total - pots.reduce((sum, pot) => sum + pot.amount, 0);
  return pots;
}

/** Fine mano: tutti di nuovo in gioco, si riparte dagli inviti. */
function newHand(t) {
  for (const p of t.players) Object.assign(p, { hand: 0, round: 0, folded: false });
  t.handNo++;
  t.phase = firstPhase(t);
  t.openerId = null;
}

/** Prima di cambiare le carte o assegnare il piatto, tutti devono aver visto o passato. */
function requireSettled(t) {
  const late = live(t).find((p) => p.stack > 0 && p.round < roundMax(t));
  if (late) throw new GameError(`${late.name} deve ancora vedere o passare`);
}

const actions = {
  ante(t, me) {
    requireHost(t, me);
    if (t.phase !== 'start') throw new GameError('Gli inviti sono già nel piatto');
    if (live(t).filter((p) => p.stack > 0 || p.inCarry).length < 2) {
      throw new GameError('Servono almeno due giocatori con fiches');
    }
    checkpoint(t, 'inviti');
    for (const p of live(t)) {
      const paid = Math.min(t.ante, p.stack);
      p.stack -= paid;
      p.hand += paid;
      if (!paid && !p.inCarry) p.folded = true;
    }
    t.phase = 'open';
    addLog(t, `Inviti da ${fmt(t.ante)} nel piatto`);
  },

  setAnte(t, me, { amount }) {
    requireHost(t, me);
    const ante = anteAmount(amount);
    checkpoint(t, 'cambio invito');
    t.ante = ante;
    // Se la mano non è cominciata il nuovo invito vale subito, altrimenti dalla prossima.
    if (!t.players.some((p) => p.hand > 0)) t.phase = firstPhase(t);
    addLog(t, ante ? `L'invito ora è ${fmt(ante)}` : 'Si gioca senza invito');
  },

  /** Nessuno ha le carte per aprire: il piatto resta e si ridanno le carte. */
  noOpen(t, me) {
    requireHost(t, me);
    if (t.phase !== 'open' || roundMax(t)) throw new GameError('Qualcuno ha già aperto');
    checkpoint(t, 'nessuno apre');
    for (const p of t.players) {
      t.carry += p.hand;
      if (p.hand > 0) p.inCarry = true;
    }
    newHand(t);
    addLog(t, 'Nessuno apre: il piatto resta');
  },

  bet(t, me, { amount }) {
    chips(amount);
    if (t.phase === 'start') throw new GameError('Prima si mettono gli inviti');
    if (me.folded) throw new GameError('Hai passato: aspetta la prossima mano');
    if (amount > me.stack) throw new GameError(`Hai solo ${fmt(me.stack)} fiches`);
    const call = roundMax(t) - me.round;
    if (amount < call && amount < me.stack) throw new GameError(`Per vedere servono ${fmt(call)}`);
    const opens = t.phase === 'open' && !roundMax(t);
    checkpoint(t, `puntata di ${me.name}`);
    if (opens) t.openerId = me.id;
    me.stack -= amount;
    me.hand += amount;
    me.round += amount;
    const verb = opens ? 'apre con' : !call ? 'punta'
      : amount > call ? `rilancia di ${fmt(amount - call)} e mette` : 'vede e mette';
    addLog(t, `${me.name} ${verb} ${fmt(amount)}${me.stack ? '' : ', all-in'}`);
  },

  fold(t, me, { playerId }) {
    const p = playerId && playerId !== me.id ? target(t, me, playerId) : me;
    if (p.folded) throw new GameError(`${p.name} ha già passato`);
    if (!p.stack && p.hand > 0) throw new GameError(`${p.name} è all-in: resta in gioco`);
    // Senza una puntata da vedere, «passo» (o «parola») si dice a voce e si resta in gioco.
    if (p.round >= roundMax(t)) throw new GameError('Non c\'è una puntata da vedere: si resta in gioco');
    checkpoint(t, `${p.name} passa`);
    p.folded = true;
    addLog(t, `${p.name} passa`);
  },

  nextRound(t, me) {
    requireHost(t, me);
    if (t.phase !== 'open') throw new GameError('Le carte sono già state cambiate');
    if (!roundMax(t)) throw new GameError('Nessuno ha ancora aperto');
    requireSettled(t);
    checkpoint(t, 'cambio carte');
    for (const p of t.players) p.round = 0;
    t.phase = 'draw';
    addLog(t, 'Cambio carte');
  },

  award(t, me, { winners, total }) {
    requireHost(t, me);
    const pots = computePots(t);
    if (!pots.length) throw new GameError('Il piatto è vuoto');
    requireSettled(t);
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
      p.inCarry = false;
    }
    t.carry = 0;
    newHand(t);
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
    Object.assign(t, last.table);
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
    if (p.hand > 0 || p.inCarry) p.folded = true;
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
    ante: t.ante,
    phase: t.phase,
    openerId: t.openerId,
    meId: me?.id ?? null,
    hostId: t.hostId,
    pot: potTotal(t),
    pots: computePots(t),
    roundMax: roundMax(t),
    undo: t.undo.at(-1)?.what ?? null,
    log: t.log,
    players: present(t).map(({ id, name, stack, bought, hand, round, folded }) => (
      { id, name, stack, bought, hand, round, folded })),
  };
}
